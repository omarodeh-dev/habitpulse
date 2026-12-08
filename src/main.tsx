import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/AppProviders';
import { router } from '@/app/router';
import { createPersistedStore } from '@/app/store';
import { initI18n, isLanguage } from '@/i18n';
import '@/index.css';

const store = createPersistedStore();
const storedLanguage = store.getState().preferences.language;
initI18n(isLanguage(storedLanguage) ? storedLanguage : 'en');

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html');

createRoot(container).render(
  <StrictMode>
    <AppProviders store={store}>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
