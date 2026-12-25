import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MasterDetailProps {
  list: ReactNode;
  children: ReactNode;
  /** Below `lg` only one pane fits: true shows the detail, false the list. */
  detailOpen: boolean;
  onBack: () => void;
  /** For rails without selectable rows: adds a button that opens the detail on narrow screens. */
  onOpen?: () => void;
  /** Names the list the back button returns to. */
  backLabel?: string;
  listClassName?: string;
}

/**
 * List rail plus detail pane. Side by side from `lg`; below it the panes become
 * two steps with a back button instead of being squeezed next to each other.
 */
export function MasterDetail({
  list,
  children,
  detailOpen,
  onBack,
  onOpen,
  backLabel,
  listClassName,
}: MasterDetailProps) {
  const { t } = useTranslation();

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <aside
        className={cn(
          'flex min-h-0 w-full shrink-0 flex-col bg-card lg:w-72 lg:border-r',
          detailOpen && 'max-lg:hidden',
          listClassName
        )}
      >
        {list}
        {onOpen && (
          <div className="shrink-0 border-t p-3 lg:hidden">
            <Button className="w-full" onClick={onOpen}>
              {t('masterDetail.openConfig')}
            </Button>
          </div>
        )}
      </aside>
      <div
        className={cn(
          'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
          !detailOpen && 'max-lg:hidden'
        )}
      >
        <div className="shrink-0 border-b bg-card px-2 py-1 lg:hidden">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft />
            {backLabel ?? t('masterDetail.back')}
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
