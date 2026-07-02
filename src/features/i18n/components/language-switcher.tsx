'use client';

import { Globe } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useTransition } from 'react';
import {
  type Locale,
  siteConfig,
  supportedLocales,
} from '@/features/site/config';
import { cn } from '@/libs/utils';
import { setLocaleAction } from '../locale-actions';

const localeLabels: Record<string, string> = supportedLocales.reduce(
  (acc, code) => {
    acc[code] = siteConfig.languages.locales[code]?.nativeName ?? code;
    return acc;
  },
  {} as Record<string, string>,
);

const localeShortCodes: Record<string, string> = supportedLocales.reduce(
  (acc, code) => {
    acc[code] = code.split('-')[0]?.toUpperCase() ?? code.toUpperCase();
    return acc;
  },
  {} as Record<string, string>,
);

interface LanguageSwitcherProps {
  variant?: 'default' | 'titled';
  title?: string;
}

const LanguageSwitcher = ({
  variant = 'default',
  title = 'Language',
}: LanguageSwitcherProps) => {
  const currentLocale = useLocale() as Locale;
  const [, startTransition] = useTransition();

  const switchLocale = (locale: Locale) => {
    startTransition(() => {
      void setLocaleAction(locale);
    });
  };

  const select = (
    <select
      aria-label="Change language"
      value={currentLocale}
      onChange={(event) => switchLocale(event.target.value as Locale)}
      className="cursor-pointer rounded-md border-0 bg-transparent px-1 py-1 text-xs font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground"
    >
      {supportedLocales.map((loc) => (
        <option key={loc} value={loc}>
          {localeLabels[loc]}
        </option>
      ))}
    </select>
  );

  if (variant === 'titled') {
    return (
      <label className="group flex w-full flex-1 cursor-pointer items-center justify-between rounded-md border-0 bg-transparent px-2 text-left transition-all hover:bg-accent/60">
        <span className="truncate text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
          {title}
        </span>
        <span className="flex h-9 items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
          <span className="text-[11px] font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
            {localeShortCodes[currentLocale]}
          </span>
        </span>
        <span className="sr-only">Change language</span>
        <span className="sr-only">{select}</span>
      </label>
    );
  }

  return (
    <label className="flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-1.5 text-muted-foreground transition-all hover:text-foreground">
      <Globe className="h-4 w-4" />
      <span className="text-xs font-semibold tracking-wide">
        {localeShortCodes[currentLocale]}
      </span>
      {select}
    </label>
  );
};

export default LanguageSwitcher;
