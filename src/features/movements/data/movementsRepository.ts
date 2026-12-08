import type { Installment, Movement } from '../types';
import { readFinanceData, writeFinanceData } from '@/shared/data/financeStorage';

const STORAGE_KEY = 'movements';

function readAll(): Movement[] {
  return readFinanceData(STORAGE_KEY) ?? [];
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

    const updated: Movement = { ...updates, id };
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
