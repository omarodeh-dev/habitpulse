import { clsx } from 'clsx';
import { Sparkles } from 'lucide-react';
import { FormProvider, useController, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FieldShell, FormInput, FormSelect, inputClass } from '@/components/form/Form';
import { useFieldError } from '@/components/form/useFieldError';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useHabitForm, useSuggestHabit } from '@/features/habits/habits';
import { HABIT_COLOR_CLASSES } from '@/lib/colors';
import { type Habit, HABIT_CATEGORIES, HABIT_COLORS, type HabitColor, type HabitDraft } from '@/types';

interface ColorSwatchProps {
  color: HabitColor;
  name: string;
  checked: boolean;
  onSelect: (color: HabitColor) => void;
}

function ColorSwatch({ color, name, checked, onSelect }: ColorSwatchProps) {
  const { t } = useTranslation();
  const ring = checked ? 'ring-2 ring-slate-900' : 'has-focus-visible:ring-2 has-focus-visible:ring-brand-500';
  return (
    <label className={clsx('size-8 cursor-pointer rounded-full ring-offset-2', HABIT_COLOR_CLASSES[color].dot, ring)}>
      <input
        type="radio"
        name={name}
        value={color}
        checked={checked}
        onChange={() => onSelect(color)}
        className="sr-only"
      />
      <span className="sr-only">{t(`habits.colors.${color}`)}</span>
    </label>
  );
}

function ColorPicker() {
  const { t } = useTranslation();
  const { control } = useFormContext<HabitDraft>();
  const { field } = useController({ control, name: 'color' });
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-slate-700">{t('habits.form.color')}</legend>
      <div className="flex flex-wrap gap-2">
        {HABIT_COLORS.map((color) => (
          <ColorSwatch
            key={color}
            color={color}
            name={field.name}
            checked={field.value === color}
            onSelect={field.onChange}
          />
        ))}
      </div>
    </fieldset>
  );
}

/** Fetches a random idea and pre-fills the habit name (and category if known). */
function SuggestButton() {
  const { t } = useTranslation();
  const suggest = useSuggestHabit(useFormContext<HabitDraft>());
  return (
    <div className="flex flex-col items-end gap-1 pt-7">
      <Button variant="secondary" onClick={() => suggest.mutate()} disabled={suggest.isPending}>
        <Sparkles className={suggest.isPending ? 'size-4 animate-pulse' : 'size-4'} aria-hidden="true" />
        {t('habits.form.suggest')}
      </Button>
      {suggest.isError && (
        <p role="alert" className="text-xs text-rose-600">
          {t('habits.form.suggestError')}
        </p>
      )}
    </div>
  );
}

function HabitNameField() {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-2">
      <div className="flex-1">
        <FormInput<HabitDraft> name="name" autoFocus autoComplete="off" label={t('habits.form.name')} />
      </div>
      <SuggestButton />
    </div>
  );
}

function NotesField() {
  const { t } = useTranslation();
  const { register } = useFormContext<HabitDraft>();
  const error = useFieldError<HabitDraft>('notes');
  return (
    <FieldShell id="notes" label={t('habits.form.notes')} error={error}>
      <textarea
        id="notes"
        rows={3}
        placeholder={t('habits.form.notesPlaceholder')}
        className={`${inputClass} h-auto py-2`}
        aria-invalid={Boolean(error)}
        {...register('notes')}
      />
    </FieldShell>
  );
}

const TARGETS = [1, 2, 3, 4, 5, 6, 7];

function HabitFields() {
  const { t } = useTranslation();
  const categories = HABIT_CATEGORIES.map((value) => ({ value, label: t(`categories.${value}`) }));
  const targets = TARGETS.map((value) => ({
    value,
    label: t('habits.targetValue', { count: value }),
  }));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormSelect<HabitDraft> name="category" label={t('habits.form.category')} options={categories} />
      <FormSelect<HabitDraft> name="weeklyTarget" label={t('habits.form.weeklyTarget')} options={targets} numeric />
      <div className="sm:col-span-2">
        <ColorPicker />
      </div>
      <div className="sm:col-span-2">
        <NotesField />
      </div>
    </div>
  );
}

interface HabitFormDialogProps {
  open: boolean;
  habit: Habit | null;
  onClose: () => void;
}

export function HabitFormDialog({ open, habit, onClose }: HabitFormDialogProps) {
  const { t } = useTranslation();
  const title = t(habit ? 'habits.editTitle' : 'habits.newTitle');
  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {open && <HabitForm key={habit?.id ?? 'new'} habit={habit} onClose={onClose} />}
    </Dialog>
  );
}

function HabitForm({ habit, onClose }: Omit<HabitFormDialogProps, 'open'>) {
  const { t } = useTranslation();
  const { form, onSubmit } = useHabitForm(habit, onClose);
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <HabitNameField />
        <HabitFields />
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit">{t(habit ? 'common.save' : 'habits.create')}</Button>
        </div>
      </form>
    </FormProvider>
  );
}
