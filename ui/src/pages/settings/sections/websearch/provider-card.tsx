import type { KeyboardEvent, ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

export interface ProviderFieldConfig {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  type?: 'text' | 'number';
  helpText?: string;
  saved?: boolean;
  onBlur: () => void;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export interface ProviderCardProps {
  title: string;
  description: string;
  detail: string;
  badge: string;
  badgeTone: 'green' | 'blue' | 'amber' | 'cyan' | 'slate';
  statusLabel: string;
  statusTone: 'ready' | 'setup' | 'idle';
  enabled: boolean;
  saving: boolean;
  onToggle: () => void;
  fields?: ProviderFieldConfig[];
  docsUrl?: string;
  installCommand?: string;
  footerNote?: string;
  children?: ReactNode;
}

const PROVIDER_TONE_STYLES = {
  green: {
    badge: 'border-success/25 bg-success/10 text-success',
    surface: 'bg-success/5 border-success/30',
  },
  blue: {
    badge: 'border-border bg-muted text-muted-foreground',
    surface: 'border-border',
  },
  amber: {
    badge: 'border-warning/25 bg-warning/10 text-warning',
    surface: 'bg-warning/5 border-warning/30',
  },
  cyan: {
    badge: 'border-border bg-muted text-muted-foreground',
    surface: 'border-border',
  },
  slate: {
    badge: 'border-border bg-muted text-muted-foreground',
    surface: 'border-border',
  },
} as const;

function getStatusToneStyles(tone: ProviderCardProps['statusTone']) {
  switch (tone) {
    case 'ready':
      return {
        chip: 'border-success/25 bg-success/10 text-success',
        dot: 'bg-success',
      };
    case 'setup':
      return {
        chip: 'border-warning/25 bg-warning/10 text-warning',
        dot: 'bg-warning',
      };
    case 'idle':
      return {
        chip: 'border-border/80 bg-muted/60 text-muted-foreground',
        dot: 'bg-muted-foreground/70',
      };
  }
}

export function ProviderCard({
  title,
  description,
  detail,
  badge,
  badgeTone,
  statusLabel,
  statusTone,
  enabled,
  saving,
  onToggle,
  fields = [],
  docsUrl,
  installCommand,
  footerNote,
  children,
}: ProviderCardProps) {
  const { t } = useTranslation();
  const tone = PROVIDER_TONE_STYLES[badgeTone];
  const status = getStatusToneStyles(statusTone);

  return (
    <div className={cn('rounded-lg border bg-card p-4', enabled && tone.surface)}>
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-sm font-semibold tracking-tight">{title}</p>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                tone.badge
              )}
            >
              {badge}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium',
                status.chip
              )}
            >
              <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
              {statusLabel}
            </span>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm leading-6 text-foreground/90">{description}</p>
            {detail && <p className="text-xs leading-5 text-muted-foreground">{detail}</p>}
          </div>
        </div>
        <Switch
          aria-label={t('settings.enableItem', { name: title })}
          checked={enabled}
          onCheckedChange={onToggle}
          disabled={saving}
        />
      </div>

      {enabled && fields.length > 0 && (
        <div className="relative mt-4 rounded-lg border border-border/65 bg-background/70 p-3 ">
          <div className="grid gap-3 md:grid-cols-2">
            {fields.map((field) => (
              <div key={field.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor={field.id}
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    {field.label}
                  </Label>
                  {field.saved && (
                    <span className="text-[11px] font-medium text-success">
                      {t('settings.saved')}
                    </span>
                  )}
                </div>
                <Input
                  id={field.id}
                  value={field.value}
                  type={field.type ?? 'text'}
                  placeholder={field.placeholder}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.value)}
                  onKeyDown={field.onKeyDown}
                  className="h-8 border-border/70 bg-background/80 text-sm"
                  disabled={saving}
                />
                {field.helpText && (
                  <p className="text-[11px] text-muted-foreground">{field.helpText}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {enabled && children && (
        <div className="relative mt-4 rounded-lg border border-border/65 bg-background/70 p-3 ">
          {children}
        </div>
      )}

      {(footerNote || installCommand || docsUrl) && (
        <div className="relative mt-4 space-y-2 rounded-lg border border-border/65 bg-muted/30 p-3">
          {footerNote && <p className="text-xs text-muted-foreground">{footerNote}</p>}
          {installCommand && (
            <code className="block rounded-lg border border-border/60 bg-background/85 px-2.5 py-2 text-[11px] text-muted-foreground">
              {installCommand}
            </code>
          )}
          {docsUrl && (
            <a
              href={docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <ExternalLink className="h-3 w-3" />
              {t('settingsWebsearch.viewDocs')}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
