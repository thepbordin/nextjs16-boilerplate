'use client';

import { Button, Card, Input } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
});

type FormValues = z.infer<typeof schema>;

export default function PasswordResetForm() {
  const t = useTranslations('auth.passwordReset');
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const emailError = form.formState.errors.email?.message;

  const onSubmit = form.handleSubmit(async () => {
    setSubmitted(true);
  });

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <Card.Header>
          <Card.Title>{t('title')}</Card.Title>
        </Card.Header>
        <Card.Content>
          {submitted ? (
            <p className="text-sm text-muted-foreground">{t('submitted')}</p>
          ) : (
            <form className="flex flex-col gap-4 sm:gap-6" onSubmit={onSubmit}>
              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  {t('email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="email@example.com"
                  aria-invalid={!!emailError}
                  {...form.register('email')}
                />
                {emailError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {emailError}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                isPending={form.formState.isSubmitting}
                variant="primary"
              >
                {t('submit')}
              </Button>
            </form>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}
