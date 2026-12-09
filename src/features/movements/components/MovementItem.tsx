import { CreditCardIcon } from '@phosphor-icons/react';
import { getCategoryById } from '@/features/categories';
import { formatCurrency, cn } from '@/shared/utils';
import type { Movement } from '../types';
import { CategoryIcon } from '@/shared/components';
import { getPaymentMethodById } from '@/features/payment-methods';

interface MovementItemProps {
  movement: Movement;
  onClick?: (movement: Movement) => void;
}

export function MovementItem({ movement, onClick }: MovementItemProps) {
  const category = getCategoryById(movement.categoryId);
  const isIncome = category?.type === 'income';
  const paymentMethod = movement.paymentMethodId
    ? getPaymentMethodById(movement.paymentMethodId)
    : undefined;
  const installmentLabel = movement.installment
    ? `Cuota ${movement.installment.number}/${movement.installment.total}${
        paymentMethod ? ` · ${paymentMethod.name}` : ''
      }`
    : undefined;

  return (
    <button
      type="button"
      onClick={() => onClick?.(movement)}
      className="flex w-full items-center gap-3 px-2 py-3 text-left focus-visible:outline-offset-[-2px] bg-panel hover:bg-accent-soft dark:bg-mauve-800 dark:hover:bg-mauve-800/80 hover:cursor-pointer"
    >
      {category && <CategoryIcon category={category} iconSize={20} />}

      <div className="flex-1 flex flex-col min-w-0 gap-1">
        <p className="flex items-end gap-2 font-medium text-ink dark:text-mauve-50">
          {category?.name ?? 'Sin categoría'}
          {paymentMethod?.kind === 'credit' && (
            <CreditCardIcon
              size={14}
              className="shrink-0 text-muted dark:text-mauve-400 mb-1"
            />
          )}
        </p>
        {movement.description && (
          <p className="truncate text-sm text-muted dark:text-mauve-400">
            {movement.description}
          </p>
        )}
        {installmentLabel && (
          <p className="truncate text-xs text-muted dark:text-mauve-500">
            {installmentLabel}
          </p>
        )}
      </div>

      <span
        className={cn(
          'text-lg font-semibold',
          isIncome ? 'text-emerald-800 dark:text-emerald-400' : 'text-red-700 dark:text-rose-400',
        )}
      >
        {isIncome ? '+' : '-'}
        {formatCurrency(movement.amount)}
      </span>
    </button>
  );
}
