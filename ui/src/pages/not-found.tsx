import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 px-6 sm:items-center sm:text-center">
      <h2 className="text-xl font-semibold">{t('notFound.title')}</h2>
      <p className="max-w-[60ch] break-all text-sm text-muted-foreground">
        {t('notFound.description', { path: pathname })}
      </p>
      <Button asChild>
        <Link to="/">{t('notFound.backHome')}</Link>
      </Button>
    </div>
  );
}
