import type { Category } from '@/features/categories';
import { cn, getCategoryColors, getIcon } from '../utils';

type Props = {
  category: Category;
  iconSize?: number;
  className?: string;
};

export function CategoryIcon({
  category,
  iconSize = 18,
  className,
}: Props) {
  const Icon = getIcon(category.icon);

  const colors = getCategoryColors(category.colorScheme);

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full p-2.5',
        colors.idle,
        colors.icon,
        className,
      )}
    >
      <Icon size={iconSize} weight="regular" />
    </div>
  );
}
