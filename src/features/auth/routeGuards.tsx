import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '@/app/store';

/** Lets signed-in users through; everyone else goes to the sign-in screen. */
export function RequireAuth() {
  const email = useAppSelector((state) => state.auth.email);
  return email ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Sends signed-in users who have not onboarded yet to the profile stepper. */
export function RequireProfile() {
  const hasProfile = useAppSelector((state) => state.profile.data !== null);
  return hasProfile ? <Outlet /> : <Navigate to="/onboarding" replace />;
}

/** Keeps signed-in users away from the sign-in screen. */
export function RedirectIfSignedIn() {
  const email = useAppSelector((state) => state.auth.email);
  return email ? <Navigate to="/" replace /> : <Outlet />;
}
