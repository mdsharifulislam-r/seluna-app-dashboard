import type { FormInstance } from 'antd';
import type { ApiError } from '@/api/types';

/** Normalise anything thrown by an RTK Query `unwrap()` into an ApiError. */
export function toApiError(err: unknown): ApiError {
  if (err && typeof err === 'object' && 'message' in err && typeof (err as ApiError).message === 'string') {
    return err as ApiError;
  }
  return { message: 'Something went wrong. Please try again.', errorMessages: [] };
}

export function getErrorMessage(err: unknown) {
  return toApiError(err).message;
}

/** Map `errorMessages[].path` onto antd form fields. Returns true if at least one field matched. */
export function applyFormErrors(form: FormInstance, err: unknown): boolean {
  const { errorMessages } = toApiError(err);
  if (!errorMessages?.length) return false;
  const known = new Set(Object.keys(form.getFieldsValue(true) ?? {}));
  const fields = errorMessages
    .filter((e) => e.path && known.has(String(e.path)))
    .map((e) => ({ name: String(e.path), errors: [e.message] }));
  if (fields.length) form.setFields(fields);
  return fields.length > 0;
}
