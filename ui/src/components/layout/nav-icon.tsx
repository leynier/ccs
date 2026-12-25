import type { NavItem } from '@/lib/navigation';
import { cn } from '@/lib/utils';

export function NavIcon({
  item,
  className,
}: {
  item: Pick<NavItem, 'icon' | 'iconSrc'>;
  className?: string;
}) {
  if (item.iconSrc) {
    return (
      <img
        src={item.iconSrc}
        alt=""
        className={cn('size-4 shrink-0 object-contain opacity-80 dark:invert', className)}
      />
    );
  }
  if (!item.icon) return null;
  const Icon = item.icon;
  return <Icon aria-hidden className={cn('size-4 shrink-0', className)} />;
}
