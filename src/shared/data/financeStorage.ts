import type { Budget } from '@/features/budgets/types';
import { createDemoData } from './demoData';

const DEMO_STORAGE_KEY = 'trackly-demo-v1';
type FinanceData = ReturnType<typeof createDemoData> & { budgets?: Budget[] };

export function isDemoMode() {
  return new URLSearchParams(window.location.search).get('demo') === '1';
}

export function getModeHref(demo: boolean) {
  const url = new URL(window.location.href);
  if (demo) url.searchParams.set('demo', '1');
  else url.searchParams.delete('demo');
  return url.pathname + url.search + url.hash;
}

export function resetDemoData() {
  const data = createDemoData();
  sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
  return data;
}

function readDemoData(): FinanceData {
  const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as FinanceData) : resetDemoData();
}

export function readFinanceData<K extends keyof FinanceData>(key: K): FinanceData[K] | undefined {
  if (isDemoMode()) return readDemoData()[key];

  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as FinanceData[K]) : undefined;
}

export function writeFinanceData<K extends keyof FinanceData>(key: K, value: FinanceData[K]) {
  if (isDemoMode()) {
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({ ...readDemoData(), [key]: value }));
  } else {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
