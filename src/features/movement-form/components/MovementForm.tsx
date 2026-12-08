import { useState } from 'react';
import { PencilSimpleIcon } from '@phosphor-icons/react';
import { Calculator } from './Calculator';
import { getCategoryById } from '@/features/categories';
import {
  getTodayInputValue,
  isoToInputValue,
  applyDateToIso,
  generateInstallments,
  formatPeriodLabel,
} from '@/shared/utils';
import {
  CategoryIcon,
  CategoryMultiSelect,
  ConfirmActionButton,
  Input,
} from '@/shared/components';
import type { Movement, NewMovementInput } from '@/features/movements';
import { getCreditCardById } from '@/features/credit-cards';
import { getPaymentMethodById } from '@/features/payment-methods';
import { InstallmentsField } from './InstallmentsField';
import { DateField } from './DateField';
import { PaymentMethodSelect } from './PaymentMethodSelect';

type Step = 'category' | 'amount';

interface MovementFormProps {
  mode?: 'create' | 'edit';
  initialMovement?: Movement;
  onSubmit: (movement: NewMovementInput) => void;
  onDelete?: () => void;
  lockPaymentMethod?: boolean;
  deleteConfirmMessage?: string;
}

export function MovementForm({
  mode = 'create',
  initialMovement,
  onSubmit,
  onDelete,
  lockPaymentMethod = false,
  deleteConfirmMessage,
}: MovementFormProps) {
  const [step, setStep] = useState<Step>(
    initialMovement ? 'amount' : 'category',
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialMovement?.categoryId ?? null,
  );
  const [description, setDescription] = useState(
    initialMovement?.description ?? '',
  );
  const [expression, setExpression] = useState(
    initialMovement ? String(initialMovement.amount) : '',
  );
  const [dateValue, setDateValue] = useState(
    initialMovement
      ? isoToInputValue(initialMovement.date)
      : getTodayInputValue(),
  );
  const [paymentMethodId, setPaymentMethodId] = useState(
    initialMovement?.paymentMethodId ?? 'debit',
  );
  const [enableFields, setEnableFields] = useState(false);
  const [installmentsCount, setInstallmentsCount] = useState('1');

  const selectedCategory = selectedCategoryId
    ? getCategoryById(selectedCategoryId)
    : undefined;

  const isExpenseCategory = selectedCategory?.type === 'expense';

  const selectedPaymentMethod = getPaymentMethodById(paymentMethodId);
  const isCreditPaymentMethod = selectedPaymentMethod?.kind === 'credit';
  // Solo se pide cantidad de cuotas al crear un movimiento nuevo: no tiene
  // sentido reconfigurar cuotas de una compra ya cargada.
  const showInstallmentsField =
    mode === 'create' && isExpenseCategory && isCreditPaymentMethod;

  const numericInstallments = Number(installmentsCount);
  const isInstallmentsValid =
    !showInstallmentsField ||
    (Number.isInteger(numericInstallments) && numericInstallments >= 1);

  const selectedCard = isCreditPaymentMethod
    ? getCreditCardById(paymentMethodId)
    : undefined;

  // Vista previa de en qué resúmenes va a caer cada cuota, para que la usuaria vea el impacto antes de guardar.
  // Reutiliza generateInstallments (no se persiste nada acá, es solo para mostrar en pantalla).
  const previewPeriods =
    showInstallmentsField && selectedCard && isInstallmentsValid
      ? generateInstallments(
          {
            categoryId: selectedCategoryId ?? '',
            amount: 0,
            date: applyDateToIso(
              initialMovement?.date ?? new Date().toISOString(),
              dateValue,
            ),
            paymentMethodId,
          },
          numericInstallments,
          selectedCard.closingDay,
        ).map((m) => formatPeriodLabel(m.statementPeriod!))
      : [];

  function handleCategorySelect(categoryId: string) {
    setSelectedCategoryId(categoryId);
    setStep('amount');
  }

  function handleAmountConfirm(amount: number) {
    if (!selectedCategoryId) return;

    const baseIso = initialMovement?.date ?? new Date().toISOString();

    onSubmit({
      categoryId: selectedCategoryId,
      description: description.trim() || undefined,
      amount,
      date: applyDateToIso(baseIso, dateValue),
      paymentMethodId: isExpenseCategory ? paymentMethodId : undefined,
      installmentsCount: showInstallmentsField
        ? numericInstallments
        : undefined,
      // Al editar, se preserva la cuota/resumen original tal cual estaban
      // (este formulario no permite recalcular cuotas en modo edición). Si
      // se cambia el medio de pago a algo que ya no es tarjeta, se limpian
      // para no dejar metadata de cuota huérfana en un movimiento que dejó
      // de ser crédito.
      installment: isCreditPaymentMethod
        ? initialMovement?.installment
        : undefined,
      statementPeriod: isCreditPaymentMethod
        ? initialMovement?.statementPeriod
        : undefined,
    });

    if (mode === 'create') {
      setStep('category');
      setSelectedCategoryId(null);
      setDescription('');
      setExpression('');
      setDateValue(getTodayInputValue());
      setInstallmentsCount('1');
    }
  }

  function handleEnableFields() {
    setEnableFields((prev) => !prev);
  }

  if (step === 'category') {
    return (
      <CategoryMultiSelect
        mode="single"
        types={['income', 'expense']}
        selectedCategoryId={selectedCategoryId}
        onSelect={handleCategorySelect}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep('category')}
          disabled={mode === 'edit' ? !enableFields : false}
          aria-label="Volver a elegir categoría"
          className="flex w-fit items-center gap-2 rounded-full py-1 pr-3 hover:enabled:bg-neutral-100 dark:enabled:hover:bg-mauve-900/30 hover:enabled:cursor-pointer"
        >
          {selectedCategory && (
            <CategoryIcon
              category={selectedCategory}
              className="p-2"
              disabled={mode === 'edit' ? !enableFields : false}
            />
          )}
          <span className="font-medium text-neutral-900 dark:text-mauve-50">
            {selectedCategory?.name}
          </span>
        </button>

        {mode === 'edit' && (
          <div className="flex gap-2">
            {onDelete && (
              <ConfirmActionButton
                variant="delete"
                onConfirm={onDelete}
                confirmVia="modal"
                confirmMessage={deleteConfirmMessage}
              />
            )}
            <ConfirmActionButton
              variant="edit"
              toggleActive={enableFields}
              onConfirm={handleEnableFields}
            />
          </div>
        )}
      </div>

      <DateField
        value={dateValue}
        onChange={setDateValue}
        disabled={mode === 'edit' ? !enableFields : false}
      />

      {isExpenseCategory && (
        <>
          <PaymentMethodSelect
            value={paymentMethodId}
            onChange={setPaymentMethodId}
            disabled={
              (mode === 'edit' ? !enableFields : false) || lockPaymentMethod
            }
          />
          {lockPaymentMethod && (
            <p className="px-1 text-xs text-neutral-600 dark:text-mauve-300">
              El medio de pago no se puede modificar en una compra en cuotas.
            </p>
          )}
        </>
      )}

      {showInstallmentsField && (
        <InstallmentsField
          value={installmentsCount}
          onChange={setInstallmentsCount}
          periodLabels={previewPeriods}
        />
      )}

      <Input
        value={description}
        onChange={setDescription}
        ariaLabel="Descripción del movimiento"
        placeholder="Descripción (opcional)"
        icon={PencilSimpleIcon}
        disabled={mode === 'edit' ? !enableFields : false}
      />

      <Calculator
        expression={expression}
        onExpressionChange={setExpression}
        onConfirm={handleAmountConfirm}
        disabled={mode === 'edit' ? !enableFields : false}
        confirmDisabled={!isInstallmentsValid}
      />
    </div>
  );
}
