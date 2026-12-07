import { afterEach, expect, it } from 'vitest';
import { budgetsRepository } from '@/features/budgets/data/budgetsRepository';
import { creditCardsRepository } from '@/features/credit-cards/data/creditCardsRepository';
import { movementsRepository } from '@/features/movements/data/movementsRepository';
import { calculateBudgetProgress } from '../utils/calculateBudgetProgress';
import { dateToPeriod } from '../utils/statementPeriod';
import { getModeHref, resetDemoData } from './financeStorage';

afterEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  sessionStorage.clear();
});

it('permite editar y restablecer los tres repositorios de demo sin tocar las claves personales', () => {
  const today = new Date();
  const period = dateToPeriod(today);
  const personalMovement = movementsRepository.create({
    categoryId: 'food',
    amount: 100,
    date: today.toISOString(),
  });
  const personalCard = creditCardsRepository.create({ name: 'Personal', closingDay: 15, isActive: true });
  const budget = { name: 'Personal', amount: 1000, period: 'monthly', categoryIds: null, isGeneral: true } as const;
  const legacyBudget = budgetsRepository.create(budget);
  const personalBudget = budgetsRepository.getGeneral(period);
  const keys = ['movements', 'creditCards', 'budgets', 'budgetsByMonth'];
  const personalStorage = keys.map((key) => localStorage.getItem(key));

  window.history.replaceState(null, '', getModeHref(true));
  const demoMovements = movementsRepository.getAll();
  const demoCards = creditCardsRepository.getAll();
  const demoBudgets = budgetsRepository.getAll(period);
  expect(demoMovements).not.toContainEqual(personalMovement);
  expect(demoCards).toHaveLength(2);
  expect(demoBudgets.map((item) => calculateBudgetProgress(item, demoMovements, today).status))
    .toEqual(['ok', 'warning', 'exceeded', 'ok']);
  expect(demoMovements.filter((item) => item.statementPeriod === period && item.installment))
    .toHaveLength(3);

  movementsRepository.remove(demoMovements[0].id);
  creditCardsRepository.remove(demoCards[0].id);
  budgetsRepository.remove(demoBudgets[1].id, period);
  expect(movementsRepository.getAll()).toEqual(demoMovements.slice(1));
  expect(creditCardsRepository.getAll()).toEqual(demoCards.slice(1));
  expect(budgetsRepository.getAll(period)).toHaveLength(demoBudgets.length - 1);

  resetDemoData();
  expect(movementsRepository.getAll()).toEqual(demoMovements);
  expect(creditCardsRepository.getAll()).toEqual(demoCards);
  expect(budgetsRepository.getAll(period)).toEqual(demoBudgets);

  window.history.replaceState(null, '', getModeHref(false));
  expect(movementsRepository.getAll()).toEqual([personalMovement]);
  expect(creditCardsRepository.getAll()).toEqual([personalCard]);
  expect(budgetsRepository.getAll()).toEqual([legacyBudget]);
  expect(budgetsRepository.getGeneral(period)).toEqual(personalBudget);
  expect(keys.map((key) => localStorage.getItem(key))).toEqual(personalStorage);
});
