import { type FieldError, type FieldValues, get, type Path, useFormContext } from 'react-hook-form';

/** Error message (a translation key) for a field in the surrounding form. */
export function useFieldError<T extends FieldValues>(name: Path<T>): string | undefined {
  const { formState } = useFormContext<T>();
  const error = get(formState.errors, name) as FieldError | undefined;
  return error?.message;
}
