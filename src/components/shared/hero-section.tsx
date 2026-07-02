'use client';

import { Button, Card } from '@heroui/react';
import type { Locale } from '@/features/site/config';
import { getLocaleDirection, siteConfig } from '@/features/site/config';
import { cn } from '@/libs/utils';

export default function HeroSection({
  locale,
  githubStars,
}: {
  locale: Locale;
  githubStars?: string | null;
}) {
  const isRtl = getLocaleDirection(locale) === 'rtl';

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-12 sm:pt-16 lg:pt-20">
      <div
        className={cn(
          'mx-auto grid max-w-screen-xl gap-8 px-5 lg:grid-cols-[1fr_26rem] lg:items-center xl:px-0',
          isRtl && 'lg:[direction:rtl]',
        )}
      >
        <div className={cn('min-w-0 space-y-6', isRtl && 'text-right')}>
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary">
              Next.js 16, React 19, Tailwind v4, HeroUI
            </p>
            <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {siteConfig.appName}
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              {siteConfig.description}
            </p>
          </div>

          <div
            className={cn(
              'flex flex-col gap-3 sm:flex-row sm:flex-wrap',
              isRtl && 'sm:justify-end',
            )}
          >
            <Button variant="primary" size="lg">
              HeroUI Button
            </Button>
            <a
              href={siteConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              GitHub{githubStars ? ` ${githubStars}` : ''}
            </a>
          </div>
        </div>

        <Card className="rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur">
          <Card.Header>
            <Card.Title>Starter Stack</Card.Title>
          </Card.Header>
          <Card.Content>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {siteConfig.features.slice(0, 5).map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </Card.Content>
        </Card>
      </div>
    </section>
  );
}
