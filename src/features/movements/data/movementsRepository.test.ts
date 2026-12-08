import { describe, it, expect, beforeEach } from 'vitest';
import { movementsRepository } from './movementsRepository';

describe('movementsRepository', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('devuelve un array vacío cuando no hay movimientos guardados', () => {
    expect(movementsRepository.getAll()).toEqual([]);
  });

  it('crea un movimiento y lo persiste', () => {
    const created = movementsRepository.create({
      categoryId: 'food',
      amount: 1500,
      date: '2026-07-01T12:00:00.000Z',
    });

    expect(created.id).toBeDefined();

    const all = movementsRepository.getAll();
    expect(all).toHaveLength(1);
    expect(all[0].categoryId).toBe('food');
  });

  it('acumula movimientos sin pisar los anteriores', () => {
    movementsRepository.create({
      categoryId: 'food',
      amount: 100,
      date: '2026-07-01',
    });
    movementsRepository.create({
      categoryId: 'salary',
      amount: 5000,
      date: '2026-07-02',
    });

    expect(movementsRepository.getAll()).toHaveLength(2);
  });

  it('crea varios movimientos de una vez y los persiste', () => {
    const created = movementsRepository.createMany([
      { categoryId: 'food', amount: 100, date: '2026-07-01T10:00:00.000Z' },
      { categoryId: 'food', amount: 100, date: '2026-08-01T10:00:00.000Z' },
    ]);

    expect(created).toHaveLength(2);
    expect(created[0].id).toBeDefined();
    expect(created[1].id).toBeDefined();
    expect(movementsRepository.getAll()).toHaveLength(2);
  });

  it('createMany no pisa los movimientos ya existentes', () => {
    movementsRepository.create({
      categoryId: 'salary',
      amount: 5000,
      date: '2026-07-01',
    });

    movementsRepository.createMany([
      { categoryId: 'food', amount: 100, date: '2026-07-01T10:00:00.000Z' },
      { categoryId: 'food', amount: 100, date: '2026-08-01T10:00:00.000Z' },
    ]);

    expect(movementsRepository.getAll()).toHaveLength(3);
  });

  it('actualiza un movimiento existente', () => {
    const created = movementsRepository.create({
      categoryId: 'food',
      amount: 1500,
      date: '2026-07-01T12:00:00.000Z',
    });

    const updated = movementsRepository.update(created.id, {
      categoryId: 'food',
      amount: 2000,
      description: 'Corregido',
      date: '2026-07-01T12:00:00.000Z',
    });

    expect(updated?.amount).toBe(2000);
    expect(updated?.description).toBe('Corregido');
    expect(movementsRepository.getAll()).toHaveLength(1);
  });

  it('recupera los datos de resumen de una compra guardada por la versión anterior', () => {
    localStorage.setItem('creditCards', JSON.stringify([
      { id: 'visa', name: 'Visa', closingDay: 15, isActive: true },
    ]));
    const purchase = {
      id: 'saved-without-period',
      categoryId: 'food',
      description: 'Almacén',
      date: new Date(2026, 6, 20, 12).toISOString(),
      amount: 1500,
      paymentMethodId: 'visa',
    };
    const debit = { ...purchase, id: 'debit-movement', paymentMethodId: 'debit' };
    localStorage.setItem('movements', JSON.stringify([purchase, debit]));

    const expected = [
      {
        ...purchase,
        statementPeriod: '2026-08',
        installment: { groupId: purchase.id, number: 1, total: 1 },
      },
      debit,
    ];
    expect(movementsRepository.getAll()).toEqual(expected);
    expect(movementsRepository.getAll()).toEqual(expected);
  });

  it('devuelve null al intentar actualizar un id inexistente', () => {
    const result = movementsRepository.update('id-fantasma', {
      categoryId: 'food',
      amount: 100,
      date: '2026-07-01',
    });

    expect(result).toBeNull();
  });

  it('elimina un movimiento por id', () => {
    const created = movementsRepository.create({
      categoryId: 'food',
      amount: 1500,
      date: '2026-07-01T12:00:00.000Z',
    });

    movementsRepository.remove(created.id);

    expect(movementsRepository.getAll()).toHaveLength(0);
  });

  it('no rompe si intenta eliminar un id inexistente', () => {
    movementsRepository.create({
      categoryId: 'food',
      amount: 100,
      date: '2026-07-01',
    });

    expect(() => movementsRepository.remove('id-fantasma')).not.toThrow();
    expect(movementsRepository.getAll()).toHaveLength(1);
  });

  it('elimina varios movimientos por id de una sola vez', () => {
    const a = movementsRepository.create({
      categoryId: 'food',
      amount: 100,
      date: '2026-07-01T10:00:00.000Z',
    });
    const b = movementsRepository.create({
      categoryId: 'food',
      amount: 200,
      date: '2026-07-02T10:00:00.000Z',
    });
    movementsRepository.create({
      categoryId: 'salary',
      amount: 5000,
      date: '2026-07-01T10:00:00.000Z',
    });

    movementsRepository.removeMany([a.id, b.id]);

    expect(movementsRepository.getAll()).toHaveLength(1);
  });

  it('removeMany no rompe si algún id no existe', () => {
    const created = movementsRepository.create({
      categoryId: 'food',
      amount: 100,
      date: '2026-07-01',
    });

    expect(() =>
      movementsRepository.removeMany([created.id, 'id-fantasma']),
    ).not.toThrow();
    expect(movementsRepository.getAll()).toHaveLength(0);
  });
});
