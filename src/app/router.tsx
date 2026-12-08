import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout, RouteError } from '@/components/layout/AppLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import { RedirectIfSignedIn, RequireAuth, RequireProfile } from '@/features/auth/routeGuards';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { HabitsPage } from '@/features/habits/HabitsPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { ProfileStepperPage } from '@/features/profile/ProfileStepper';

export const router = createBrowserRouter([
  { element: <RedirectIfSignedIn />, children: [{ path: '/login', element: <LoginPage /> }] },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/onboarding', element: <ProfileStepperPage /> },
          {
            element: <RequireProfile />,
            children: [
              { path: '/', element: <DashboardPage /> },
              { path: '/habits', element: <HabitsPage /> },
              { path: '/profile', element: <ProfilePage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
