'use client';

import { Avatar, Button } from '@heroui/react';
import {
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  UserCircle,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  type ReactNode,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { AppBrand } from '@/components/shared/app-brand';
import { useAuth } from '@/features/auth/hooks/auth-provider';
import LanguageSwitcher from '@/features/i18n/components/language-switcher';
import { ThemeToggle } from '@/features/theme/components/theme-toggle';
import { cn } from '@/libs/utils';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

interface SidebarContentProps {
  pathname: string;
  isRtl: boolean;
  items: NavItem[];
  labels: {
    theme: string;
    language: string;
    logout: string;
  };
  onLogoutRequest: () => void;
  onItemClick?: () => void;
  isCollapsed?: boolean;
  showFooter?: boolean;
}

const SIDEBAR_PANEL_CLASS =
  'sidebar-glass rounded-none border-y-0 border-[var(--sidebar-glass-edge)]';

const noop = () => undefined;

function sidebarContentBorder(isRtl: boolean) {
  return isRtl ? 'border-r-0 border-l' : 'border-r border-l-0';
}

function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinkItem({
  item,
  pathname,
  isCollapsed,
  onItemClick,
}: {
  item: NavItem;
  pathname: string;
  isCollapsed: boolean;
  onItemClick?: () => void;
}) {
  const Icon = item.icon;
  const isActive = isNavActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      onClick={onItemClick}
      data-active={isActive}
      title={isCollapsed ? item.label : undefined}
      className={cn(
        'sidebar-nav-admin',
        isCollapsed && 'sidebar-nav-admin-collapsed',
      )}
    >
      <span className="sidebar-nav-admin-icon">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      {!isCollapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

function SidebarContent({
  pathname,
  isRtl,
  items,
  labels,
  onLogoutRequest,
  onItemClick,
  isCollapsed = false,
  showFooter = false,
}: SidebarContentProps) {
  return (
    <div
      className={cn(
        'flex h-full min-w-0 flex-col bg-transparent',
        isRtl && 'text-right',
      )}
    >
      <div
        className={cn(
          'sidebar-header-divider flex w-full min-w-0 items-center justify-center overflow-hidden',
          isCollapsed ? 'px-1.5' : 'px-3',
        )}
      >
        <AppBrand
          href="/"
          onClick={onItemClick}
          showName={!isCollapsed}
          isRtl={isRtl}
          size={isCollapsed ? 24 : 26}
          className={cn(
            'max-w-full min-w-0 justify-center',
            isCollapsed ? 'w-auto gap-0' : 'w-full',
          )}
          logoClassName={isCollapsed ? 'h-6 w-6' : 'h-[26px] w-[26px]'}
          nameClassName="text-sidebar-foreground text-sm font-semibold sm:text-base"
        />
      </div>

      <nav className="no-scrollbar min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-2 py-2">
        <ul className="sidebar-nav-group flex w-full min-w-0 flex-col gap-1.5">
          {items.map((item) => (
            <li key={item.id}>
              <NavLinkItem
                item={item}
                pathname={pathname}
                isCollapsed={isCollapsed}
                onItemClick={onItemClick}
              />
            </li>
          ))}
        </ul>
      </nav>

      {showFooter ? (
        <div className="border-t border-transparent px-2">
          <div className="p-2">
            {isCollapsed ? (
              <div className="space-y-0.5">
                <div
                  className="flex items-center justify-center py-1.5"
                  title={labels.theme}
                >
                  <ThemeToggle />
                </div>
                <div
                  className="flex items-center justify-center py-1.5"
                  title={labels.language}
                >
                  <LanguageSwitcher />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <ThemeToggle variant="titled" title={labels.theme} />
                <LanguageSwitcher variant="titled" title={labels.language} />
              </div>
            )}
          </div>

          <div className="space-y-0.5 p-2">
            <button
              type="button"
              className={cn(
                'sidebar-nav-logout cursor-pointer',
                isCollapsed && 'justify-center px-2 py-2',
              )}
              onClick={() => {
                onLogoutRequest();
                onItemClick?.();
              }}
              aria-label={labels.logout}
              title={isCollapsed ? labels.logout : undefined}
            >
              <span className="sidebar-nav-logout-icon">
                <LogOut className="h-[18px] w-[18px]" />
              </span>
              {!isCollapsed && <span>{labels.logout}</span>}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const COLLAPSED_STORAGE_KEY = 'sidebar-collapsed';
export const COLLAPSED_STORAGE_EVENT = 'sidebar-collapsed-change';

export function subscribeToCollapsed(onStoreChange: () => void) {
  if (typeof window === 'undefined') return noop;

  const handler = (event: StorageEvent | Event) => {
    if ('key' in event && event.key && event.key !== COLLAPSED_STORAGE_KEY) {
      return;
    }
    onStoreChange();
  };

  window.addEventListener('storage', handler);
  window.addEventListener(COLLAPSED_STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(COLLAPSED_STORAGE_EVENT, handler);
  };
}

export function readCollapsedSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
}

function parseCollapsed(raw: string | null): boolean {
  if (!raw) return false;

  try {
    return JSON.parse(raw) === true;
  } catch {
    return false;
  }
}

export function useSidebarCollapsed() {
  const collapsedRaw = useSyncExternalStore(
    subscribeToCollapsed,
    readCollapsedSnapshot,
    () => null,
  );
  const collapsed = parseCollapsed(collapsedRaw);
  const setCollapsed = useCallback((value: boolean) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event(COLLAPSED_STORAGE_EVENT));
  }, []);

  return [collapsed, setCollapsed] as const;
}

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  profile: UserCircle,
} as const;

function buildNavItems(
  dashboardLabel: string,
  profileLabel: string,
): NavItem[] {
  return [
    {
      id: 'dashboard',
      label: dashboardLabel,
      href: '/dashboard',
      icon: NAV_ICONS.dashboard,
    },
    {
      id: 'profile',
      label: profileLabel,
      href: '/profile',
      icon: NAV_ICONS.profile,
    },
  ];
}

function LogoutDialog({
  open,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-dialog-title"
        className="w-full max-w-md rounded-lg border border-border bg-background p-6 shadow-lg"
      >
        <h2 id="logout-dialog-title" className="text-base font-semibold">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onPress={onClose}>
            {cancelLabel}
          </Button>
          <Button type="button" variant="danger" size="sm" onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const t = useTranslations();
  const { user, signOut } = useAuth();
  const locale = useLocale();
  const pathname = usePathname();
  const isRtl = locale === 'ar';

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [collapsed] = useSidebarCollapsed();

  const items = useMemo(
    () => buildNavItems(t('navigation.dashboard'), t('navigation.profile')),
    [t],
  );

  const labels = useMemo(
    () => ({
      theme: t('sidebar.theme'),
      language: t('sidebar.language'),
      logout: t('navigation.logout'),
    }),
    [t],
  );

  const mobileTitle = useMemo(() => {
    const segment = pathname.split('/').filter(Boolean).at(-1);
    if (!segment) return t('navigation.dashboard');
    if (segment === 'dashboard') return t('navigation.dashboard');
    if (segment === 'profile') return t('navigation.profile');
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  }, [pathname, t]);

  const handleLogoutRequest = () => setLogoutDialogOpen(true);
  const handleConfirmLogout = () => {
    setLogoutDialogOpen(false);
    setMobileOpen(false);
    void signOut();
  };

  const userInitials =
    user?.email?.split('@')[0]?.slice(0, 2).toUpperCase() || 'U';

  return (
    <>
      <div
        className="topbar-glass fixed top-0 right-0 left-0 z-50 flex h-[var(--app-header-height)] items-center border-b border-border/40 px-4 md:hidden"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        <div className="flex flex-1 items-center justify-start gap-3">
          <Button
            type="button"
            variant="tertiary"
            size="sm"
            isIconOnly
            className="-ml-1 h-8 w-8"
            onPress={() => setMobileOpen(true)}
            aria-label={t('sidebar.menu')}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="truncate text-lg font-semibold">{mobileTitle}</h1>
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <LanguageSwitcher />
          {user ? (
            <Avatar className="ml-1 h-8 w-8 shrink-0">
              <Avatar.Fallback>{userInitials}</Avatar.Fallback>
            </Avatar>
          ) : null}
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={cn(
              SIDEBAR_PANEL_CLASS,
              'absolute top-0 h-screen w-[18rem] max-w-[85vw] bg-background',
              isRtl ? 'right-0' : 'left-0',
              sidebarContentBorder(isRtl),
            )}
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            <div className="absolute top-3 right-3 z-10">
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                isIconOnly
                onPress={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <SidebarContent
              pathname={pathname}
              isRtl={isRtl}
              items={items}
              labels={labels}
              onLogoutRequest={handleLogoutRequest}
              onItemClick={() => setMobileOpen(false)}
              showFooter
            />
          </aside>
        </div>
      ) : null}

      <aside
        className={cn(
          SIDEBAR_PANEL_CLASS,
          'relative z-40 hidden h-screen shrink-0 flex-col overflow-hidden transition-all duration-300 ease-in-out md:flex',
          sidebarContentBorder(isRtl),
          collapsed ? 'w-16' : 'w-[18.125rem]',
        )}
      >
        <SidebarContent
          pathname={pathname}
          isRtl={isRtl}
          items={items}
          labels={labels}
          onLogoutRequest={handleLogoutRequest}
          isCollapsed={collapsed}
          showFooter
        />
      </aside>

      <LogoutDialog
        open={logoutDialogOpen}
        title={t('auth.logout.title')}
        description={t('auth.logout.confirm')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('common.confirm')}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
