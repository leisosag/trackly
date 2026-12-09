import { PlusIcon } from '@phosphor-icons/react';
import { cn } from '../utils';

interface FabProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export function Fab({ onClick, label = 'Agregar', className }: FabProps) {
  const button = (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        'flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg hover:bg-accent-strong dark:hover:bg-cyan-300 transition-transform hover:scale-110 active:scale-95 hover:cursor-pointer dark:bg-cyan-300 dark:text-mauve-900',
        className ?? 'pointer-events-auto',
      )}
    >
      <PlusIcon size={24} weight="bold" />
    </button>
  );

  if (className != null) return button;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-6 md:bottom-24">
      <div className="content-frame flex justify-end">{button}</div>
    </div>
  );
}
