'use client';

import { Button, Card, Input } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import TextLink from '@/components/shared/text-link';
import { useAuth } from '../hooks/auth-provider';
import { type RegisterInput, registerSchema } from '../schemas/register';

const RegisterForm = () => {
  const t = useTranslations('auth.register');
  const tLogin = useTranslations('auth.login');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const { signUp, user, isLoading } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (!isLoading && user) router.replace('/dashboard');
  }, [user, isLoading, router]);

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await signUp({
        email: values.email,
        password: values.password,
        name: values.name,
      });
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : t('signUpFailed'),
      );
    }
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div>{tCommon('loading')}</div>
      </div>
    );
  }

  if (user) return null;

  const errors = form.formState.errors;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md">
        <Card.Header>
          <Card.Title>{t('title')}</Card.Title>
        </Card.Header>
        <Card.Content>
          <form
            className="flex flex-col gap-4 sm:gap-6"
            onSubmit={onSubmit}
            noValidate
          >
            <div className="grid gap-4 sm:gap-6">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium">
                  {t('name')}
                </label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  autoFocus
                  placeholder={t('namePlaceholder')}
                  aria-invalid={!!errors.name}
                  {...form.register('name')}
                />
                {errors.name?.message ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm font-medium">
                  {tLogin('email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="email@example.com"
                  aria-invalid={!!errors.email}
                  {...form.register('email')}
                />
                {errors.email?.message ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label htmlFor="password" className="text-sm font-medium">
                  {tLogin('password')}
                </label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder={t('passwordPlaceholder')}
                  aria-invalid={!!errors.password}
                  {...form.register('password')}
                />
                {errors.password?.message ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium"
                >
                  {t('confirmPassword')}
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder={t('confirmPasswordPlaceholder')}
                  aria-invalid={!!errors.confirmPassword}
                  {...form.register('confirmPassword')}
                />
                {errors.confirmPassword?.message ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              {serverError && (
                <p className="text-sm text-destructive" role="alert">
                  {serverError}
                </p>
              )}

              <Button
                type="submit"
                isPending={form.formState.isSubmitting}
                variant="primary"
              >
                {t('submit')}
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t('haveAccount')}{' '}
            <TextLink href="/login" className="text-primary">
              {tLogin('title')}
            </TextLink>
          </p>
        </Card.Content>
      </Card>
    </div>
  );
};

export default RegisterForm;
