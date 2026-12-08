import { zodResolver } from '@hookform/resolvers/zod';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TFunction } from 'i18next';
import { type ChangeEvent, type FormEvent, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { accountDeleted } from '@/app/sharedActions';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { resizeToAvatar, validateImageFile } from '@/lib/utils';
import { GENDERS, type UserProfile, WELLNESS_GOALS } from '@/types';

interface ProfileState {
  data: UserProfile | null;
}

const initialState: ProfileState = { data: null };

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    profileSaved(state, action: PayloadAction<UserProfile>) {
      state.data = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(accountDeleted, () => initialState);
  },
});

export const { profileSaved } = profileSlice.actions;
export const profileReducer = profileSlice.reducer;

function boundedNumber(min: number, max: number, rangeKey: string) {
  return z.number({ error: 'validation.required' }).min(min, rangeKey).max(max, rangeKey);
}

const profileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'validation.nameLength').max(60, 'validation.nameLength'),
    age: boundedNumber(13, 100, 'validation.ageRange').int('validation.integer'),
    gender: z.enum(GENDERS, { error: 'validation.required' }),
    heightCm: boundedNumber(100, 250, 'validation.heightRange'),
    weightKg: boundedNumber(30, 300, 'validation.weightRange'),
    goal: z.enum(WELLNESS_GOALS, { error: 'validation.required' }),
    customGoal: z.string().trim().max(60, 'validation.customGoalLength').optional(),
    avatar: z.string().nullable(),
  })
  .refine((profile) => profile.goal !== 'other' || Boolean(profile.customGoal), {
    path: ['customGoal'],
    message: 'validation.required',
  });

export type ProfileValues = z.infer<typeof profileSchema>;

/** Fields validated before leaving each step of the stepper. */
const STEP_FIELDS: (keyof ProfileValues)[][] = [
  ['fullName', 'age', 'gender'],
  ['heightCm', 'weightKg', 'goal', 'customGoal'],
  ['avatar'],
];

export const STEP_KEYS = ['basic', 'metrics', 'avatar'] as const;

/** The goal as shown to the user: the typed text for "Other", otherwise the translated option. */
export function goalLabel({ goal, customGoal }: Pick<UserProfile, 'goal' | 'customGoal'>, t: TFunction): string {
  return goal === 'other' && customGoal ? customGoal : t(`goals.${goal}`);
}

/** Validates and resizes a picked image, reporting a translation key on failure. */
export function useAvatarUpload(onChange: (dataUrl: string | null) => void) {
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const problem = validateImageFile(file);
    setError(problem);
    if (problem) return;
    try {
      onChange(await resizeToAvatar(file));
    } catch {
      setError('validation.imageType');
    }
  };

  return { error, handleFile, clear: () => onChange(null) };
}

function useProfileForm() {
  const existing = useAppSelector((state) => state.profile.data);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: existing ?? { avatar: null },
    mode: 'onTouched',
  });
  return { form, isEditing: existing !== null };
}

/** Saves the profile, then calls `onSaved` or, during onboarding, goes to the dashboard. */
function useSaveProfile(onSaved?: () => void) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  return (values: ProfileValues) => {
    dispatch(profileSaved({ ...values, customGoal: values.goal === 'other' ? values.customGoal : undefined }));
    if (onSaved) onSaved();
    else navigate('/');
  };
}

/** Step navigation, per-step validation and final save for the profile form. */
export function useProfileStepper(onSaved?: () => void) {
  const { form, isEditing } = useProfileForm();
  const save = useSaveProfile(onSaved);
  const [step, setStep] = useState(0);
  const isLast = step === STEP_FIELDS.length - 1;

  const next = async () => {
    if (await form.trigger(STEP_FIELDS[step])) setStep((current) => current + 1);
  };
  const back = () => setStep((current) => Math.max(0, current - 1));
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void (isLast ? form.handleSubmit(save)() : next());
  };

  return { form, step, isLast, next, back, onSubmit, isEditing };
}
