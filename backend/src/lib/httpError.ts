export class HttpError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
    }}
    export function pgCode(error: unknown): string | undefined {
        let current: unknown = error;
        for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
          if ('code' in current && typeof current.code === 'string') {
            return current.code;
          }
          current = 'cause' in current ? current.cause : undefined;
        }
        return undefined;
      }