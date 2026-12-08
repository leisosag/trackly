import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useMovements } from '@/features/movements';
import { BudgetForm } from '@/features/budget-form';
import { Fab, Modal, MonthSelector } from '@/shared/components';
import type { Budget } from '../types';
import { useBudgets } from '../hooks/useBudgets';
import { BudgetList } from './BudgetList';
import { useSelectedMonth } from '@/shared/context';
import { dateToPeriod } from '@/shared/utils/statementPeriod';

type FormState = { mode: 'create' } | { mode: 'edit'; budget: Budget };

export function BudgetsPage() {
  const { selectedDate } = useSelectedMonth();
  return (
    <>
      <MonthSelector className="sticky top-0 z-2 rounded-b-lg" />
      <MonthlyBudgetsPage key={dateToPeriod(selectedDate)} />
    </>
  );
}

function MonthlyBudgetsPage() {
  const mainRef = useRef<HTMLElement>(null);
  const { movements } = useMovements();
  const { budgets, addBudget, updateBudget, removeBudget } = useBudgets();

  const [formState, setFormState] = useState<FormState | null>(null);

  function handleBudgetCreate(budget: Omit<Budget, 'id'>) {
    addBudget(budget);
    setFormState(null);
    toast.success('Presupuesto creado');
  }

  function handleBudgetUpdate(id: string, budget: Omit<Budget, 'id'>) {
    updateBudget(id, budget);
    setFormState(null);
    toast.success('Presupuesto actualizado');
  }

  function handleBudgetDelete(id: string) {
    removeBudget(id);
    setFormState(null);
    toast.success('Presupuesto eliminado');
  }

  return (
    <>
      <main ref={mainRef} tabIndex={-1} className="pb-24 md:pb-40">
        <BudgetList
          budgets={budgets}
          movements={movements}
          onBudgetClick={(budget) => setFormState({ mode: 'edit', budget })}
        />
      </main>

      <Fab
        onClick={() => setFormState({ mode: 'create' })}
        label="Agregar presupuesto"
      />

      <Modal
        open={formState !== null}
        fallbackFocusRef={mainRef}
        onOpenChange={(open) => !open && setFormState(null)}
        title={
          formState?.mode === 'edit'
            ? formState.budget.isGeneral
              ? 'Editar presupuesto general'
              : 'Editar presupuesto'
            : 'Nuevo presupuesto'
        }
      >
        {formState?.mode === 'create' && (
          <BudgetForm
            key="create-budget"
            mode="create"
            onSubmit={handleBudgetCreate}
          />
        )}
        {formState?.mode === 'edit' && (
          <BudgetForm
            key={`edit-budget-${formState.budget.id}`}
            mode="edit"
            initialBudget={formState.budget}
            onSubmit={(budget) =>
              handleBudgetUpdate(formState.budget.id, budget)
            }
            onDelete={
              formState.budget.isGeneral
                ? undefined
                : () => handleBudgetDelete(formState.budget.id)
            }
          />
        )}
      </Modal>
    </>
  );
}
