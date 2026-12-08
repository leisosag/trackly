import type { Installment, Movement } from '../types';
import { creditCardsRepository } from '@/features/credit-cards/data/creditCardsRepository';
import { paymentMethodsSeed } from '@/features/payment-methods/data/paymentMethodsSeed';
import { readFinanceData, writeFinanceData } from '@/shared/data/financeStorage';
import { generateInstallments } from '@/shared/utils/generateInstallments';

const STORAGE_KEY = 'movements';

function completeCreditMovement(movement: Movement): Movement {
  const { paymentMethodId, statementPeriod, installment, id } = movement;
  if (
    !paymentMethodId ||
    statementPeriod !== undefined ||
    installment ||
    paymentMethodsSeed.some((method) => method.id === paymentMethodId)
  ) {
    return movement;
  }

  const card = creditCardsRepository.getAll().find(
    (item) => item.id === paymentMethodId && item.isActive,
  );
  if (!card) return movement;

  // Una conversión desde débito representa la compra completa en una sola cuota.
  // Un identificador estable también permite abrir y editar registros previos.
  const [purchase] = generateInstallments(movement, 1, card.closingDay, id);
  return { ...purchase, id };
}

function readAll(): Movement[] {
  // Recupera movimientos guardados con tarjeta pero sin datos de resumen.
  return (readFinanceData(STORAGE_KEY) ?? []).map(completeCreditMovement);
}

function writeAll(movements: Movement[]): void {
  writeFinanceData(STORAGE_KEY, movements);
}

export const movementsRepository = {
  getAll(): Movement[] {
    return readAll();
  },

  create(movement: Omit<Movement, 'id'>): Movement {
    const newMovement: Movement = {
      ...movement,
      id: crypto.randomUUID(),
    };
    const all = readAll();
    writeAll([...all, newMovement]);
    return newMovement;
  },

  // Usado para generar de una sola vez todas las cuotas de una compra en crédito (ver shared/utils/generateInstallments).
  createMany(movements: Omit<Movement, 'id'>[]): Movement[] {
    const newMovements: Movement[] = movements.map((m) => ({
      ...m,
      id: crypto.randomUUID(),
    }));
    const all = readAll();
    writeAll([...all, ...newMovements]);
    return newMovements;
  },

  replaceInstallmentGroup(
    groupId: string,
    replacements: (Omit<Movement, 'id'> & { installment: Installment })[],
  ): Movement[] | null {
    const all = readAll();
    const previousIds = new Map<number, string>();
    const otherMovements = all.filter(({ id, installment }) => {
      if (installment?.groupId !== groupId) return true;
      previousIds.set(installment.number, id);
      return false;
    });
    if (previousIds.size === 0) return null;

    const next = [
      ...otherMovements,
      ...replacements.map((movement) => ({
        ...movement,
        id: previousIds.get(movement.installment.number) ?? crypto.randomUUID(),
      })),
    ];
    writeAll(next);
    return next;
  },

  update(id: string, updates: Omit<Movement, 'id'>): Movement | null {
    const all = readAll();
    const index = all.findIndex((m) => m.id === id);
    if (index === -1) return null;

    const updated = completeCreditMovement({ ...updates, id });
    const newAll = [...all];
    newAll[index] = updated;
    writeAll(newAll);
    return updated;
  },

  remove(id: string): void {
    const all = readAll();
    writeAll(all.filter((m) => m.id !== id));
  },

  removeMany(ids: string[]): void {
    const all = readAll();
    const idSet = new Set(ids);
    writeAll(all.filter((m) => !idSet.has(m.id)));
  },
};
