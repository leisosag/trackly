import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMovements } from './useMovements';

function seedDefaultCard() {
  localStorage.setItem(
    'creditCards',
    JSON.stringify([
      {
        id: 'default-card',
        name: 'Tarjeta principal',
        closingDay: 15,
        isActive: true,
        closingDayConfirmedPeriod: '2026-07',
      },
    ]),
  );
}

describe('useMovements', () => {
  beforeEach(() => {
    localStorage.clear();
    seedDefaultCard();
  });

  it('al cargar una compra en cuotas con tarjeta de crédito, cada cuota conserva la fecha real de compra y solo varía su statementPeriod', () => {
    const { result } = renderHook(() => useMovements());

    act(() => {
      result.current.addMovement({
        categoryId: 'shopping',
        amount: 100,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'default-card',
        installmentsCount: 3,
      });
    });

    expect(result.current.movements).toHaveLength(3);
    expect(
      result.current.movements.every(
        (m) => m.date === '2026-07-05T10:00:00.000Z',
      ),
    ).toBe(true);

    const periods = result.current.movements
      .map((m) => m.statementPeriod)
      .sort();
    expect(periods).toEqual(['2026-07', '2026-08', '2026-09']);
  });

  it('un movimiento sin medio de pago crédito conserva la fecha original tal cual fue cargada', () => {
    const { result } = renderHook(() => useMovements());

    act(() => {
      result.current.addMovement({
        categoryId: 'food',
        amount: 1500,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'debit',
      });
    });

    expect(result.current.movements[0].date).toBe('2026-07-05T10:00:00.000Z');
  });

  it('updateInstallmentGroup regenera todas las cuotas del grupo con los nuevos datos, conservando cantidad y groupId', () => {
    const { result } = renderHook(() => useMovements());

    act(() => {
      result.current.addMovement({
        categoryId: 'shopping',
        amount: 100,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'default-card',
        installmentsCount: 3,
      });
    });

    const groupId = result.current.movements[0].installment!.groupId;
    const ids = result.current.movements.map(({ id }) => id);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    try {
      act(() => {
        result.current.updateInstallmentGroup(groupId, {
          categoryId: 'leisure',
          amount: 150,
          date: '2026-08-16T10:00:00.000Z',
          paymentMethodId: 'default-card',
        });
      });

      expect(setItem).toHaveBeenCalledExactlyOnceWith(
        'movements',
        JSON.stringify(result.current.movements),
      );
    } finally {
      setItem.mockRestore();
    }

    expect(result.current.movements.map(({ id }) => id)).toEqual(ids);
    expect(result.current.movements.map(({ statementPeriod }) => statementPeriod))
      .toEqual(['2026-09', '2026-10', '2026-11']);
    expect(result.current.movements).toHaveLength(3);
    expect(
      result.current.movements.every(
        (m) =>
          m.categoryId === 'leisure' &&
          m.amount === 150 &&
          m.date === '2026-08-16T10:00:00.000Z' &&
          m.installment?.groupId === groupId &&
          m.installment?.total === 3,
      ),
    ).toBe(true);
  });

  it('mantiene las cuotas originales cuando falla la escritura y permite reintentar', () => {
    const { result } = renderHook(() => useMovements());
    const purchase = {
      categoryId: 'shopping',
      amount: 100,
      date: '2026-07-05T10:00:00.000Z',
      paymentMethodId: 'default-card',
    };
    act(() => result.current.addMovement({ ...purchase, installmentsCount: 3 }));
    const original = result.current.movements;
    const groupId = original[0].installment!.groupId;
    const updates = { ...purchase, amount: 200 };
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Almacenamiento lleno', 'QuotaExceededError');
    });
    try {
      expect(() => act(() => {
        result.current.updateInstallmentGroup(groupId, updates);
      })).toThrow('Almacenamiento lleno');
      expect(result.current.movements).toBe(original);
      expect(localStorage.getItem('movements')).toBe(JSON.stringify(original));

      act(() => { result.current.updateInstallmentGroup(groupId, updates); });
      expect(result.current.movements).toEqual(original.map((movement) => ({
        ...movement,
        amount: 200,
      })));
    } finally {
      setItem.mockRestore();
    }
  });

  it('updateInstallmentGroup no afecta movimientos de otros grupos o sin cuotas', () => {
    const { result } = renderHook(() => useMovements());

    act(() => {
      result.current.addMovement({
        categoryId: 'food',
        amount: 50,
        date: '2026-07-01T10:00:00.000Z',
        paymentMethodId: 'debit',
      });
      result.current.addMovement({
        categoryId: 'shopping',
        amount: 100,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'default-card',
        installmentsCount: 2,
      });
    });

    const groupId = result.current.movements.find((m) => m.installment)!
      .installment!.groupId;

    act(() => {
      result.current.updateInstallmentGroup(groupId, {
        categoryId: 'leisure',
        amount: 999,
        date: '2026-08-01T10:00:00.000Z',
        paymentMethodId: 'default-card',
      });
    });

    expect(
      result.current.movements.find((m) => m.paymentMethodId === 'debit')
        ?.amount,
    ).toBe(50);
  });

  it('removeInstallmentGroup elimina todas las cuotas del grupo indicado', () => {
    const { result } = renderHook(() => useMovements());

    act(() => {
      result.current.addMovement({
        categoryId: 'food',
        amount: 50,
        date: '2026-07-01T10:00:00.000Z',
        paymentMethodId: 'debit',
      });
      result.current.addMovement({
        categoryId: 'shopping',
        amount: 100,
        date: '2026-07-05T10:00:00.000Z',
        paymentMethodId: 'default-card',
        installmentsCount: 3,
      });
    });

    const groupId = result.current.movements.find((m) => m.installment)!
      .installment!.groupId;

    act(() => {
      result.current.removeInstallmentGroup(groupId);
    });

    expect(result.current.movements).toHaveLength(1);
    expect(result.current.movements[0].paymentMethodId).toBe('debit');
  });
});
