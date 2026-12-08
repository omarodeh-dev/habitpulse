import { zodResolver } from '@hookform/resolvers/zod';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { accountDeleted } from '@/app/sharedActions';
import { useAppDispatch } from '@/app/store';
import { env } from '@/config';

interface AuthState {
  email: string | null;
}

const initialState: AuthState = { email: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<string>) {
      state.email = action.payload;
    },
    signedOut(state) {
      state.email = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(accountDeleted, () => initialState);
  },
});

export const { signedIn, signedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;

const loginSchema = z.object({
  email: z.string().trim().min(1, 'validation.required').pipe(z.email('validation.email')),
  password: z.string().min(1, 'validation.required'),
});

export type LoginValues = z.infer<typeof loginSchema>;

/** Static demo credentials check (the spec has no backend). */
function areValidCredentials({ email, password }: LoginValues): boolean {
  return email.toLowerCase() === env.demoEmail.toLowerCase() && password === env.demoPassword;
}

/** Form state and submit handler for the sign-in screen. */
export function useLoginForm() {
  const dispatch = useAppDispatch();
  const [authError, setAuthError] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit((values) => {
    const valid = areValidCredentials(values);
    setAuthError(!valid);
    if (valid) dispatch(signedIn(values.email.toLowerCase()));
  });

  return { form, onSubmit, authError };
}
