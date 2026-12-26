import type { ZodError, ZodType } from 'zod';

export type FieldErrors = Record<string, string>;

export function fieldErrors(error: ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !errors[key]) errors[key] = issue.message;
  }
  if (Object.keys(errors).length === 0 && error.issues[0]) {
    errors.form = error.issues[0].message;
  }
  return errors;
}

export type FormParse<T> =
  | { success: true; data: T }
  | { success: false; errors: FieldErrors; message: string };

export function validateForm<T>(schema: ZodType<T>, value: unknown): FormParse<T> {
  const parsed = schema.safeParse(value);
  if (parsed.success) return { success: true, data: parsed.data };
  return {
    success: false,
    errors: fieldErrors(parsed.error),
    message: parsed.error.issues[0]?.message ?? 'Invalid form',
  };
}
