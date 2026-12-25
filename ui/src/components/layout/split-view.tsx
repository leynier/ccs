import { useState } from 'react';
import type { ReactNode } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMediaQuery } from '@/hooks/use-media-query';

interface SplitViewProps {
  primary: ReactNode;
  secondary: ReactNode;
  primaryLabel?: string;
  secondaryLabel?: string;
  /** When this matches, the panes become two views behind a switch. */
  narrowQuery?: string;
  /** Lets the user drag the divider; the ratio is remembered under this id. */
  resizeId?: string;
}

const PANE_CLASS = 'flex min-h-0 min-w-0 flex-col overflow-hidden';

/**
 * Form beside its source file. Two editors never share a phone screen: there,
 * each one gets the full height instead of a short scroll area inside another.
 */
export function SplitView({
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  narrowQuery = '(max-width: 1023px)',
  resizeId,
}: SplitViewProps) {
  const { t } = useTranslation();
  const isNarrow = useMediaQuery(narrowQuery);
  const [view, setView] = useState('primary');

  if (isNarrow) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b bg-card px-3 py-2">
          <Tabs value={view} onValueChange={setView}>
            <TabsList aria-label={t('splitView.label')} className="grid w-full grid-cols-2">
              <TabsTrigger value="primary">{primaryLabel ?? t('splitView.settings')}</TabsTrigger>
              <TabsTrigger value="secondary">{secondaryLabel ?? t('splitView.file')}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className={`${PANE_CLASS} flex-1`}>{view === 'primary' ? primary : secondary}</div>
      </div>
    );
  }

  if (resizeId) {
    return (
      <PanelGroup direction="horizontal" autoSaveId={resizeId} className="min-h-0 flex-1">
        <Panel defaultSize={45} minSize={35}>
          <div className={`${PANE_CLASS} h-full`}>{primary}</div>
        </Panel>
        <PanelResizeHandle className="w-px bg-border outline-none transition-colors hover:bg-accent focus-visible:bg-accent data-[resize-handle-active]:bg-accent" />
        <Panel defaultSize={55} minSize={35}>
          <div className={`${PANE_CLASS} h-full`}>{secondary}</div>
        </Panel>
      </PanelGroup>
    );
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 divide-x overflow-hidden">
      <div className={PANE_CLASS}>{primary}</div>
      <div className={PANE_CLASS}>{secondary}</div>
    </div>
  );
}
