/**
 * Failed CLIProxy requests: a list beside the parsed log. Fills its parent, and
 * becomes list then detail on narrow screens.
 */

import { useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MasterDetail } from '@/components/layout/master-detail';
import { Skeleton } from '@/components/ui/skeleton';
import { useCliproxyErrorLogs, useCliproxyStatus } from '@/hooks/use-cliproxy-stats';
import { ErrorLogItem } from './error-log-item';
import { LogContentPanel } from './log-content-panel';

const VISIBLE_LOGS = 50;

function EmptyMessage({ title, description }: { title?: string; description: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
      <FileCheck2 aria-hidden className="mb-2 size-8 text-muted-foreground" />
      {title && <p className="text-sm font-medium">{title}</p>}
      <p className="max-w-[45ch] text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function ErrorLogsMonitor({
  initialLogName = null,
}: {
  /** Preselect a log, for example from a deep link. */
  initialLogName?: string | null;
}) {
  const { t } = useTranslation();
  const { data: status, isLoading: isStatusLoading } = useCliproxyStatus();
  const { data: logs, isLoading, error } = useCliproxyErrorLogs(status?.running ?? false);
  const [selectedLog, setSelectedLog] = useState<string | null>(initialLogName);

  if (isStatusLoading || isLoading) {
    return (
      <div className="space-y-3 p-4" aria-busy="true">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-12 w-full" />
        ))}
      </div>
    );
  }
  if (!status?.running) return <EmptyMessage description={t('errorLogs.proxyStopped')} />;
  if (error && !logs?.length) return <EmptyMessage description={error.message} />;
  if (!logs?.length) {
    return (
      <EmptyMessage
        title={t('errorLogs.emptyTitle')}
        description={t('errorLogs.emptyDescription')}
      />
    );
  }

  // Wide screens always show a log; narrow ones wait for the user to pick one.
  const shownLog = selectedLog ?? logs[0].name;

  return (
    <MasterDetail
      detailOpen={selectedLog !== null}
      onBack={() => setSelectedLog(null)}
      backLabel={t('errorLogs.backToList')}
      listClassName="lg:w-80"
      list={
        <>
          <div className="flex h-10 shrink-0 items-center border-b px-4 text-xs text-muted-foreground">
            {t('errorLogs.failedRequests', { count: logs.length })}
          </div>
          <div className="scrollbar-thin min-h-0 flex-1 divide-y overflow-y-auto">
            {logs.slice(0, VISIBLE_LOGS).map((log) => (
              <ErrorLogItem
                key={log.name}
                name={log.name}
                size={log.size}
                modified={log.modified}
                isSelected={shownLog === log.name}
                onClick={() => setSelectedLog(log.name)}
                statusCode={log.statusCode}
                model={log.model}
              />
            ))}
            {logs.length > VISIBLE_LOGS && (
              <p className="p-3 text-center text-xs text-muted-foreground">
                {t('errorLogs.showingCount', { total: logs.length })}
              </p>
            )}
          </div>
        </>
      }
    >
      <LogContentPanel
        name={shownLog}
        absolutePath={logs.find((log) => log.name === shownLog)?.absolutePath}
      />
    </MasterDetail>
  );
}

// Re-export components
export { ErrorLogItem } from './error-log-item';
export { LogContentPanel } from './log-content-panel';
export { TabButton, StatusBadge } from './ui-primitives';
export { OverviewTab, HeadersTab, BodyTab, RawTab } from './tab-components';
export type { TabType, ErrorLogItemProps, LogContentPanelProps } from './types';
