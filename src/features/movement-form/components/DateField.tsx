import { useRef } from 'react';
import { CalendarIcon, CaretRightIcon } from '@phosphor-icons/react';
import { formatDateLabel } from '@/shared/utils';

interface DateFieldProps {
  value: string; // yyyy-mm-dd
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function DateField({
  value,
  onChange,
  disabled = false,
}: DateFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function openPicker() {
    inputRef.current?.showPicker?.();
  }

  return (
    <button
      type="button"
      onClick={openPicker}
      className="flex w-full items-center justify-between rounded-lg border border-control px-3 py-2.5 dark:border-mauve-400 text-left enabled:hover:bg-subtle dark:enabled:hover:bg-mauve-700/40 enabled:hover:cursor-pointer"
      disabled={disabled}
    >
      <div className="flex items-center gap-2 text-sm text-secondary">
        <CalendarIcon
          size={18}
          className="text-secondary dark:text-mauve-300"
        />
        <span className="text-secondary dark:text-mauve-300">Fecha</span>
      </div>

      <div className="flex items-center gap-1 text-sm text-muted">
        <span className="text-secondary dark:text-mauve-300">
          {formatDateLabel(value)}
        </span>
        <CaretRightIcon
          size={14}
          className="text-secondary dark:text-mauve-300"
        />
        <input
          ref={inputRef}
          type="date"
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          aria-label="Fecha del movimiento"
          className="h-0 w-0 opacity-0"
          tabIndex={-1}
        />
      </div>
    </button>
  );
}
