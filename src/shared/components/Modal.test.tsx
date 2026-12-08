import { describe, it, expect, vi } from 'vitest';
import { useRef, useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal';

describe('Modal', () => {
  it('no muestra el contenido cuando open es false', () => {
    render(
      <Modal open={false} onOpenChange={() => {}} title="Test">
        <p>Contenido</p>
      </Modal>,
    );

    expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
  });

  it('muestra el contenido y el título cuando open es true', () => {
    render(
      <Modal open={true} onOpenChange={() => {}} title="Nuevo movimiento">
        <p>Contenido</p>
      </Modal>,
    );

    expect(screen.getByText('Nuevo movimiento')).toBeInTheDocument();
    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });

  it('mantiene el foco en el diálogo activo y lo devuelve a cada disparador al cerrar con Escape', async () => {
    function Dialogs() {
      const [parent, setParent] = useState(false);
      const [child, setChild] = useState(false);

      return (
        <>
          <button onClick={() => setParent(true)}>Abrir formulario</button>
          <Modal open={parent} onOpenChange={setParent} title="Formulario">
            <button onClick={() => setChild(true)}>Abrir confirmación</button>
          </Modal>
          <Modal
            open={child}
            onOpenChange={setChild}
            title="Confirmar"
            description="Se eliminará el registro."
            level={2}
          >
            <button>Cancelar</button>
          </Modal>
        </>
      );
    }

    const user = userEvent.setup();
    render(<Dialogs />);
    const opener = screen.getByRole('button', { name: 'Abrir formulario' });
    await user.tab();
    expect(opener).toHaveFocus();
    await user.keyboard('{Enter}');

    const form = screen.getByRole('dialog', { name: 'Formulario' });
    const childOpener = within(form).getByRole('button', { name: 'Abrir confirmación' });
    expect(within(form).getByRole('button', { name: 'Cerrar' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(childOpener).toHaveFocus();
    await user.keyboard('{Enter}');

    const child = screen.getByRole('dialog', { name: 'Confirmar' });
    expect(child).toHaveAccessibleDescription('Se eliminará el registro.');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(childOpener).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('devuelve el foco a la región indicada si se elimina el disparador', async () => {
    function DeletableDialog() {
      const [open, setOpen] = useState(false);
      const [deleted, setDeleted] = useState(false);
      const mainRef = useRef<HTMLElement>(null);

      return (
        <main ref={mainRef} tabIndex={-1}>
          {!deleted && <button onClick={() => setOpen(true)}>Ver registro</button>}
          <Modal open={open} onOpenChange={setOpen} title="Registro" fallbackFocusRef={mainRef}>
            <button
              onClick={() => {
                setDeleted(true);
                setOpen(false);
              }}
            >
              Eliminar registro
            </button>
          </Modal>
        </main>
      );
    }

    const user = userEvent.setup();
    render(<DeletableDialog />);
    await user.click(screen.getByRole('button', { name: 'Ver registro' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar registro' }));
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
  });

  it('llama a onOpenChange al hacer click en cerrar', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();

    render(
      <Modal open={true} onOpenChange={handleOpenChange} title="Test">
        <p>Contenido</p>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: /cerrar/i }));

    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });
});
