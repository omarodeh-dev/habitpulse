import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { accountDeleted } from '@/app/sharedActions';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { Button } from '@/components/ui/Button';
import { Avatar, Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { ProfileStepperPage } from '@/features/profile/ProfileStepper';
import { goalLabel } from '@/features/profile/profile';
import type { UserProfile } from '@/types';

function useProfileRows(profile: UserProfile): [string, string][] {
  const { t } = useTranslation();
  return [
    [t('onboarding.age'), String(profile.age)],
    [t('onboarding.gender'), t(`onboarding.genders.${profile.gender}`)],
    [t('dashboard.profile.height'), t('dashboard.profile.heightValue', { value: profile.heightCm })],
    [t('dashboard.profile.weight'), t('dashboard.profile.weightValue', { value: profile.weightKg })],
    [t('dashboard.profile.goal'), goalLabel(profile, t)],
  ];
}

function ProfileDetails({ profile }: { profile: UserProfile }) {
  const rows = useProfileRows(profile);
  return (
    <dl className="grid w-full gap-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Read-only view of the saved profile with an Edit button. */
function ProfileOverview({ onEdit }: { onEdit: () => void }) {
  const { t } = useTranslation();
  const profile = useAppSelector((state) => state.profile.data);
  if (!profile) return null;
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <h1 className="sr-only">{t('profilePage.title')}</h1>
      <Avatar src={profile.avatar} name={profile.fullName} className="size-24 text-2xl" />
      <h2 className="text-xl font-semibold text-slate-900">{profile.fullName}</h2>
      <ProfileDetails profile={profile} />
      <Button onClick={onEdit}>
        <Pencil className="size-4" aria-hidden="true" />
        {t('profilePage.edit')}
      </Button>
    </Card>
  );
}

/** Danger zone: deletes the account after the user confirms in a dialog. */
function DeleteAccountSection() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [confirming, setConfirming] = useState(false);
  return (
    <Card className="ring-rose-200">
      <h2 className="text-base font-semibold text-rose-700">{t('profilePage.dangerTitle')}</h2>
      <p className="mt-1 mb-4 text-sm text-slate-600">{t('profilePage.dangerBody')}</p>
      <Button variant="danger" size="sm" onClick={() => setConfirming(true)}>
        <Trash2 className="size-4" aria-hidden="true" />
        {t('profilePage.deleteAccount')}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={t('profilePage.deleteTitle')}
        body={t('profilePage.deleteBody')}
        confirmLabel={t('profilePage.deleteConfirm')}
        onConfirm={() => dispatch(accountDeleted())}
        onCancel={() => setConfirming(false)}
      />
    </Card>
  );
}

function openedForEditing(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'edit' in state && state.edit === true;
}

/** Shows the saved profile; editing only starts when the user asks for it. */
export function ProfilePage() {
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(() => openedForEditing(location.state));
  const stopEditing = () => setIsEditing(false);
  if (isEditing) return <ProfileStepperPage onSaved={stopEditing} onCancel={stopEditing} />;
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <ProfileOverview onEdit={() => setIsEditing(true)} />
      <DeleteAccountSection />
    </div>
  );
}
