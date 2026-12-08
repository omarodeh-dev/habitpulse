import type { InputHTMLAttributes, ReactNode } from 'react';
import { type FieldValues, type Path, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useFieldError } from '@/components/form/useFieldError';

interface FieldShellProps {
  id: string;
  label: string;
  /** Translation key produced by a Zod schema, if the field is invalid. */
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}

/** Label, control, hint and translated error message for one form field. */
export function FieldShell({ id, label, error, hint, children }: FieldShellProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-rose-600">
          {t(error as never)}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  'h-10 w-full rounded-lg border-0 bg-white px-3 text-sm ring-1 ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 focus:outline-none aria-invalid:ring-rose-400';

interface FormInputProps<T extends FieldValues> extends InputHTMLAttributes<HTMLInputElement> {
  name: Path<T>;
  label: string;
  /** Store the value as a number (for type="number" inputs). */
  numeric?: boolean;
}

export function FormInput<T extends FieldValues>({ name, label, numeric = false, ...props }: FormInputProps<T>) {
  const { register } = useFormContext<T>();
  const error = useFieldError<T>(name);
  return (
    <FieldShell id={name} label={label} error={error}>
      <input
        id={name}
        className={inputClass}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
        {...register(name, { valueAsNumber: numeric })}
      />
    </FieldShell>
  );
}

interface SelectOption {
  value: string | number;
  label: string;
}

interface FormSelectProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  numeric?: boolean;
}

export function FormSelect<T extends FieldValues>(props: FormSelectProps<T>) {
  const { name, label, options, placeholder, numeric = false } = props;
  const { register } = useFormContext<T>();
  const error = useFieldError<T>(name);
  return (
    <FieldShell id={name} label={label} error={error}>
      <select
        id={name}
        className={inputClass}
        aria-invalid={Boolean(error)}
        {...register(name, { valueAsNumber: numeric })}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        <SelectOptions options={options} />
      </select>
    </FieldShell>
  );
}

function SelectOptions({ options }: { options: SelectOption[] }) {
  return options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));
}
