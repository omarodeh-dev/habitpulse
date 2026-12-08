import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormInput } from '@/components/form/Form';
import { LanguageSwitcher, Logo } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InlineError } from '@/components/ui/Feedback';
import { env } from '@/config';
import { type LoginValues, useLoginForm } from '@/features/auth/auth';

function LoginForm() {
  const { t } = useTranslation();
  const { form, onSubmit, authError } = useLoginForm();
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        {authError && <InlineError message={t('auth.invalidCredentials')} />}
        <FormInput<LoginValues> name="email" type="email" autoComplete="email" dir="ltr" label={t('auth.email')} />
        <FormInput<LoginValues>
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          label={t('auth.password')}
        />
        <Button type="submit" className="mt-2 w-full">
          {t('auth.submit')}
        </Button>
      </form>
    </FormProvider>
  );
}

export function LoginPage() {
  const { t } = useTranslation();
  return (
    <main className="from-brand-50 flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br via-white to-emerald-50 p-4">
      <div className="flex w-full max-w-sm items-center justify-between">
        <Logo />
        <LanguageSwitcher />
      </div>
      <Card className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-slate-900">{t('auth.title')}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{t('auth.subtitle')}</p>
        <LoginForm />
      </Card>
      <p className="text-xs text-slate-500" dir="ltr">
        {t('auth.demoHint', { email: env.demoEmail, password: env.demoPassword })}
      </p>
    </main>
  );
}
