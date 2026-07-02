'use client';

import { Button, Card } from '@heroui/react';
import { siteConfig } from '@/features/site/config';

export function HomeGetStartedSection({
  githubStars,
}: {
  githubStars?: string | null;
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:pb-16">
      <Card className="mx-auto max-w-screen-xl rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur sm:p-8">
        <Card.Header>
          <Card.Title>Get started</Card.Title>
          <Card.Description>
            Clone the starter, install dependencies, and launch the local
            development server.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <pre className="overflow-x-auto rounded-xl bg-foreground p-4 text-sm text-background">
            <code>{`git clone ${siteConfig.social.github}
cd Next-Elite
npm install
npm run dev`}</code>
          </pre>
        </Card.Content>
        <Card.Footer className="flex flex-col gap-3 sm:flex-row">
          <a
            href={siteConfig.social.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            View repository{githubStars ? ` ${githubStars}` : ''}
          </a>
          <Button variant="secondary">Configured with HeroUI</Button>
        </Card.Footer>
      </Card>
    </section>
  );
}
