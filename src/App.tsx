import { useState } from 'react';
import { Toaster } from 'sonner';
import {
  WalletIcon,
  ChartPieIcon,
  CreditCardIcon,
} from '@phosphor-icons/react';
import { MovementsPage } from '@/features/movements';
import {
  BottomNav,
  ConfirmActionButton,
  MonthSelector,
  type NavItem,
} from '@/shared/components';
import { BudgetsPage } from '@/features/budgets';
import { CreditCardsPage } from './features/credit-cards';
import {
  getModeHref,
  isDemoMode,
  resetDemoData,
} from '@/shared/data/financeStorage';

type AppSection = 'movements' | 'budgets' | 'credit-cards';

function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('movements');
  const demo = isDemoMode();

  const NAV_ITEMS: NavItem[] = [
    { id: 'movements', label: 'Movimientos', icon: WalletIcon },
    { id: 'budgets', label: 'Presupuestos', icon: ChartPieIcon },
    { id: 'credit-cards', label: 'Tarjetas', icon: CreditCardIcon },
  ];

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-mauve-950">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 1000,
          classNames: {
            toast: 'bg-neutral-900 text-white border-none',
          },
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-neutral-200 bg-white px-4 py-1 text-sm dark:border-mauve-700 dark:bg-mauve-900">
        {demo && (
          <p className="py-2 text-neutral-700 dark:text-mauve-200">
            <strong>Modo demo</strong> · Datos ficticios
          </p>
        )}
        <div className="md:ml-auto w-full md:w-auto flex items-center justify-center gap-2">
          {demo && (
            <ConfirmActionButton
              variant="delete"
              label="Restablecer demo"
              confirmLabel="Restablecer datos"
              confirmVia="modal"
              confirmMessage="Se reemplazarán los cambios de esta sesión por los datos de ejemplo."
              className="min-h-10 border-transparent px-2 text-neutral-700 dark:text-mauve-200"
              onConfirm={() => {
                resetDemoData();
                window.location.reload();
              }}
            />
          )}
          <a
            className="flex min-h-10 items-center rounded-lg px-2 font-medium text-cyan-800 hover:underline focus-visible:outline-2 dark:text-cyan-300"
            href={getModeHref(!demo)}
          >
            {demo ? 'Salir de la demo' : 'Probar demo'}
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-4 md:w-[calc(100%_-_3rem)] md:pt-6">
        <MonthSelector
          className={activeSection === 'budgets' ? 'rounded-b-lg' : undefined}
        />

        {activeSection === 'movements' && <MovementsPage />}

        {activeSection === 'budgets' && <BudgetsPage />}

        {activeSection === 'credit-cards' && <CreditCardsPage />}
      </div>

      <BottomNav
        items={NAV_ITEMS}
        activeId={activeSection}
        onSelect={(id) => setActiveSection(id as AppSection)}
      />
    </div>
  );
}

export default App;
