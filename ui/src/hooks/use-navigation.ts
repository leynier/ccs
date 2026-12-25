import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useCliproxyUpdateCheck } from '@/hooks/use-cliproxy';
import { buildNavGroups, buildUtilityNavItems } from '@/lib/navigation';

export function useNavigation() {
  const { t } = useTranslation();
  const { data: updateCheck } = useCliproxyUpdateCheck();
  const cliproxyLabel = updateCheck?.backendLabel ?? 'CLIProxy';

  return useMemo(
    () => ({
      groups: buildNavGroups(t, cliproxyLabel),
      utilityItems: buildUtilityNavItems(t),
    }),
    [t, cliproxyLabel]
  );
}
