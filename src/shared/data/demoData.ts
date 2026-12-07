import type { Budget } from '@/features/budgets/types';
import type { CreditCard } from '@/features/credit-cards/types';
import type { Movement } from '@/features/movements/types';
import { generateInstallments } from '../utils/generateInstallments';
import { dateToPeriod } from '../utils/statementPeriod';

export function createDemoData(today = new Date()) {
  const year = today.getFullYear();
  const month = today.getMonth();
  const date = (offset: number, day: number) => new Date(year, month + offset, day, 12);
  const currentPeriod = dateToPeriod(today);
  const previousPeriod = dateToPeriod(date(-1, 1));

  const creditCards: CreditCard[] = [
    { id: 'demo-visa', name: 'Visa Demo', closingDay: 15, isActive: true, closingDayConfirmedPeriod: currentPeriod },
    { id: 'demo-mastercard', name: 'Mastercard Demo', closingDay: 23, isActive: true, closingDayConfirmedPeriod: currentPeriod },
  ];

  const monthlyMovements = [
    { day: 1, categoryId: 'salary', description: 'Sueldo mensual', amount: 980000, paymentMethodId: 'debit' },
    { day: 2, categoryId: 'home', description: 'Alquiler y expensas', amount: 330000, paymentMethodId: 'debit' },
    { day: 3, categoryId: 'food', description: 'Compra de supermercado', amount: 72000, paymentMethodId: 'debit' },
    { day: 5, categoryId: 'transport', description: 'Carga de SUBE', amount: 14500, paymentMethodId: 'debit' },
    { day: 6, categoryId: 'social', description: 'Cena con amigos', amount: 36000, paymentMethodId: 'cash' },
    { day: 8, categoryId: 'other', description: 'Proyecto freelance', amount: 125000, paymentMethodId: 'debit' },
    { day: 10, categoryId: 'food', description: 'Verdulería y almacén', amount: 32000, paymentMethodId: 'cash' },
    { day: 12, categoryId: 'social', description: 'Brunch con amigos', amount: 18000, paymentMethodId: 'debit' },
  ];

  const movements: Movement[] = [-1, 0].flatMap((offset) =>
    monthlyMovements.map(({ day, ...movement }, index) => ({
      ...movement,
      id: `demo-movement-${offset}-${index}`,
      date: date(offset, day).toISOString(),
    })),
  );

  const purchases = [
    { card: creditCards[0], offset: -1, day: 8, categoryId: 'home', description: 'Silla de escritorio', amount: 48500, count: 3 },
    { card: creditCards[1], offset: -1, day: 25, categoryId: 'shopping', description: 'Auriculares', amount: 27000, count: 3 },
    { card: creditCards[0], offset: 0, day: 10, categoryId: 'leisure', description: 'Entradas para un recital', amount: 42000, count: 1 },
  ];

  for (const [index, { card, offset, day, count, ...purchase }] of purchases.entries()) {
    const groupId = `demo-purchase-${index}`;
    const installments = generateInstallments(
      { ...purchase, paymentMethodId: card.id, date: date(offset, day).toISOString() },
      count,
      card.closingDay,
      groupId,
    );
    movements.push(...installments.map((installment, i) => ({
      ...installment,
      id: `${groupId}-${i + 1}`,
    })));
  }

  const budgetTemplates = [
    { name: 'Presupuesto general', amount: 740000, categoryIds: null, isGeneral: true },
    { name: 'Supermercado y almacén', amount: 120000, categoryIds: ['food'], isGeneral: false },
    { name: 'Salidas', amount: 50000, categoryIds: ['social'], isGeneral: false },
    { name: 'Transporte', amount: 35000, categoryIds: ['transport'], isGeneral: false },
  ];
  const budgetsByMonth: Record<string, Budget[]> = Object.fromEntries(
    [previousPeriod, currentPeriod].map((period) => [
      period,
      budgetTemplates.map((budget, i): Budget => ({
        ...budget,
        id: `demo-budget-${period}-${i}`,
        period: 'monthly',
      })),
    ]),
  );

  return { movements, creditCards, budgetsByMonth };
}
