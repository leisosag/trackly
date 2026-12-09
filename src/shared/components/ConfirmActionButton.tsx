import { useState } from 'react';
import {
  PencilSimpleIcon,
  TrashIcon,
  PowerIcon,
  type Icon,
} from '@phosphor-icons/react';
import { cn } from '../utils';
import { Modal } from './Modal';

type Variant = 'edit' | 'delete' | 'activate';
type Mode = 'toggle' | 'confirm';
type ConfirmVia = 'inline' | 'modal';

interface VariantConfig {
  icon: Icon;
  defaultMode: Mode;
  defaultLabel: string;
  defaultConfirmLabel: string;
  activeClasses: string;
  idleClasses: string;
}

const VARIANT_CONFIG: Record<Variant, VariantConfig> = {
  edit: {
    icon: PencilSimpleIcon,
    defaultMode: 'toggle',
    defaultLabel: 'Editar',
    defaultConfirmLabel: 'Editando',
    activeClasses:
      'border-accent bg-accent text-white hover:bg-accent-strong dark:hover:bg-sky-500/15 dark:bg-sky-500/15 dark:text-sky-300 dark:border dark:border-sky-400/20',
    idleClasses:
      'border-control text-accent-strong hover:bg-accent-soft dark:border-current dark:text-white dark:hover:bg-sky-500/15 dark:hover:text-sky-300',
  },
  delete: {
    icon: TrashIcon,
    defaultMode: 'confirm',
    defaultLabel: 'Eliminar',
    defaultConfirmLabel: 'Sí, eliminar',
    activeClasses:
      'border-red-700 bg-red-700 text-white hover:bg-red-800 dark:hover:bg-rose-500/15 dark:bg-rose-500/15 dark:text-rose-300 dark:border dark:border-rose-400/20',
    idleClasses:
      'border-red-700 text-red-700 dark:border-current dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-400/10',
  },
  activate: {
    icon: PowerIcon,
    defaultMode: 'confirm',
    defaultLabel: 'Activar',
    defaultConfirmLabel: 'Sí, activar',
    activeClasses:
      'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border dark:border-emerald-400/20',
    idleClasses:
      'border-emerald-700 text-emerald-800 dark:border-current dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-400/10',
  },
};

interface ConfirmActionButtonProps {
  variant: Variant;
  onConfirm: () => void;
  mode?: Mode;
  toggleActive?: boolean;
  label?: string;
  confirmLabel?: string;
  iconOnly?: boolean;
  confirmVia?: ConfirmVia;
  confirmMessage?: string;
  className?: string;
}

export function ConfirmActionButton({
  variant,
  onConfirm,
  mode,
  toggleActive,
  label,
  confirmLabel,
  iconOnly = false,
  confirmVia = 'inline',
  confirmMessage = 'Esta acción no se puede deshacer.',
  className,
}: ConfirmActionButtonProps) {
  const config = VARIANT_CONFIG[variant];
  const resolvedMode = mode ?? config.defaultMode;
  const resolvedLabel = label ?? config.defaultLabel;
  const resolvedConfirmLabel = confirmLabel ?? config.defaultConfirmLabel;
  const Icon = config.icon;

  const [active, setActive] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const isActive = resolvedMode === 'toggle' ? (toggleActive ?? active) : active;

  function handleClick() {
    if (confirmVia === 'modal') {
      setModalOpen(true);
      return;
    }

    if (resolvedMode === 'toggle') {
      if (toggleActive === undefined) setActive((prev) => !prev);
      onConfirm();
      return;
    }

    if (active) {
      onConfirm();
    } else {
      setActive(true);
    }
  }

  function handleModalConfirm() {
    setModalOpen(false);
    onConfirm();
  }

  return (
    <>
      <button
        type="button"
        aria-label={isActive ? resolvedConfirmLabel : resolvedLabel}
        onClick={handleClick}
        className={cn(
          'flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium hover:cursor-pointer border',
          isActive ? config.activeClasses : config.idleClasses,
          className,
        )}
      >
        <Icon size={16} />
        {!iconOnly && (isActive ? resolvedConfirmLabel : resolvedLabel)}
      </button>

      {confirmVia === 'modal' && (
        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title={resolvedLabel}
          description={confirmMessage}
          level={3}
        >
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl px-3 py-1.5 text-sm font-medium text-secondary dark:text-mauve-300 hover:bg-subtle dark:hover:bg-mauve-700/40 hover:cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleModalConfirm}
              className="rounded-xl bg-red-700 hover:bg-red-800 dark:bg-rose-500/15 dark:hover:bg-rose-500/15 dark:text-rose-300 dark:border dark:border-rose-400/20 px-3 py-1.5 text-sm font-medium text-white hover:cursor-pointer"
            >
              {resolvedConfirmLabel}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
