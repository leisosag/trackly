import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreditCardsPage } from './CreditCardsPage';
import { SelectedMonthProvider } from '@/shared/context';
import { Toaster } from 'sonner';

function seedMovements() {
  localStorage.setItem(
    'movements',
    JSON.stringify([
      {
        id: '1',
        categoryId: 'food',
        amount: 100,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'default-card',
        statementPeriod: '2026-07',
        installment: { groupId: 'g1', number: 1, total: 1 },
      },
      {
        id: '2',
        categoryId: 'food',
        amount: 200,
        date: '2026-07-06T10:00:00.000Z',
        paymentMethodId: 'debit',
      },
      {
        id: '3',
        categoryId: 'transport',
        amount: 300,
        date: '2026-06-20T10:00:00.000Z',
        paymentMethodId: 'default-card',
        statementPeriod: '2026-08',
      },
    ]),
  );
}

function renderPage() {
  return render(
    <SelectedMonthProvider>
      <Toaster />
      <CreditCardsPage />
    </SelectedMonthProvider>,
  );
}

describe('CreditCardsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-07-15T12:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('muestra los movimientos de crédito del período seleccionado y su total', () => {
    seedMovements();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    expect(screen.getByText('Comida')).toBeInTheDocument();
    expect(screen.getByTestId('credit-cards-total')).toHaveTextContent('100'); // total del header
    expect(screen.getByText(/-100/)).toBeInTheDocument(); // importe del movimiento
  });

  it('excluye movimientos que no son de tarjeta de crédito aunque sean del mismo mes', () => {
    seedMovements();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    expect(screen.queryByText('200')).not.toBeInTheDocument();
  });

  it('excluye movimientos de crédito de otro statementPeriod', () => {
    seedMovements();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    expect(screen.queryByText('Transporte')).not.toBeInTheDocument();
  });

  it('muestra el estado vacío cuando no hay movimientos de crédito en el período', () => {
    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    expect(
      screen.getByText('Todavía no cargaste movimientos en este período'),
    ).toBeInTheDocument();
  });

  it('muestra el período formateado en el encabezado', () => {
    seedMovements();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    expect(screen.getByText('Resumen de Julio de 2026')).toBeInTheDocument();
  });

  it('agrupa los movimientos por tarjeta, mostrando el nombre de cada una como encabezado', () => {
    seedMovements();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    // el encabezado de grupo es un <h4>, no un botón: no choca con
    // CreditCardList porque el modal de gestión ni siquiera está abierto acá
    expect(
      screen.getByRole('heading', { name: 'Tarjeta principal' }),
    ).toBeInTheDocument();
  });

  it('abre el modal de gestión de tarjetas al tocar el ícono de ajustes', async () => {
    const user = userEvent.setup();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    await user.click(
      screen.getByRole('button', { name: /gestionar tarjetas/i }),
    );

    // dentro del modal, la tarjeta se lista como botón (CreditCardList);
    // el <h4> de agrupación del main también dice "Tarjeta principal", por
    // eso se apunta puntualmente al rol "button" para desambiguar
    expect(
      screen.getByRole('button', { name: /tarjeta principal/i }),
    ).toBeInTheDocument();
  });

  it('permite crear una nueva tarjeta desde el modal de gestión', async () => {
    const user = userEvent.setup();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    await user.click(
      screen.getByRole('button', { name: /gestionar tarjetas/i }),
    );
    await user.click(screen.getByRole('button', { name: /agregar tarjeta/i }));

    await user.type(screen.getByLabelText(/nombre de la tarjeta/i), 'Visa');
    await user.type(screen.getByLabelText(/día de cierre/i), '10');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // apenas se crea, el main también arma un grupo "Visa" (0 movimientos),
    // así que se apunta al botón de CreditCardList, no a getByText
    expect(screen.getByRole('button', { name: /visa/i })).toBeInTheDocument();
  });

  it('permite editar el nombre de la tarjeta principal', async () => {
    const user = userEvent.setup();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    await user.click(
      screen.getByRole('button', { name: /gestionar tarjetas/i }),
    );
    await user.click(
      screen.getByRole('button', { name: /tarjeta principal/i }),
    );
    await user.click(screen.getByRole('button', { name: /editar/i }));

    const nameInput = screen.getByLabelText(/nombre de la tarjeta/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Mi Visa');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // después de guardar, el modal de edición se cierra pero el de gestión
    // sigue abierto, y el main también actualiza su <h4> a "Mi Visa" — por
    // eso se apunta al botón de la lista, no a getByText
    expect(
      screen.getByRole('button', { name: /mi visa/i }),
    ).toBeInTheDocument();
  });

  it('permite reactivar una tarjeta desactivada desde el modal de gestión', async () => {
    const user = userEvent.setup();

    render(
      <SelectedMonthProvider>
        <CreditCardsPage />
      </SelectedMonthProvider>,
    );

    // crear y luego desactivar una tarjeta nueva
    await user.click(
      screen.getByRole('button', { name: /gestionar tarjetas/i }),
    );
    await user.click(screen.getByRole('button', { name: /agregar tarjeta/i }));
    await user.type(screen.getByLabelText(/nombre de la tarjeta/i), 'Visa');
    await user.type(screen.getByLabelText(/día de cierre/i), '10');
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    await user.click(screen.getByRole('button', { name: /visa/i }));
    await user.click(screen.getByRole('button', { name: /desactivar/i }));
    await user.click(screen.getByRole('button', { name: /Sí, desactivar/i }));

    // desactivada: ya no forma parte de activeCards, así que desaparece del
    // grupo del main y "Visa" vuelve a ser único en pantalla
    await user.click(screen.getByRole('button', { name: /visa/i }));
    await user.click(screen.getByRole('button', { name: /activar/i }));
    await user.click(screen.getByRole('button', { name: /Sí, activar/i }));

    expect(screen.getByText(/Cierre día 10/)).not.toHaveTextContent(
      'Desactivada',
    );
  });

  it('muestra un toast recordando actualizar el cierre si no fue confirmado este mes', async () => {
    localStorage.setItem(
      'creditCards',
      JSON.stringify([
        {
          id: 'default-card',
          name: 'Tarjeta principal',
          closingDay: 15,
          isActive: true,
          closingDayConfirmedPeriod: '2026-06', // mes anterior
        },
      ]),
    );

    renderPage();

    // función matcher: sonner puede envolver el texto del toast en más de
    // un nodo interno, por eso se ignora el markup y se compara el texto
    // acumulado del elemento contenedor en vez de un string/regex exacto
    const expectedText =
      'Recordá actualizar la fecha de cierre de Tarjeta principal para este mes';

    expect(
      await screen.findByText((_, element) => {
        if (!element?.textContent?.includes(expectedText)) return false;
        return !Array.from(element.children).some((child) =>
          child.textContent?.includes(expectedText),
        );
      }),
    ).toBeInTheDocument();
  });

  it('no muestra el toast si el cierre ya fue confirmado en el mes actual', () => {
    localStorage.setItem(
      'creditCards',
      JSON.stringify([
        {
          id: 'default-card',
          name: 'Tarjeta principal',
          closingDay: 15,
          isActive: true,
          closingDayConfirmedPeriod: '2026-07', // mes actual
        },
      ]),
    );

    renderPage();

    expect(
      screen.queryByText(/Recordá actualizar la fecha de cierre/),
    ).not.toBeInTheDocument();
  });

  it('no muestra el toast para una tarjeta desactivada', () => {
    localStorage.setItem(
      'creditCards',
      JSON.stringify([
        {
          id: 'default-card',
          name: 'Tarjeta principal',
          closingDay: 15,
          isActive: false,
          closingDayConfirmedPeriod: '2026-06',
        },
      ]),
    );

    renderPage();

    expect(
      screen.queryByText(/Recordá actualizar la fecha de cierre/),
    ).not.toBeInTheDocument();
  });

  it('al tocar la cuota 1 de una compra en tarjeta, abre el modal de edición', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByText('Comida'));

    expect(screen.getByText('Editar compra')).toBeInTheDocument();
  });

  it('al tocar una cuota que no es la raíz, avisa y no abre el modal de edición', async () => {
    localStorage.setItem(
      'movements',
      JSON.stringify([
        {
          id: '1',
          categoryId: 'shopping',
          amount: 100,
          date: '2026-07-05T10:00:00.000Z',
          paymentMethodId: 'default-card',
          statementPeriod: '2026-07',
          installment: { groupId: 'g1', number: 2, total: 3 },
        },
      ]),
    );
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByText('Compras'));

    expect(screen.queryByText('Editar compra')).not.toBeInTheDocument();
  });

  it('permite editar la cuota raíz y actualiza el total del período mostrado', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByText('Comida'));
    await user.click(screen.getByRole('button', { name: /editar/i }));

    // borra "100" y carga un nuevo monto vía calculadora
    await user.click(screen.getByText('⌫'));
    await user.click(screen.getByText('⌫'));
    await user.click(screen.getByText('⌫'));
    await user.click(screen.getByText('2'));
    await user.click(screen.getByText('0'));
    await user.click(screen.getByText('0'));
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    expect(await screen.findByText('Compra actualizada')).toBeInTheDocument();
    expect(screen.getByTestId('credit-cards-total')).toHaveTextContent('200');
  });

  it('mantiene el formulario abierto y permite reintentar si falla el guardado', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByText('Comida'));
    await user.click(screen.getByRole('button', { name: 'Editar' }));
    const description = screen.getByRole('textbox', { name: 'Descripción del movimiento' });
    await user.clear(description);
    await user.type(description, 'Compra corregida');
    const saved = localStorage.getItem('movements');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Almacenamiento lleno', 'QuotaExceededError');
    });

    try {
      await user.click(screen.getByRole('button', { name: 'guardar' }));
      expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar la compra');
      expect(description).toHaveValue('Compra corregida');
      expect(localStorage.getItem('movements')).toBe(saved);
      expect(screen.queryByText('Compra actualizada')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'guardar' }));
      expect(await screen.findByText('Compra actualizada')).toBeInTheDocument();
      expect(screen.getByText('Compra corregida')).toBeInTheDocument();
    } finally {
      setItem.mockRestore();
    }
  });

  it('permite eliminar la cuota raíz mediante el modal de confirmación', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByText('Comida'));
    await user.click(screen.getByRole('button', { name: /eliminar/i }));
    await user.click(screen.getByRole('button', { name: /sí, eliminar/i }));

    expect(await screen.findByText('Compra eliminada')).toBeInTheDocument();
    expect(screen.queryByText('Comida')).not.toBeInTheDocument();
  });

  it('abre el modal de filtro por categoría al tocar el ícono de filtrar', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: /filtrar por categoría/i }),
    );

    expect(
      screen.getByRole('heading', { name: 'Filtrar por categoría' }),
    ).toBeInTheDocument();
  });

  it('filtra por categoría y suma el total incluyendo cuotas de compras de otro mes', async () => {
    localStorage.setItem(
      'movements',
      JSON.stringify([
        {
          id: '1',
          categoryId: 'food',
          amount: 100,
          date: '2026-07-05T10:00:00.000Z',
          paymentMethodId: 'default-card',
          statementPeriod: '2026-07',
          installment: { groupId: 'g1', number: 1, total: 1 },
        },
        {
          id: '2',
          categoryId: 'food',
          amount: 50,
          date: '2026-06-10T10:00:00.000Z', // compra de junio, 2da cuota factura en julio
          paymentMethodId: 'default-card',
          statementPeriod: '2026-07',
          installment: { groupId: 'g2', number: 2, total: 2 },
        },
        {
          id: '3',
          categoryId: 'transport',
          amount: 30,
          date: '2026-07-06T10:00:00.000Z',
          paymentMethodId: 'default-card',
          statementPeriod: '2026-07',
          installment: { groupId: 'g3', number: 1, total: 1 },
        },
      ]),
    );

    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: /filtrar por categoría/i }),
    );
    await user.click(screen.getByRole('checkbox', { name: 'Comida' }));
    await user.click(screen.getByRole('button', { name: 'Filtrar' }));

    expect(screen.getByText(/Gasto: 150/)).toBeInTheDocument();
    expect(screen.queryByText('Transporte')).not.toBeInTheDocument();
  });

  it('el total del header no se modifica al aplicar el filtro de categoría', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    const totalAntes = screen.getByTestId('credit-cards-total').textContent;

    await user.click(
      screen.getByRole('button', { name: /filtrar por categoría/i }),
    );
    await user.click(screen.getByRole('checkbox', { name: 'Comida' }));
    await user.click(screen.getByRole('button', { name: 'Filtrar' }));

    expect(screen.getByTestId('credit-cards-total').textContent).toBe(
      totalAntes,
    );
  });

  it('permite quitar el filtro de categoría aplicado', async () => {
    seedMovements();
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole('button', { name: /filtrar por categoría/i }),
    );
    await user.click(screen.getByRole('checkbox', { name: 'Comida' }));
    await user.click(screen.getByRole('button', { name: 'Filtrar' }));

    expect(
      screen.getByRole('button', { name: /quitar filtro/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /quitar filtro/i }));

    expect(
      screen.queryByRole('button', { name: /quitar filtro/i }),
    ).not.toBeInTheDocument();
  });
});
