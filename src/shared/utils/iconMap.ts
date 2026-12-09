import type { CategoryColorScheme } from '@/features/categories';
import {
  type Icon,
  WalletIcon,
  HandCoinsIcon,
  GiftIcon,
  ForkKnifeIcon,
  BusIcon,
  HouseIcon,
  HeartbeatIcon,
  GameControllerIcon,
  QuestionIcon,
  HamburgerIcon,
  UserIcon,
  CreditCardIcon,
  MoneyIcon,
  ShoppingBagIcon,
  CheersIcon,
  ScrollIcon,
  PiggyBankIcon,
  BankIcon,
  CoinsIcon,
  CashRegisterIcon,
  PawPrintIcon,
} from '@phosphor-icons/react';
import { cn } from './cn';

const iconMap: Record<string, Icon> = {
  Wallet: WalletIcon,
  HandCoins: HandCoinsIcon,
  Gift: GiftIcon,
  ForkKnife: ForkKnifeIcon,
  Bus: BusIcon,
  House: HouseIcon,
  Heartbeat: HeartbeatIcon,
  GameController: GameControllerIcon,
  Hamburger: HamburgerIcon,
  User: UserIcon,
  CreditCard: CreditCardIcon,
  Money: MoneyIcon,
  ShoppingBag: ShoppingBagIcon,
  Cheers: CheersIcon,
  Scroll: ScrollIcon,
  PiggyBank: PiggyBankIcon,
  Bank: BankIcon,
  Coins: CoinsIcon,
  CashRegister: CashRegisterIcon,
  PawPrint: PawPrintIcon,
};

export function getIcon(name: string): Icon {
  return iconMap[name] ?? QuestionIcon;
}

type CategoryColors = {
  idle: string;
  icon: string;
  border: string;
  active: string;
};

const categoryPalette: Record<CategoryColorScheme, CategoryColors> = {
  income: {
    idle: 'bg-emerald-700/15 dark:bg-emerald-400/20 dark:text-emerald-300',
    active: 'bg-emerald-700/35 text-emerald-950 dark:bg-emerald-400/80 dark:text-mauve-900',
    icon: 'text-emerald-800',
    border: 'enabled:hover:border-emerald-900 dark:border-emerald-400/20 dark:enabled:hover:border-emerald-400',
  },
  consumption: {
    idle: 'bg-amber-700/15 dark:bg-amber-400/20 dark:text-amber-300',
    active: 'bg-amber-700/35 text-amber-950 dark:bg-amber-400/80 dark:text-mauve-900',
    icon: 'text-amber-800',
    border: 'enabled:hover:border-amber-900 dark:border-amber-400/20 dark:enabled:hover:border-amber-400',
  },
  essential: {
    idle: 'bg-sky-700/15 dark:bg-sky-400/20 dark:text-sky-300',
    active: 'bg-sky-700/35 text-sky-950 dark:bg-sky-400/80 dark:text-mauve-900',
    icon: 'text-sky-800',
    border: 'enabled:hover:border-sky-900 dark:border-sky-400/20 dark:enabled:hover:border-sky-400',
  },
  financial: {
    idle: 'bg-violet-700/15 dark:bg-violet-400/20 dark:text-violet-300',
    active: 'bg-violet-700/35 text-violet-950 dark:bg-violet-400/80 dark:text-mauve-900',
    icon: 'text-violet-800',
    border: 'enabled:hover:border-violet-900 dark:border-violet-400/20 dark:enabled:hover:border-violet-400',
  },
  special: {
    idle: 'bg-pink-700/15 dark:bg-pink-400/20 dark:text-pink-300',
    active: 'bg-pink-700/35 text-pink-950 dark:bg-pink-400/80 dark:text-mauve-900',
    icon: 'text-pink-800',
    border: 'enabled:hover:border-pink-900 dark:border-pink-400/20 dark:enabled:hover:border-pink-400',
  },
  neutral: {
    idle: 'bg-mauve-700/15 dark:bg-mauve-400/20',
    active: 'bg-mauve-700/35 text-mauve-950 dark:bg-mauve-400/80',
    icon: 'text-mauve-800 dark:text-mauve-900',
    border: 'enabled:hover:border-mauve-900 dark:border-mauve-400/20 dark:enabled:hover:border-mauve-400',
  },
};

export function getCategoryColors(
  scheme?: CategoryColorScheme,
): CategoryColors {
  return categoryPalette[scheme ?? 'neutral'];
}

export function getSelectionChipClasses(
  scheme: CategoryColorScheme | undefined,
  isSelected: boolean,
): string {
  const colors = getCategoryColors(scheme);

  return cn(
    'flex flex-col items-center gap-1 rounded-xl border border-transparent px-3 py-2 text-xs font-medium transition-colors enabled:cursor-pointer',
    colors.border,
    colors.icon,
    isSelected ? colors.active : colors.idle,
  );
}
