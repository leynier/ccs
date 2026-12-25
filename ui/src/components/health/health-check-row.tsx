import { CircleAlert, CircleCheck, Info, TriangleAlert, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { useFixHealth, type HealthCheck } from '@/hooks/use-health';
import { cn } from '@/lib/utils';

const STATUS: Record<HealthCheck['status'], { icon: LucideIcon; tone: string; labelKey: string }> =
  {
    ok: { icon: CircleCheck, tone: 'text-success', labelKey: 'health.passed' },
    warning: { icon: TriangleAlert, tone: 'text-warning', labelKey: 'health.warnings' },
    error: { icon: CircleAlert, tone: 'text-destructive', labelKey: 'health.errors' },
    info: { icon: Info, tone: 'text-muted-foreground', labelKey: 'health.info' },
  };

/** One check with its message, evidence and fix all visible: nothing to expand to learn what to do. */
export function HealthCheckRow({ check }: { check: HealthCheck }) {
  const { t } = useTranslation();
  const fixMutation = useFixHealth();
  const { icon: Icon, tone, labelKey } = STATUS[check.status];
  const fixCommand = check.fix?.replace(/^run:\s*/i, '');
  const needsAction = check.status === 'error' || check.status === 'warning';

  return (
    <li className="flex items-start gap-3 px-4 py-2.5">
      <Icon role="img" aria-label={t(labelKey)} className={cn('mt-0.5 size-4 shrink-0', tone)} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <p className="text-sm font-medium">{check.name}</p>
          <p className="min-w-0 break-words text-sm text-muted-foreground">{check.message}</p>
        </div>
        {check.details && (
          <pre className="overflow-x-auto whitespace-pre-wrap break-all text-xs text-muted-foreground">
            {check.details}
          </pre>
        )}
        {needsAction && fixCommand && (
          <div className="flex max-w-full items-center gap-1 rounded-md bg-muted py-0.5 pl-2.5 pr-0.5 sm:w-fit">
            <code className="min-w-0 flex-1 break-all text-xs">{fixCommand}</code>
            <CopyButton
              value={fixCommand}
              variant="ghost"
              className="size-7"
              label={t('health.copy')}
            />
          </div>
        )}
      </div>
      {needsAction && check.fixable && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => fixMutation.mutate(check.id)}
          disabled={fixMutation.isPending}
        >
          <Wrench className={cn(fixMutation.isPending && 'animate-pulse')} />
          {t('health.applyFix')}
        </Button>
      )}
    </li>
  );
}
