import { useRef, type ReactNode, type RefObject } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { XIcon } from '@phosphor-icons/react';
import { cn } from '../utils';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
  level?: 1 | 2 | 3;
  children: ReactNode;
  className?: string;
}

const Z_LEVELS = {
  1: { overlay: 'z-8', content: 'z-10' },
  2: { overlay: 'z-18', content: 'z-20' },
  3: { overlay: 'z-28', content: 'z-30' },
} as const;

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  fallbackFocusRef,
  level = 1,
  children,
  className,
}: ModalProps) {
  const z = Z_LEVELS[level];
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            'fixed inset-0 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out',
            z.overlay,
          )}
        />
        <Dialog.Content
          className={cn(
            'fixed bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white dark:bg-mauve-800 p-4 sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl',
            '[&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-cyan-800 dark:[&_:focus-visible]:outline-cyan-300',
            z.content,
            className,
          )}
          aria-modal="true"
          {...(!description && { 'aria-describedby': undefined })}
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            openerRef.current =
              active instanceof HTMLElement && active !== document.body
                ? active
                : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const opener = openerRef.current;
            if (opener?.isConnected) {
              opener.focus({ preventScroll: true });
              if (document.activeElement === opener) return;
            }
            fallbackFocusRef?.current?.focus();
          }}
          onInteractOutside={(event) => {
            event.preventDefault();
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold text-neutral-900 dark:text-mauve-50">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Cerrar"
                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-600 hover:bg-neutral-100 dark:text-mauve-50 dark:hover:bg-mauve-700/40"
              >
                <XIcon size={20} />
              </button>
            </Dialog.Close>
          </div>

          {description && (
            <Dialog.Description className="mb-4 text-sm text-neutral-600 dark:text-mauve-300">
              {description}
            </Dialog.Description>
          )}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
