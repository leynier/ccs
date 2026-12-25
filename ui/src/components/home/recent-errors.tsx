import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ErrorLogItem } from '@/components/monitoring/error-logs';
import { useCliproxyErrorLogs, useCliproxyStatus } from '@/hooks/use-cliproxy-stats';

const MAX_ITEMS = 4;

/** Headline list only; the full inspector lives on the Logs page. */
export function RecentErrors({ onOpen }: { onOpen: (logName: string) => void }) {
  const { t } = useTranslation();
  const { data: status } = useCliproxyStatus();
  const { data: logs } = useCliproxyErrorLogs(status?.running ?? false);

  if (!status?.running || !logs?.length) return null;

  return (
    <section aria-labelledby="recent-errors-title" className="rounded-lg border bg-card">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <h2 id="recent-errors-title" className="text-base font-semibold">
          {t('recentErrors.title')}
        </h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/logs?tab=errors">
            {t('recentErrors.viewAll')}
            <ArrowRight />
          </Link>
        </Button>
      </header>
      <div className="divide-y">
        {logs.slice(0, MAX_ITEMS).map((log) => (
          <ErrorLogItem
            key={log.name}
            name={log.name}
            size={log.size}
            modified={log.modified}
            isSelected={false}
            onClick={() => onOpen(log.name)}
            statusCode={log.statusCode}
            model={log.model}
          />
        ))}
      </div>
    </section>
  );
}
