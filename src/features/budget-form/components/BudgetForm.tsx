import { useState } from 'react';
import { PencilSimpleIcon } from '@phosphor-icons/react';
import { AmountInput } from './AmountInput';
import {
  CategoryMultiSelect,
  ConfirmActionButton,
  ConfirmButton,
  Input,
} from '@/shared/components';
import { formatAmountInput, parseAmountInput } from '@/shared/utils';
import type { Budget } from '@/features/budgets';

interface BudgetFormProps {
  mode?: 'create' | 'edit';
  initialBudget?: Budget;
  onSubmit: (budget: Omit<Budget, 'id'>) => void;
  onDelete?: () => void;
}

export function BudgetForm({
  mode = 'create',
  initialBudget,
  onSubmit,
  onDelete,
}: BudgetFormProps) {
  const [enableFields, setEnableFields] = useState(false);

  const isGeneral = initialBudget?.isGeneral ?? false;

  const [name, setName] = useState(initialBudget?.name ?? '');
  const [amount, setAmount] = useState(
    initialBudget
      ? formatAmountInput(String(initialBudget.amount).replace('.', ','))
      : '',
  );
  const [categoryIds, setCategoryIds] = useState<string[]>(
    initialBudget?.categoryIds ?? [],
  );

  const numericAmount = parseAmountInput(amount) ?? 0;
  const isValid = isGeneral
    ? numericAmount > 0
    : name.trim() !== '' && numericAmount > 0 && categoryIds.length > 0;

  function toggleCategory(categoryId: string) {
    setCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  }

  function handleSubmit() {
    if (!isValid) return;

    onSubmit({
      name: isGeneral ? 'Presupuesto general' : name.trim(),
      amount: numericAmount,
      period: 'monthly',
      categoryIds: isGeneral ? null : categoryIds,
      isGeneral,
    });
  }

  function handleEnableFields() {
    setEnableFields((prev) => !prev);
  }

  return (
    <div className="flex flex-col gap-4">
      {mode === 'edit' && (
        <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:justify-end">
          {!isGeneral && onDelete && (
            <ConfirmActionButton
              variant="delete"
              onConfirm={onDelete}
              confirmVia="modal"
            />
          )}
          <ConfirmActionButton
            variant="edit"
            onConfirm={handleEnableFields}
            className={isGeneral ? 'col-span-2' : ''}
          />
        </div>
      )}

      {!isGeneral && (
        <Input
          value={name}
          onChange={(value) => setName(value)}
          ariaLabel="Nombre del presupuesto"
          placeholder="Nombre del presupuesto"
          icon={PencilSimpleIcon}
          disabled={mode === 'edit' ? !enableFields : false}
        />
      )}

      <AmountInput
        value={amount}
        onChange={setAmount}
        ariaLabel="Monto límite del presupuesto"
        placeholder="Monto límite"
        disabled={mode === 'edit' ? !enableFields : false}
      />

      <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5 text-sm text-neutral-600 dark:text-mauve-300">
        <span>Período</span>
        <span className="font-medium text-neutral-900 dark:text-mauve-50">
          Mensual
        </span>
      </div>

      {!isGeneral && (
        <div>
          <h4 className="mb-2 text-sm font-medium text-neutral-600 dark:text-mauve-300">
            Categorías
          </h4>
          <CategoryMultiSelect
            selectedCategoryIds={categoryIds}
            onToggle={toggleCategory}
            disabled={mode === 'edit' ? !enableFields : false}
          />
        </div>
      )}

      <ConfirmButton
        onConfirm={handleSubmit}
        disabled={mode === 'edit' ? !isValid || !enableFields : !isValid}
      />
    </div>
  );
}
