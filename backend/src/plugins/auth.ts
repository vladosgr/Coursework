import type { FastifyRequest} from 'fastify';
import { HttpError } from '../lib/httpError';

export type AuthUser = {
    sub: string;
    email: string;
    name: string;
};
export async function auth(request: FastifyRequest): Promise<void> {
    try {
        await request.jwtVerify();}
        catch{
            const hasHeader = Boolean(request.headers.authorization);
            throw new HttpError(401, hasHeader ? 'Недействительный или просроченный токен' : 'Требуется авторизация');
        }
    }
    export async function readUser(request: FastifyRequest): Promise<AuthUser | null> {
        if (!request.headers.authorization) return null;
        await auth(request);
        return request.user;
      }