/**
 * Privacy Toggle Button
 * Toggles demo mode to blur personal information (emails, account IDs)
 */

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { usePrivacy } from '@/contexts/privacy-context';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export function PrivacyToggle() {
  const { privacyMode, togglePrivacyMode } = usePrivacy();
  const { t } = useTranslation();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={togglePrivacyMode}
          aria-pressed={privacyMode}
          aria-label={t('commandPalette.hidePersonal')}
          className={cn(
            privacyMode && 'bg-warning/15 text-warning hover:bg-warning/20 hover:text-warning'
          )}
        >
          {privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{privacyMode ? t('privacyToggle.modeOn') : t('privacyToggle.modeOff')}</p>
      </TooltipContent>
    </Tooltip>
  );
}
