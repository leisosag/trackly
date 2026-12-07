import type { Icon } from '@phosphor-icons/react';
import { cn } from '../utils';

export interface NavItem {
  id: string;
  label: string;
  icon: Icon;
}

interface BottomNavProps {
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function BottomNav({ items, activeId, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="Secciones de Trackly"
      className="fixed inset-x-0 bottom-0 z-5 border-t border-neutral-200 bg-white px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:py-4 dark:border-mauve-700 dark:bg-mauve-800"
    >
      <div className="mx-auto grid grid-cols-3 place-items-center md:max-w-lg">
        {items.map((item) => {
          const ItemIcon = item.icon;
          const isActive = item.id === activeId;

          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
              className={cn(
                'flex min-h-12 w-full max-w-36 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 text-xs font-medium focus-visible:outline-2',
                isActive
                  ? 'text-neutral-900 dark:text-cyan-300'
                  : 'text-neutral-600 dark:text-mauve-400',
              )}
            >
              <ItemIcon aria-hidden="true" size={24} weight={isActive ? 'fill' : 'regular'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
