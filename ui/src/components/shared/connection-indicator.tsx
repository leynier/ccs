/**
 * Connection Indicator (Phase 04)
 *
 * Shows WebSocket connection status in the header with reconnection state.
 */

import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useWebSocketContext } from '@/hooks/use-websocket-context';
import { useTranslation } from 'react-i18next';

export function ConnectionIndicator() {
  const { status, isReconnecting } = useWebSocketContext();
  const { t } = useTranslation();

  const statusConfig = {
    connected: {
      icon: Wifi,
      color: 'text-muted-foreground',
      label: t('connectionIndicator.connected'),
      animate: false,
    },
    connecting: {
      icon: RefreshCw,
      color: 'text-warning',
      label: t('connectionIndicator.connecting'),
      animate: true,
    },
    disconnected: {
      icon: isReconnecting ? RefreshCw : WifiOff,
      color: isReconnecting ? 'text-warning' : 'text-destructive',
      label: isReconnecting
        ? t('connectionIndicator.reconnecting')
        : t('connectionIndicator.disconnected'),
      animate: isReconnecting,
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div
      role="status"
      title={config.label}
      className={`flex items-center gap-1.5 px-1 text-xs ${config.color}`}
    >
      {status === 'connected' ? (
        <span aria-hidden className="size-2 rounded-full bg-success" />
      ) : (
        <Icon aria-hidden className={`size-4 ${config.animate ? 'animate-spin' : ''}`} />
      )}
      {/* Healthy is the quiet state: only trouble earns a visible label. */}
      <span className={status === 'connected' ? 'sr-only' : 'max-sm:sr-only'}>{config.label}</span>
    </div>
  );
}
