import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { type NoticeProgressState } from '@/lib/updates-notice-state';
import { useTranslation } from 'react-i18next';

export function NoticeProgressBadge({
  state,
  className,
}: {
  state: NoticeProgressState;
  className?: string;
}) {
  const { t } = useTranslation();
  const meta = {
    new: {
      label: t('updates.progressNeedsAction'),
      className: 'border-warning/35 bg-warning/10 text-warning',
      showDot: true,
    },
    seen: {
      label: t('updates.progressInReview'),
      className: 'border-border bg-muted text-muted-foreground',
    },
    done: {
      label: t('updates.progressDone'),
      className: 'border-success/35 bg-success/10 text-success',
    },
    dismissed: {
      label: t('updates.progressDismissed'),
      className:
        'border-muted-foreground/20 bg-muted text-muted-foreground dark:border-muted-foreground/30',
    },
  }[state] as { label: string; className: string; showDot?: boolean };

  return (
    <Badge
      variant="outline"
      className={cn('gap-1.5 border text-[11px] font-medium', meta.className, className)}
    >
      {meta.showDot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {meta.label}
    </Badge>
  );
}
