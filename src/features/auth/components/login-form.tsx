'use client';

import { Button, Card, Input } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import TextLink from '@/components/shared/text-link';
import {
  type DemoAccount,
  DemoCredentials,
  isDemoMode,
  signInWithDemoFallback,
} from '../demo';
import { useAuth } from '../hooks/auth-provider';
import { type LoginInput, loginSchema } from '../schemas/login';

const LoginForm = () => {
  const t = useTranslations('auth.login');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const { signIn, signUp, user, isLoading, signInWithGoogle, isGoogleEnabled } =
    useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!isLoading && user) router.replace('/dashboard');
  }, [user, isLoading, router]);

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (isDemoMode) {
        await signInWithDemoFallback(
          { signIn, signUp },
          values.email,
          values.password,
        );
      } else {
        await signIn(values.email, values.password);
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : t('invalidCredentials'),
      );
      form.setValue('password', '');
    }
  });

  const handleDemoSelect = (account: DemoAccount) => {
    form.reset({ email: account.email, password: account.password });
    form.clearErrors();
    setServerError(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div>{tCommon('loading')}</div>
      </div>
    );
  }

  if (user) return null;

  const emailError = form.formState.errors.email?.message;
  const passwordError = form.formState.errors.password?.message;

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
                <label htmlFor="email" className="text-sm font-medium">
                  {t('email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  tabIndex={1}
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

              <div className="grid gap-2">
                <label htmlFor="password" className="text-sm font-medium">
                  {t('password')}
                </label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  tabIndex={2}
                  placeholder={t('passwordPlaceholder')}
                  aria-invalid={!!passwordError}
                  {...form.register('password')}
                />
                {passwordError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {passwordError}
                  </p>
                ) : null}
              </div>

              {serverError && (
                <p className="text-sm text-destructive" role="alert">
                  {serverError}
                </p>
              )}

              <TextLink
                href="/password-reset"
                className="ml-auto text-xs text-primary sm:text-sm"
                tabIndex={4}
              >
                {t('forgotPassword')}
              </TextLink>

              <Button
                type="submit"
                isPending={form.formState.isSubmitting}
                variant="primary"
              >
                {t('submit')}
              </Button>

              {isGoogleEnabled && (
                <>
                  <div className="relative my-2">
                    <span className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </span>
                    <span className="relative flex justify-center text-xs text-muted-foreground uppercase">
                      {t('orContinueWith')}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onPress={() => signInWithGoogle()}
                    isPending={form.formState.isSubmitting}
                  >
                    {t('signInWithGoogle')}
                  </Button>
                </>
              )}
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t('noAccount')}{' '}
            <TextLink href="/register" className="text-primary">
              {t('signUp')}
            </TextLink>
          </p>

          {isDemoMode && <DemoCredentials onSelect={handleDemoSelect} />}
        </Card.Content>
      </Card>
    </div>
  );
};

export default LoginForm;
