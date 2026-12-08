import { ImagePlus, Trash2 } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FormInput, FormSelect } from '@/components/form/Form';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Card';
import { goalLabel, type ProfileValues, useAvatarUpload } from '@/features/profile/profile';
import { GENDERS, WELLNESS_GOALS } from '@/types';

interface FileButtonProps {
  label: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** A styled label that opens the native image picker. */
function FileButton({ label, onChange }: FileButtonProps) {
  return (
    <label className="focus-within:ring-brand-500 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-medium text-slate-700 ring-1 ring-slate-200 focus-within:ring-2 hover:bg-slate-50">
      <ImagePlus className="size-4" aria-hidden="true" />
      {label}
      <input type="file" accept="image/*" className="sr-only" onChange={onChange} />
    </label>
  );
}

function AvatarPicker() {
  const { t } = useTranslation();
  const { control, setValue } = useFormContext<ProfileValues>();
  const [avatar, fullName] = useWatch({ control, name: ['avatar', 'fullName'] });
  const upload = useAvatarUpload((value) => setValue('avatar', value, { shouldDirty: true }));
  return (
    <div className="flex items-center gap-4">
      <Avatar src={avatar} name={fullName} className="size-20 text-xl" />
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <FileButton label={t('onboarding.uploadAvatar')} onChange={(event) => void upload.handleFile(event)} />
          {avatar && (
            <Button variant="ghost" size="sm" onClick={upload.clear}>
              <Trash2 className="size-4" aria-hidden="true" />
              {t('onboarding.removeAvatar')}
            </Button>
          )}
        </div>
        <AvatarHint error={upload.error} />
      </div>
    </div>
  );
}

function AvatarHint({ error }: { error: string | null }) {
  const { t } = useTranslation();
  if (!error) return <p className="text-xs text-slate-500">{t('onboarding.avatarHint')}</p>;
  return (
    <p role="alert" className="text-xs text-rose-600">
      {t(error as never)}
    </p>
  );
}

function useReviewRows(): [string, string][] {
  const { t } = useTranslation();
  const { control } = useFormContext<ProfileValues>();
  const values = useWatch({ control });
  return [
    [t('onboarding.fullName'), values.fullName ?? ''],
    [t('onboarding.age'), String(values.age ?? '')],
    [t('onboarding.gender'), values.gender ? t(`onboarding.genders.${values.gender}`) : ''],
    [t('onboarding.height'), String(values.heightCm ?? '')],
    [t('onboarding.weight'), String(values.weightKg ?? '')],
    [t('onboarding.goal'), values.goal ? goalLabel({ goal: values.goal, customGoal: values.customGoal }, t) : ''],
  ];
}

function ReviewSummary() {
  const { t } = useTranslation();
  const rows = useReviewRows();
  return (
    <section aria-label={t('onboarding.review')} className="rounded-xl bg-slate-50 p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{t('onboarding.review')}</h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-medium text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AvatarStep() {
  return (
    <div className="flex flex-col gap-6">
      <AvatarPicker />
      <ReviewSummary />
    </div>
  );
}

export function BasicStep() {
  const { t } = useTranslation();
  const genders = GENDERS.map((value) => ({ value, label: t(`onboarding.genders.${value}`) }));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormInput<ProfileValues> name="fullName" autoComplete="name" label={t('onboarding.fullName')} />
      </div>
      <FormInput<ProfileValues> name="age" type="number" inputMode="numeric" numeric label={t('onboarding.age')} />
      <FormSelect<ProfileValues>
        name="gender"
        label={t('onboarding.gender')}
        options={genders}
        placeholder={t('common.select')}
      />
    </div>
  );
}

const DECIMAL_INPUT = { type: 'number', inputMode: 'decimal', step: '0.1', numeric: true } as const;

export function MetricsStep() {
  const { t } = useTranslation();
  const goal = useWatch<ProfileValues, 'goal'>({ control: useFormContext<ProfileValues>().control, name: 'goal' });
  const goals = WELLNESS_GOALS.map((value) => ({ value, label: t(`goals.${value}`) }));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormInput<ProfileValues> name="heightCm" label={t('onboarding.height')} {...DECIMAL_INPUT} />
      <FormInput<ProfileValues> name="weightKg" label={t('onboarding.weight')} {...DECIMAL_INPUT} />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormSelect<ProfileValues>
          name="goal"
          label={t('onboarding.goal')}
          options={goals}
          placeholder={t('common.select')}
        />
        {goal === 'other' && (
          <FormInput<ProfileValues> name="customGoal" autoFocus label={t('onboarding.customGoal')} />
        )}
      </div>
    </div>
  );
}
