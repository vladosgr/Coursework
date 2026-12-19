import { HttpError } from './httpError';
type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: Array<{ message: string }> } };
type ParseSchema<T> = {
  safeParse: (data: unknown) => ParseResult<T>;
};
export function parseOrThrow<T>(schema: ParseSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join('. ');
    throw new HttpError(400, message || 'Некорректные данные');
  }
  return result.data;
}