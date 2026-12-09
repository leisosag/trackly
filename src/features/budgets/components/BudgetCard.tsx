import { useState } from 'react';
import { ReceiptIcon, PencilSimpleIcon } from '@phosphor-icons/react';
import { formatCurrency, cn, getBudgetMovements } from '@/shared/utils';
import type { BudgetProgress } from '../types';
import { useSelectedMonth } from '@/shared/context';
import { Modal } from '@/shared/components';
import { MovementList, type Movement } from '@/features/movements';

interface BudgetCardProps {
  progress: BudgetProgress;
  movements: Movement[];
  onClick?: () => void;
}

const STATUS_LABELS: Record<BudgetProgress['status'], string> = {
  ok: 'Dentro del límite',
  warning: 'Cercano al límite',
  exceeded: 'Excedido',
};

const STATUS_BAR_COLORS: Record<BudgetProgress['status'], string> = {
  ok: 'bg-emerald-700 dark:bg-emerald-400',
  warning: 'bg-amber-700 dark:bg-amber-400',
  exceeded: 'bg-red-700 dark:bg-red-500',
};

const STATUS_TEXT_COLORS: Record<BudgetProgress['status'], string> = {
  ok: 'text-emerald-800 dark:text-emerald-400',
  warning: 'text-amber-800 dark:text-amber-400',
  exceeded: 'text-red-700 dark:text-rose-400',
};

export function BudgetCard({ progress, movements, onClick }: BudgetCardProps) {
  const { budget, spent, remaining, percentage, status } = progress;
  const barWidth = Math.min(percentage, 100);
  const { selectedDate } = useSelectedMonth();
  const [showMovements, setShowMovements] = useState(false);

  const budgetMovements = budget.isGeneral
    ? []
    : getBudgetMovements(budget, movements, selectedDate);

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl bg-panel dark:bg-mauve-800 p-4 text-left">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 wrap-anywhere font-medium text-ink dark:text-mauve-50">
          {budget.name}
        </p>
        <span className={cn('shrink-0 text-right text-xs font-medium', STATUS_TEXT_COLORS[status])}>
          {STATUS_LABELS[status]}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-hover dark:bg-mauve-700">
        <div
          className={cn('h-full rounded-full', STATUS_BAR_COLORS[status])}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm text-secondary dark:text-mauve-300">
        <span>{formatCurrency(spent)} gastado</span>
        <span>{formatCurrency(remaining)} restante</span>
      </div>

      <p className="text-xs text-secondary dark:text-mauve-300">
        Asignado: {formatCurrency(budget.amount)} · {Math.round(percentage)}%
      </p>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-1 sm:flex sm:justify-end">
        {!budget.isGeneral && (
          <button
            type="button"
            onClick={() => setShowMovements(true)}
            aria-label="ver movimientos"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-subtle dark:bg-mauve-700 px-3 py-2 text-sm font-medium text-secondary dark:text-mauve-200 hover:bg-hover dark:hover:bg-mauve-600/40 hover:cursor-pointer sm:w-auto"
          >
            <ReceiptIcon size={16} />
          </button>
        )}

        <button
          type="button"
          onClick={onClick}
          aria-label="editar"
          className={cn(
            'flex items-center justify-center gap-1.5 rounded-lg bg-subtle dark:bg-mauve-700 px-3 py-2 text-sm font-medium text-secondary dark:text-mauve-200 hover:bg-hover dark:hover:bg-mauve-600/40 hover:cursor-pointer sm:w-auto',
            budget.isGeneral && 'col-span-2',
          )}
        >
          <PencilSimpleIcon size={16} />
        </button>
      </div>

      <Modal
        open={showMovements}
        onOpenChange={setShowMovements}
        title={`Movimientos de ${budget.name}`}
        className="dark:bg-mauve-950"
      >
        <div className="px-4">
          <MovementList movements={budgetMovements} />
        </div>
      </Modal>
    </div>
  );
}
