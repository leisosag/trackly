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
    <div className="min-h-screen bg-canvas dark:bg-mauve-950">
      <Toaster
        position="top-center"
        theme="system"
        className="trackly-toaster"
        toastOptions={{ duration: 1000 }}
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-panel p-4 text-sm dark:border-mauve-700 dark:bg-mauve-900">
        {demo && (
          <p className="py-2 text-secondary dark:text-mauve-200 text-center w-full md:w-auto">
            <strong>Modo demo</strong> · Datos ficticios
          </p>
        )}
        <div className="md:ml-auto w-full md:w-auto flex flex-wrap items-center justify-center gap-2">
          {demo && (
            <ConfirmActionButton
              variant="delete"
              label="Restablecer demo"
              confirmLabel="Restablecer datos"
              confirmVia="modal"
              confirmMessage="Se reemplazarán los cambios de esta sesión por los datos de ejemplo."
              className="min-h-10 whitespace-nowrap px-2 transition-colors sm:px-3"
              onConfirm={() => {
                resetDemoData();
                window.location.reload();
              }}
            />
          )}
          <a
            className="flex min-h-10 items-center justify-center whitespace-nowrap rounded-xl border border-current px-2 py-1.5 text-sm font-medium text-accent-strong transition-colors hover:bg-accent-soft sm:px-3 dark:text-cyan-300 dark:hover:bg-cyan-300/10"
            href={getModeHref(!demo)}
          >
            {demo ? 'Salir de la demo' : 'Probar demo'}
          </a>
        </div>
      </div>

      <div className="content-frame pt-4 md:pt-6">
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
