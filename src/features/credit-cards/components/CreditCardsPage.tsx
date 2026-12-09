import { useEffect, useRef, useState } from 'react';
import {
  GearSixIcon,
  PlusIcon,
  FunnelIcon,
  XIcon,
} from '@phosphor-icons/react';
import { useMovements, MovementList } from '@/features/movements';
import {
  needsClosingDayReminder,
  useCreditCards,
  type CreditCard,
} from '@/features/credit-cards';
import { useSelectedMonth } from '@/shared/context';
import {
  formatCurrency,
  dateToPeriod,
  formatPeriodLabel,
  getCreditCardMovements,
  canDeactivateCreditCard,
  groupMovementsByCard,
  filterMovementsByCategories,
  formatMovementFiltersDescription,
} from '@/shared/utils';
import { Modal, MonthSelector } from '@/shared/components';
import { CreditCardForm } from './CreditCardForm';
import { CreditCardList } from './CreditCardList';
import { CreditCardFilterModal } from './CreditCardFilterModal';
import { toast } from 'sonner';
import type { Movement, NewMovementInput } from '@/features/movements';
import { MovementForm } from '@/features/movement-form';

type FormState = { mode: 'create' } | { mode: 'edit'; card: CreditCard };

export function CreditCardsPage() {
  const mainRef = useRef<HTMLElement>(null);
  const { movements, updateInstallmentGroup, removeInstallmentGroup } =
    useMovements();
  const { selectedDate } = useSelectedMonth();
  const { creditCards, addCreditCard, updateCreditCard } = useCreditCards();

  const [manageOpen, setManageOpen] = useState(false);
  const [formState, setFormState] = useState<FormState | null>(null);
  const [movementFormState, setMovementFormState] = useState<{
    movement: Movement;
  } | null>(null);
  const [purchaseError, setPurchaseError] = useState('');
  const [categoryFilterOpen, setCategoryFilterOpen] = useState(false);
  const [filterCategoryIds, setFilterCategoryIds] = useState<string[]>([]);

  const period = dateToPeriod(selectedDate);
  const cardMovements = getCreditCardMovements(movements, period);
  const total = cardMovements.reduce((sum, m) => sum + m.amount, 0);
  const activeCards = creditCards.filter((c) => c.isActive);

  const hasActiveCategoryFilter = filterCategoryIds.length > 0;
  const displayedCardMovements = hasActiveCategoryFilter
    ? filterMovementsByCategories(cardMovements, filterCategoryIds)
    : cardMovements;
  const filteredTotal = displayedCardMovements.reduce(
    (sum, m) => sum + m.amount,
    0,
  );
  const groups = groupMovementsByCard(displayedCardMovements, activeCards);
  const { categoryLabel } = formatMovementFiltersDescription({
    categoryIds: filterCategoryIds,
    paymentMethodIds: [],
  });

  // Se dispara una única vez al entrar a la pantalla (no en cada render ni al cambiar el mes navegado)
  // El recordatorio es sobre el mes real actual, no sobre el mes del selector.
  useEffect(() => {
    activeCards.forEach((card) => {
      if (needsClosingDayReminder(card)) {
        toast(
          `Recordá actualizar la fecha de cierre de ${card.name} para este mes`,
        );
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCardCreate(
    card: Omit<CreditCard, 'id' | 'closingDayConfirmedPeriod'>,
  ) {
    addCreditCard(card);
    setFormState(null);
  }

  function handleCardUpdate(
    id: string,
    card: Omit<CreditCard, 'id' | 'closingDayConfirmedPeriod'>,
  ) {
    updateCreditCard(id, card);
    setFormState(null);
  }

  function handleCardDeactivate(card: CreditCard) {
    updateCreditCard(card.id, {
      name: card.name,
      closingDay: card.closingDay,
      isActive: false,
    });
    setFormState(null);
  }

  function handleCardActivate(card: CreditCard) {
    updateCreditCard(card.id, {
      name: card.name,
      closingDay: card.closingDay,
      isActive: true,
    });
    setFormState(null);
  }

  function handleMovementClick(movement: Movement) {
    if (movement.installment && movement.installment.number !== 1) {
      toast.info(
        'Esta cuota forma parte de una compra. Para editarla o eliminarla, tocá la cuota 1.',
      );
      return;
    }
    setPurchaseError('');
    setMovementFormState({ movement });
  }

  function handleInstallmentUpdate(groupId: string, input: NewMovementInput) {
    try {
      const saved = updateInstallmentGroup(groupId, {
        categoryId: input.categoryId,
        description: input.description,
        amount: input.amount,
        date: input.date,
        paymentMethodId: input.paymentMethodId!,
      });
      if (!saved) {
        setPurchaseError(
          'La compra ya no está disponible. Cerrá el formulario y volvé a consultar el resumen.',
        );
        return;
      }
    } catch {
      setPurchaseError(
        'No se pudo guardar la compra. Podés reintentar sin perder lo que ingresaste.',
      );
      return;
    }
    setMovementFormState(null);
    toast.success('Compra actualizada');
  }

  function handleInstallmentDelete(groupId: string) {
    removeInstallmentGroup(groupId);
    setMovementFormState(null);
    toast.success('Compra eliminada');
  }

  return (
    <>
      <div className="sticky top-0 z-2">
        <MonthSelector />
        <header className="bg-accent-soft dark:bg-mauve-800 py-4 px-6 text-ink dark:text-white rounded-b-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base text-secondary dark:text-neutral-400">
                Resumen de {formatPeriodLabel(period)}
              </p>
              <p
                data-testid="credit-cards-total"
                className="text-3xl font-semibold text-accent-strong dark:text-cyan-300"
              >
                {formatCurrency(total)}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCategoryFilterOpen(true)}
                aria-label="Filtrar por categoría"
                className="rounded-full p-2 text-accent-strong hover:cursor-pointer hover:bg-accent-hover dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <FunnelIcon
                  size={20}
                  weight={hasActiveCategoryFilter ? 'fill' : 'regular'}
                  className={hasActiveCategoryFilter ? 'text-accent dark:text-cyan-300' : ''}
                />
              </button>

              <button
                type="button"
                onClick={() => setManageOpen(true)}
                aria-label="Gestionar tarjetas"
                className="rounded-full p-2 text-accent-strong hover:cursor-pointer hover:bg-accent-hover dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <GearSixIcon size={20} />
              </button>
            </div>
          </div>
        </header>
      </div>

      {hasActiveCategoryFilter && (
        <div className="flex items-center justify-between gap-2 bg-subtle dark:bg-mauve-900 px-4 py-3 text-sm">
          <div className="flex flex-col gap-0.5 text-secondary dark:text-mauve-300">
            {categoryLabel && <p>{categoryLabel}</p>}
            <p className="text-muted dark:text-mauve-400">
              Gasto: {formatCurrency(filteredTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilterCategoryIds([])}
            aria-label="Quitar filtro"
            className="shrink-0 rounded-full p-1 text-muted hover:cursor-pointer hover:bg-hover dark:hover:bg-mauve-700/40 hover:text-secondary dark:text-mauve-400 dark:hover:text-mauve-50"
          >
            <XIcon size={14} />
          </button>
        </div>
      )}

      <main ref={mainRef} tabIndex={-1} className="flex flex-col gap-4 pb-24">
        {activeCards.length === 0 ? (
          <MovementList movements={[]} />
        ) : (
          groups.map(
            ({ card, movements: groupMovements, total: cardTotal }) => (
              <div key={card.id}>
                <div className="flex items-center justify-between pt-4 pb-1">
                  <h4 className="text-sm font-medium text-muted">
                    {card.name}
                  </h4>
                  <span className="text-sm text-muted">
                    {formatCurrency(cardTotal)}
                  </span>
                </div>
                <MovementList
                  movements={groupMovements}
                  onMovementClick={handleMovementClick}
                />
              </div>
            ),
          )
        )}
      </main>

      <Modal open={manageOpen} onOpenChange={setManageOpen} title="Tarjetas">
        <div className="flex flex-col gap-4">
          <CreditCardList
            cards={creditCards}
            onCardClick={(card) => setFormState({ mode: 'edit', card })}
          />

          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent enabled:hover:bg-accent-strong dark:bg-cyan-300 dark:enabled:hover:bg-cyan-300 py-3 text-sm font-medium text-white dark:text-mauve-900 hover:cursor-pointer"
          >
            <PlusIcon size={18} weight="bold" />
            Agregar tarjeta
          </button>
        </div>
      </Modal>

      <Modal
        open={formState !== null}
        onOpenChange={(open) => !open && setFormState(null)}
        title={formState?.mode === 'edit' ? 'Editar tarjeta' : 'Nueva tarjeta'}
        level={2}
      >
        {formState?.mode === 'create' && (
          <CreditCardForm
            key="create-card"
            mode="create"
            onSubmit={handleCardCreate}
          />
        )}
        {formState?.mode === 'edit' && (
          <CreditCardForm
            key={`edit-card-${formState.card.id}`}
            mode="edit"
            initialCard={formState.card}
            onSubmit={(card) => handleCardUpdate(formState.card.id, card)}
            onDeactivate={() => handleCardDeactivate(formState.card)}
            onActivate={() => handleCardActivate(formState.card)}
            canDeactivate={canDeactivateCreditCard(
              formState.card.id,
              movements,
            )}
          />
        )}
      </Modal>

      <Modal
        open={movementFormState !== null}
        fallbackFocusRef={mainRef}
        onOpenChange={(open) => !open && setMovementFormState(null)}
        title="Editar compra"
      >
        {purchaseError && (
          <p
            role="alert"
            className="sticky top-0 z-1 mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-mauve-900 dark:text-rose-300"
          >
            {purchaseError}
          </p>
        )}
        {movementFormState &&
          (() => {
            const total = movementFormState.movement.installment?.total ?? 1;
            const groupId = movementFormState.movement.installment!.groupId;
            const confirmMessage =
              total === 1
                ? 'Se va a eliminar esta compra.'
                : `Se van a eliminar las ${total} cuotas de esta compra.`;

            return (
              <MovementForm
                key={`edit-installment-${groupId}`}
                mode="edit"
                initialMovement={movementFormState.movement}
                lockPaymentMethod
                deleteConfirmMessage={confirmMessage}
                onSubmit={(input) => handleInstallmentUpdate(groupId, input)}
                onDelete={() => handleInstallmentDelete(groupId)}
              />
            );
          })()}
      </Modal>

      <CreditCardFilterModal
        open={categoryFilterOpen}
        onOpenChange={setCategoryFilterOpen}
        initialCategoryIds={filterCategoryIds}
        onApply={(categoryIds) => {
          setFilterCategoryIds(categoryIds);
          setCategoryFilterOpen(false);
        }}
      />
    </>
  );
}
