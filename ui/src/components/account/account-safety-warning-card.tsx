import { AlertTriangle, ExternalLink, Settings2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { RISK_ACK_PHRASE } from '@/components/account/antigravity-responsibility-constants';

interface AccountSafetyWarningCardProps {
  className?: string;
  compact?: boolean;
  showAcknowledgement?: boolean;
  acknowledgementPhrase?: string;
  acknowledgementText?: string;
  onAcknowledgementTextChange?: (value: string) => void;
  disabled?: boolean;
  showProxySettingsLink?: boolean;
}

export function AccountSafetyWarningCard({
  className,
  compact = false,
  showAcknowledgement = false,
  acknowledgementPhrase = RISK_ACK_PHRASE,
  acknowledgementText = '',
  onAcknowledgementTextChange,
  disabled = false,
  showProxySettingsLink = false,
}: AccountSafetyWarningCardProps) {
  const { t } = useTranslation();
  const title = t('accountSafetyWarning.title');
  const subtitle = t('accountSafetyWarning.subtitle');
  const firstLine = t('accountSafetyWarning.firstLine');
  const secondLine = t('accountSafetyWarning.secondLine');
  const issueUrl = 'https://github.com/kaitranntt/ccs/issues/509';
  const issueLabel = t('accountSafetyWarning.issueLabel');
  const proxySettingsLabel = t('accountSafetyWarning.proxySettingsLabel');

  if (compact) {
    return (
      <section role="alert" className={cn('border-b border-warning/70 bg-warning/45', className)}>
        <div className="flex flex-col gap-3 px-6 py-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-warning/12 text-warning">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold leading-5">{title}</p>
                <p className="text-[11px] text-muted-foreground">{subtitle}</p>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">{firstLine}</p>
              <p className="text-xs font-medium leading-5 text-warning">{secondLine}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <a
              href={issueUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-warning/25 bg-background/90 px-2 py-1 text-[11px] font-medium text-warning transition-colors hover:bg-warning/10"
            >
              {issueLabel}
              <ExternalLink className="h-3 w-3" />
            </a>
            {showProxySettingsLink ? (
              <a
                href="/settings?tab=proxy"
                className="inline-flex items-center gap-1 rounded-md border border-warning/25 bg-background/90 px-2 py-1 text-[11px] font-medium text-warning transition-colors hover:bg-warning/10"
              >
                <Settings2 className="h-3 w-3" />
                {proxySettingsLabel}
              </a>
            ) : null}
            <Badge variant="outline" className="border-warning/40 text-[11px] text-warning">
              High Risk
            </Badge>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      role="alert"
      className={cn(
        'bg-warning/5 relative overflow-hidden rounded-lg border border-warning/30 shadow-sm',
        className
      )}
    >
      <div className="bg-warning/5 absolute inset-x-0 top-0 h-0.5" />

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md bg-warning/15 text-warning">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-5">{title}</p>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
          </div>
          <Badge variant="outline" className="border-warning/40 text-warning">
            {/* TODO i18n: missing key for "High Risk" badge */}
            High Risk
          </Badge>
        </div>

        <div className="space-y-2 text-sm leading-relaxed">
          <p>{firstLine}</p>
          <p className="font-medium text-warning">{secondLine}</p>
          <p className="text-xs text-muted-foreground">
            {/* TODO i18n: missing key for disclaimer text */}
            CCS is provided as-is and does not take responsibility for suspension, bans, or access
            loss from upstream providers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={issueUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning transition-colors hover:bg-warning/15"
          >
            {issueLabel}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {showProxySettingsLink && (
            <a
              href="/settings?tab=proxy"
              className="inline-flex items-center gap-1.5 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning transition-colors hover:bg-warning/15"
            >
              <Settings2 className="h-3.5 w-3.5" />
              {proxySettingsLabel}
            </a>
          )}
          <span className="rounded-md border border-border/70 bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
            {/* TODO i18n: missing key for "Applies to CLI and dashboard auth" */}
            Applies to CLI and dashboard auth
          </span>
        </div>

        {showAcknowledgement && onAcknowledgementTextChange && (
          <div className="rounded-lg border border-warning/25 bg-warning/5 p-2.5">
            <Label htmlFor="account-risk-ack-text" className="text-xs leading-5">
              {/* TODO i18n: missing key */}
              Type exact phrase to continue:{' '}
              <code className="rounded bg-muted px-1 py-0.5 font-mono">
                {acknowledgementPhrase}
              </code>
            </Label>
            <Input
              id="account-risk-ack-text"
              value={acknowledgementText}
              onChange={(e) => onAcknowledgementTextChange(e.target.value)}
              placeholder={acknowledgementPhrase}
              disabled={disabled}
              className="mt-2 font-mono text-xs"
            />
          </div>
        )}
      </div>
    </section>
  );
}
