/**
 * UI Primitives for Error Logs Monitor
 * TabButton and StatusBadge components
 */

import { cn } from '@/lib/utils';
import { getStatusColor } from '@/lib/error-log-parser';

/** Tab button component */
export function TabButton({
  active,
  onClick,
  children,
  icon: Icon,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-10 pointer-coarse:px-3',
        active
          ? 'bg-muted text-foreground'
          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
      )}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </button>
  );
}

/** Status badge component */
export function StatusBadge({ code }: { code: number }) {
  const colorClass = getStatusColor(code);
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center min-w-[36px] px-2 py-0.5 rounded text-xs font-bold',
        'bg-current/10 border border-current/20',
        colorClass
      )}
    >
      {code}
    </span>
  );
}
