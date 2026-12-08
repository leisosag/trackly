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
      className="flex w-full items-center justify-between rounded-lg border border-neutral-500 px-3 py-2.5 dark:border-mauve-400 text-left enabled:hover:bg-neutral-50 dark:enabled:hover:bg-mauve-700/40 hover:cursor-pointer disabled:cursor-default"
      disabled={disabled}
    >
      <div className="flex items-center gap-2 text-sm text-neutral-700">
        <CalendarIcon
          size={18}
          className="text-neutral-600 dark:text-mauve-300"
        />
        <span className="text-neutral-600 dark:text-mauve-300">Fecha</span>
      </div>

      <div className="flex items-center gap-1 text-sm text-neutral-500">
        <span className="text-neutral-600 dark:text-mauve-300">
          {formatDateLabel(value)}
        </span>
        <CaretRightIcon
          size={14}
          className="text-neutral-600 dark:text-mauve-300"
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
