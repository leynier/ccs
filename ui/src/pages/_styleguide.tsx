/**
 * /_styleguide — DEV-ONLY route showcasing the CCS design system.
 *
 * Renders every primitive in isolation plus composed Config + Monitor archetype demos.
 * Gated by import.meta.env.DEV in App.tsx — never exposed in production builds.
 *
 * All demo data is anonymized (Provider A/B/C, fake metrics) so screenshots are
 * safe to publish in PRs without enabling Privacy mode.
 */
import { useState } from 'react';
import { Activity, Bot, Cloud, Cpu, Plus, RefreshCcw, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader, EmptyState, ErrorState } from '@/components/page-shell';
import {
  ConfigLayout,
  ListPane,
  SectionRail,
  FormPane,
  FormSection,
  JsonPane,
  type ListPaneItem,
  type SectionRailItem,
} from '@/components/config-layout';
import {
  MonitorLayout,
  MonitorGrid,
  MonitorCard,
  KpiRow,
  KpiCard,
} from '@/components/monitor-layout';
import { Field } from '@/components/forms/field';

const DEMO_PROVIDERS: ListPaneItem[] = [
  { id: 'provider-a', label: 'Provider A', badge: '14', icon: <Zap className="size-3.5" /> },
  { id: 'provider-b', label: 'Provider B', badge: '3', icon: <Bot className="size-3.5" /> },
  { id: 'provider-c', label: 'Provider C', badge: '70', icon: <Cloud className="size-3.5" /> },
  { id: 'provider-d', label: 'Provider D', badge: '1', icon: <ShieldCheck className="size-3.5" /> },
];

const DEMO_SECTIONS: SectionRailItem[] = [
  { id: 'general', label: 'General' },
  { id: 'auth', label: 'Authentication' },
  { id: 'routing', label: 'Routing' },
  { id: 'models', label: 'Models' },
  { id: 'tools', label: 'Tools & MCP' },
  { id: 'advanced', label: 'Advanced' },
];

const DEMO_CONFIG = {
  env: {
    ANTHROPIC_BASE_URL: 'https://api.example.local/anthropic',
    ANTHROPIC_AUTH_TOKEN: '••••••••••••••••••••••••',
    API_TIMEOUT_MS: '3000000',
    ANTHROPIC_MODEL: 'demo-1.0',
    ANTHROPIC_DEFAULT_OPUS_MODEL: 'demo-1.0',
    ANTHROPIC_DEFAULT_SONNET_MODEL: 'demo-1',
    ANTHROPIC_DEFAULT_HAIKU_MODEL: 'demo-0.5-air',
    DISABLE_TELEMETRY: '1',
    ANTHROPIC_TEMPERATURE: '0.2',
    ANTHROPIC_MAX_TOKENS: '65536',
  },
  routing: {
    strategy: 'weighted-round-robin',
    failover: ['provider-b', 'provider-c'],
  },
  permissions: {
    defaultMode: 'bypassPermissions',
  },
};

export function StyleguidePage() {
  return (
    <div className="space-y-12 bg-muted/20 px-4 py-8 sm:px-8">
      <Intro />

      <PrimitiveSection
        title="2a. Config archetype — multi-entity (rail-anchored, no top chrome)"
        anchor="config-multi"
      >
        <DemoConfigMulti />
      </PrimitiveSection>

      <PrimitiveSection
        title="2b. Config archetype — single-entity (rail-anchored, no top chrome)"
        anchor="config-single"
      >
        <DemoConfigSingle />
      </PrimitiveSection>

      <PrimitiveSection title="3. Monitor archetype" anchor="monitor">
        <DemoMonitor />
      </PrimitiveSection>

      <PrimitiveSection title="4. EmptyState / ErrorState" anchor="states">
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            icon={Activity}
            title="No providers yet"
            description="Add your first provider to start routing requests."
            action={
              <Button size="sm">
                <Plus className="size-3.5" /> Add provider
              </Button>
            }
          />
          <ErrorState
            title="Failed to load configuration"
            description="The remote host returned 503. Retry in a moment."
            action={
              <Button size="sm" variant="outline">
                <RefreshCcw className="size-3.5" /> Retry
              </Button>
            }
          />
        </div>
      </PrimitiveSection>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Section helpers
// -----------------------------------------------------------------------------

function Intro() {
  return (
    <header className="mx-auto max-w-4xl space-y-4 text-center">
      <Badge variant="outline" className="font-mono">
        DEV ONLY · /_styleguide
      </Badge>
      <h1 className="text-3xl font-bold tracking-tight">CCS Dashboard Design System</h1>
      <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
        Primitives for configuration and monitoring pages. The topbar owns page identity, so none of
        them renders a page title. The rules live in <code>ui/docs/design-system.md</code> and their
        history in <code>ui/docs/design-decisions.md</code>.
      </p>
    </header>
  );
}

function PrimitiveSection({
  title,
  anchor,
  children,
}: {
  title: string;
  anchor: string;
  children: React.ReactNode;
}) {
  return (
    <section id={anchor} className="mx-auto max-w-7xl space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="overflow-hidden rounded-2xl border bg-background shadow-sm">{children}</div>
    </section>
  );
}

// -----------------------------------------------------------------------------
// Config (multi-entity) demo — rail-anchored, NO top chrome (§0b / §1b).
//
// Identity (brand + page CTA) lives inside ListPane.header. The two columns
// share one top edge flush against the global topbar; the body fills the
// viewport. Canonical reference: pages/cliproxy.tsx.
// -----------------------------------------------------------------------------

function DemoConfigMulti() {
  const [selectedId, setSelectedId] = useState<string>('provider-a');
  const [search, setSearch] = useState('');

  const filtered = DEMO_PROVIDERS.filter((p) =>
    String(p.label).toLowerCase().includes(search.toLowerCase())
  );

  const railHeader = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Zap className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">CLIProxy</h2>
        </div>
        <Badge variant="outline" className="text-[10px]">
          4 providers
        </Badge>
      </div>
      <Button size="sm" className="w-full gap-1.5">
        <Plus className="size-3.5" /> New provider
      </Button>
    </div>
  );

  return (
    <div className="flex h-[640px] flex-col">
      {/* NO PageHeader above ConfigLayout — see §4a anti-pattern. */}
      <ConfigLayout
        storageKey="styleguide.config-multi"
        left={
          <ListPane
            header={railHeader}
            items={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search providers…"
            footer={
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{filtered.length} shown</span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="size-3" /> 1 connected
                </span>
              </div>
            }
          />
        }
        form={
          <FormPane
            header={
              <div className="flex w-full items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Provider A</p>
                  <p className="text-xs text-muted-foreground">14 accounts · synced 2m ago</p>
                </div>
                <Badge variant="outline">connected</Badge>
              </div>
            }
            footer={
              <>
                <Button size="sm">Save</Button>
                <Button size="sm" variant="outline">
                  Test connection
                </Button>
              </>
            }
          >
            <FormSection id="general" title="General" description="Display and endpoint.">
              <Field label="Display name" defaultValue="Provider A" />
              <Field
                label="ANTHROPIC_BASE_URL"
                defaultValue="https://api.example.local/anthropic"
              />
              <Field label="ANTHROPIC_AUTH_TOKEN" defaultValue="••••••••••••••••••••••" />
              <Field label="API_TIMEOUT_MS" defaultValue="3000000" />
            </FormSection>
            <FormSection id="models" title="Models" description="Routing per role.">
              <Field label="ANTHROPIC_MODEL" defaultValue="demo-1.0" />
              <Field label="ANTHROPIC_DEFAULT_OPUS_MODEL" defaultValue="demo-1.0" />
              <Field label="ANTHROPIC_DEFAULT_SONNET_MODEL" defaultValue="demo-1" />
              <Field label="ANTHROPIC_DEFAULT_HAIKU_MODEL" defaultValue="demo-0.5-air" />
            </FormSection>
            <FormSection id="auth" title="Authentication & Routing">
              <Field label="Strategy" defaultValue="weighted-round-robin" />
              <Field label="Failover chain" defaultValue="provider-b → provider-c" />
            </FormSection>
            <FormSection id="advanced" title="Advanced">
              <Field label="ANTHROPIC_TEMPERATURE" defaultValue="0.2" />
              <Field label="ANTHROPIC_MAX_TOKENS" defaultValue="65536" />
              <Field label="DISABLE_TELEMETRY" defaultValue="1" />
            </FormSection>
          </FormPane>
        }
        json={<JsonPane title="Raw configuration" data={DEMO_CONFIG} />}
      />
    </div>
  );
}

// -----------------------------------------------------------------------------
// Config (single-entity) demo — rail-anchored, NO top chrome (§0b / §1b).
//
// Identity (brand + version + primary CTA) lives inside SectionRail.header.
// Both columns flush against the global topbar; the form scrolls inside its
// own pane while the rail stays sticky. No PageHeader above the layout.
// -----------------------------------------------------------------------------

function DemoConfigSingle() {
  const railHeader = (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Cursor</h2>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono">
          v0.42
        </Badge>
      </div>
      <Button size="sm" variant="outline" className="w-full gap-1.5">
        <Plus className="size-3.5" /> Open editor
      </Button>
    </div>
  );

  return (
    <div className="flex h-[680px] flex-col">
      {/* NO PageHeader above ConfigLayout — see §4a anti-pattern. */}
      <ConfigLayout
        storageKey="styleguide.config-single"
        left={<SectionRail header={railHeader} sections={DEMO_SECTIONS} />}
        form={
          <FormPane
            header={
              <div className="flex w-full items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Cursor IDE</p>
                  <p className="text-xs text-muted-foreground">
                    Last modified: 4/12/2026 · workspace synced
                  </p>
                </div>
                <Badge variant="outline">connected</Badge>
              </div>
            }
            footer={
              <>
                <Button size="sm">Save configuration</Button>
                <Button size="sm" variant="outline">
                  Open editor
                </Button>
              </>
            }
          >
            <FormSection id="general" title="General" description="Endpoint and identity.">
              <Field
                label="ANTHROPIC_BASE_URL"
                defaultValue="https://api.example.local/anthropic"
              />
              <Field label="Default profile" defaultValue="example-profile" />
              <Field label="API_TIMEOUT_MS" defaultValue="3000000" />
            </FormSection>
            <FormSection id="auth" title="Authentication">
              <Field label="Strategy" defaultValue="oauth" />
              <Field label="ANTHROPIC_AUTH_TOKEN" defaultValue="••••••••••••••••••••••" />
            </FormSection>
            <FormSection id="routing" title="Routing">
              <Field label="Strategy" defaultValue="weighted-round-robin" />
              <Field label="Failover chain" defaultValue="provider-b → provider-c" />
            </FormSection>
            <FormSection id="models" title="Models">
              <Field label="ANTHROPIC_MODEL" defaultValue="demo-1.0" />
              <Field label="ANTHROPIC_DEFAULT_OPUS_MODEL" defaultValue="demo-1.0" />
              <Field label="ANTHROPIC_DEFAULT_SONNET_MODEL" defaultValue="demo-1" />
              <Field label="ANTHROPIC_DEFAULT_HAIKU_MODEL" defaultValue="demo-0.5-air" />
            </FormSection>
            <FormSection id="tools" title="Tools & MCP">
              <Field label="MCP endpoint" defaultValue="(none)" />
            </FormSection>
            <FormSection id="advanced" title="Advanced">
              <Field label="ANTHROPIC_TEMPERATURE" defaultValue="0.2" />
              <Field label="ANTHROPIC_MAX_TOKENS" defaultValue="65536" />
              <Field label="DISABLE_TELEMETRY" defaultValue="1" />
            </FormSection>
          </FormPane>
        }
        json={
          <JsonPane
            title="Configuration"
            tabs={[
              { id: 'effective', label: 'Effective', data: DEMO_CONFIG },
              { id: 'override', label: 'Override', data: { strategy: 'failover-only' } },
            ]}
          />
        }
      />
    </div>
  );
}

// -----------------------------------------------------------------------------
// Monitor demo
// -----------------------------------------------------------------------------

function DemoMonitor() {
  return (
    <div className="flex h-[720px] flex-col">
      <PageHeader
        title="Home"
        status={<Badge variant="secondary">All systems nominal</Badge>}
        actions={
          <Button size="sm" variant="outline">
            <RefreshCcw className="size-3.5" /> Refresh
          </Button>
        }
      />
      <MonitorLayout
        kpis={
          <KpiRow>
            <KpiCard
              label="Active accounts"
              value="87"
              hint="▲ 3 vs yesterday"
              tone="positive"
              icon={<ShieldCheck className="size-4" />}
            />
            <KpiCard
              label="Requests / 24h"
              value="12,481"
              hint="▲ 6.4%"
              tone="positive"
              icon={<Activity className="size-4" />}
            />
            <KpiCard label="Errors" value="12" hint="3 quota, 9 transient" tone="warning" />
            <KpiCard
              label="Uptime"
              value="99.98%"
              hint="30-day"
              icon={<Cpu className="size-4" />}
            />
          </KpiRow>
        }
      >
        <MonitorGrid>
          <MonitorCard
            span={8}
            title="Live account monitor"
            meta="realtime"
            description="Anonymized — Account 1, 2, …"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[42, 58, 31, 81, 12, 96, 24, 19].map((pct, i) => (
                <div key={i} className="rounded-md border bg-muted/30 p-2">
                  <p className="text-xs font-medium">Account {i + 1}</p>
                  <p className="text-[10px] text-muted-foreground">tier · {pct}%</p>
                  <div className="mt-1.5 h-1 overflow-hidden rounded bg-muted">
                    <div
                      className={
                        pct > 80
                          ? 'h-full bg-destructive'
                          : pct > 60
                            ? 'h-full bg-amber-500'
                            : 'h-full bg-emerald-500'
                      }
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </MonitorCard>

          <MonitorCard span={4} title="Top providers" meta="24h">
            <ul className="space-y-1.5 text-sm">
              {[
                { name: 'Provider A', share: '62%' },
                { name: 'Provider C', share: '24%' },
                { name: 'Provider B', share: '9%' },
                { name: 'Provider D', share: '5%' },
              ].map((row) => (
                <li
                  key={row.name}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted/50"
                >
                  <span>{row.name}</span>
                  <span className="text-xs text-muted-foreground">{row.share}</span>
                </li>
              ))}
            </ul>
          </MonitorCard>

          <MonitorCard span={6} title="Requests" meta="last 24h">
            <div className="flex h-32 items-end gap-1">
              {[14, 22, 30, 38, 28, 35, 42, 55, 48, 60, 70, 64, 78, 82, 90, 88, 95].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-accent/70"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </MonitorCard>

          <MonitorCard span={6} variant="terminal" title="$ ccs health --watch" meta="live">
            <pre className="text-xs leading-relaxed">
              {`[OK] cliproxy        :8317  uptime 14d 02h
[OK] dashboard       :3000  uptime 14d 02h
[OK] qdrant          :6333  uptime 21d 11h
[OK] postgres        :5432  uptime 47d 03h
[!]  ollama-gpu      gpu 78%  vram 9.4/12GB
[OK] runner          self-hosted online`}
            </pre>
          </MonitorCard>
        </MonitorGrid>
      </MonitorLayout>
    </div>
  );
}

// -----------------------------------------------------------------------------
// tiny field helper (extracted to shared component)
// -----------------------------------------------------------------------------
