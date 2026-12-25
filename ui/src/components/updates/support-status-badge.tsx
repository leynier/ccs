import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { SupportStatus } from '@/lib/support-updates-catalog';
import { useTranslation } from 'react-i18next';

const STATUS_STYLES: Record<SupportStatus, string> = {
  new: 'border-border bg-muted text-muted-foreground',
  stable: 'border-success/35 bg-success/10 text-success',
  planned: 'border-warning/35 bg-warning/10 text-warning',
};

export function SupportStatusBadge({
  status,
  className,
}: {
  status: SupportStatus;
  className?: string;
}) {
  const { t } = useTranslation();
  const labels: Record<SupportStatus, string> = {
    new: t('updates.statusNew'),
    stable: t('updates.statusStable'),
    planned: t('updates.statusPlanned'),
  };

  return (
    <Badge variant="outline" className={cn('font-medium', STATUS_STYLES[status], className)}>
      {labels[status]}
    </Badge>
  );
}
