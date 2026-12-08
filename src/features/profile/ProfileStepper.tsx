import { clsx } from 'clsx';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AvatarStep, BasicStep, MetricsStep } from '@/features/profile/ProfileSteps';
import { STEP_KEYS, useProfileStepper } from '@/features/profile/profile';

function stepTone(index: number, current: number): string {
  if (index < current) return 'bg-brand-600 text-white';
  if (index === current) return 'bg-brand-100 text-brand-700 ring-2 ring-brand-600';
  return 'bg-slate-100 text-slate-500';
}

function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="mb-6 grid grid-cols-3 gap-2">
      {STEP_KEYS.map((key, index) => (
        <StepItem key={key} stepKey={key} index={index} current={current} />
      ))}
    </ol>
  );
}

interface StepItemProps {
  stepKey: (typeof STEP_KEYS)[number];
  index: number;
  current: number;
}

function StepItem({ stepKey, index, current }: StepItemProps) {
  const { t } = useTranslation();
  return (
    <li className="flex flex-col items-center gap-2 text-center" aria-current={index === current ? 'step' : undefined}>
      <span
        className={clsx('grid size-8 place-items-center rounded-full text-sm font-semibold', stepTone(index, current))}
      >
        {index < current ? <Check className="size-4" aria-hidden="true" /> : index + 1}
      </span>
      <span className="text-xs font-medium text-slate-600">{t(`onboarding.steps.${stepKey}`)}</span>
    </li>
  );
}

interface StepActionsProps {
  step: number;
  isLast: boolean;
  isEditing: boolean;
  onBack: () => void;
  onNext: () => void;
}

function StepActions({ step, isLast, isEditing, onBack, onNext }: StepActionsProps) {
  const { t } = useTranslation();
  return (
    <div className="mt-8 flex justify-between gap-2">
      <Button variant="secondary" onClick={onBack} disabled={step === 0}>
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t('onboarding.back')}
      </Button>
      {isLast ? (
        // Distinct keys: reusing the Next <button> as a submit button would let the
        // same click that advanced to the last step also submit the form.
        <Button key="submit" type="submit">
          {t(isEditing ? 'onboarding.update' : 'onboarding.submit')}
        </Button>
      ) : (
        <Button key="next" onClick={onNext}>
          {t('onboarding.next')}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

const STEPS = [BasicStep, MetricsStep, AvatarStep];

interface ProfileStepperPageProps {
  /** Called after a successful save instead of navigating to the dashboard. */
  onSaved?: () => void;
  /** When given, shows a Cancel button that leaves the form without saving. */
  onCancel?: () => void;
}

export function ProfileStepperPage({ onSaved, onCancel }: ProfileStepperPageProps) {
  const { form, step, isLast, next, back, onSubmit, isEditing } = useProfileStepper(onSaved);
  const CurrentStep = STEPS[step] ?? BasicStep;
  return (
    <Card className="mx-auto max-w-xl">
      <StepperHeading step={step} isEditing={isEditing} onCancel={onCancel} />
      <StepIndicator current={step} />
      <FormProvider {...form}>
        <form noValidate onSubmit={onSubmit}>
          <CurrentStep />
          <StepActions step={step} isLast={isLast} isEditing={isEditing} onBack={back} onNext={() => void next()} />
        </form>
      </FormProvider>
    </Card>
  );
}

interface StepperHeadingProps {
  step: number;
  isEditing: boolean;
  onCancel: (() => void) | undefined;
}

function StepperHeading({ step, isEditing, onCancel }: StepperHeadingProps) {
  const { t } = useTranslation();
  return (
    <div className="mb-6 flex items-start justify-between gap-3">
      <div>
        <h1 className="mb-1 text-xl font-semibold">{t(isEditing ? 'onboarding.editTitle' : 'onboarding.title')}</h1>
        <p className="text-sm text-slate-500" aria-live="polite">
          {t('onboarding.stepOf', { current: step + 1, total: STEP_KEYS.length })}
        </p>
      </div>
      {onCancel && (
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t('profilePage.cancelEdit')}
        </Button>
      )}
    </div>
  );
}
