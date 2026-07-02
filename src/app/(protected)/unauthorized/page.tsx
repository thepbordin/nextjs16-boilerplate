import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { PageHeader, PageLayout } from '@/components/shared/page-header';

const UnauthorizedPage = async () => {
  const t = await getTranslations('errors');

  return (
    <PageLayout centered>
      <PageHeader title={t('403')} subtitle={t('unauthorizedDescription')} />
      <Link
        href="/dashboard"
        className="inline-flex h-10 w-full max-w-sm items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t('goToDashboard')}
      </Link>
    </PageLayout>
  );
};

export default UnauthorizedPage;
