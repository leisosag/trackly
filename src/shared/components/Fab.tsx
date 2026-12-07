import { PlusIcon } from '@phosphor-icons/react';
import { cn } from '../utils';

interface FabProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export function Fab({ onClick, label = 'Agregar', className }: FabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'flex size-14 items-center justify-center rounded-full bg-neutral-900 dark:bg-cyan-300 text-white dark:text-mauve-900 shadow-lg transition-transform hover:scale-110 active:scale-95 hover:cursor-pointer',
        className ??
          'fixed z-6 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 md:bottom-24 md:right-8',
      )}
    >
      <PlusIcon size={24} weight="bold" />
    </button>
  );
}
