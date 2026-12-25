import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { HealthGroup } from '@/hooks/use-health';
import { HealthCheckRow } from './health-check-row';

export function HealthGroupList({ groups }: { groups: HealthGroup[] }) {
  const { t } = useTranslation();

  return (
    <div className="divide-y rounded-lg border bg-card">
      {groups.map((group) => {
        const issues = group.checks.filter(
          (check) => check.status === 'error' || check.status === 'warning'
        ).length;

        return (
          <details key={group.id} className="group">
            <summary className="flex list-none items-center gap-3 px-4 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <ChevronRight
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
              />
              <h3 className="min-w-0 flex-1 truncate text-sm font-medium">{group.name}</h3>
              {issues > 0 && (
                <span className="text-xs font-medium text-warning">
                  {t('health.groupIssues', { count: issues })}
                </span>
              )}
              <span className="text-xs tabular-nums text-muted-foreground">
                {t('health.checkCount', { count: group.checks.length })}
              </span>
            </summary>
            <ul className="divide-y border-t">
              {group.checks.map((check) => (
                <HealthCheckRow key={check.id} check={check} />
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
