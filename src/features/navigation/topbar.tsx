'use client';

import { Avatar, Breadcrumbs, Button } from '@heroui/react';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/features/auth/hooks/auth-provider';
import LanguageSwitcher from '@/features/i18n/components/language-switcher';
import { ThemeToggle } from '@/features/theme/components/theme-toggle';
import { useSidebarCollapsed } from './sidebar';

export function Topbar() {
  const t = useTranslations();
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useSidebarCollapsed();

  // Extract initials from email
  const initials = user?.email?.split('@')[0]?.slice(0, 2).toUpperCase() || 'U';

  const segments = pathname.split('/').filter(Boolean);

  const segmentLabels: Record<string, string> = {
    dashboard: t('navigation.dashboard'),
    profile: t('navigation.profile'),
  };

  const getSegmentLabel = (segment: string) =>
    segmentLabels[segment] ??
    segment.charAt(0).toUpperCase() + segment.slice(1);

  return (
    <header className="topbar-glass sticky top-0 z-30 hidden h-[var(--app-header-height)] w-full shrink-0 items-center justify-between border-b border-border/40 px-4 md:flex md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          isIconOnly
          className="hidden h-8 w-8 cursor-pointer text-muted-foreground hover:bg-accent/40 hover:text-foreground md:flex"
          onPress={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>

        <div className="min-w-0 flex-1">
          <Breadcrumbs className="min-w-0">
            {segments.length === 0 ? (
              <Breadcrumbs.Item>{t('navigation.dashboard')}</Breadcrumbs.Item>
            ) : (
              segments.map((segment, index) => {
                const isLast = index === segments.length - 1;
                const path = `/${segments.slice(0, index + 1).join('/')}`;
                const label = getSegmentLabel(segment);

                return (
                  <Breadcrumbs.Item key={path}>
                    {isLast ? label : <Link href={path}>{label}</Link>}
                  </Breadcrumbs.Item>
                );
              })
            )}
          </Breadcrumbs>
        </div>
      </div>

      {/* Right Hand Actions */}
      <div className="flex items-center gap-3">
        {/* Theme and Translation Selectors */}
        <div className="flex items-center gap-1 border-r border-border/40 pr-3">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>

        {/* User Account Menu */}
        {user && (
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-border/40 bg-background/40 p-1 backdrop-blur-xl">
            <Avatar className="h-8 w-8 shrink-0">
              <Avatar.Fallback>{initials}</Avatar.Fallback>
            </Avatar>
            <span className="hidden max-w-[120px] truncate pr-2 text-xs font-medium text-foreground lg:inline-block">
              {user.email}
            </span>
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              isIconOnly
              onPress={() => void signOut()}
              aria-label={t('navigation.logout')}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
