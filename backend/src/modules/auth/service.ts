import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { tutors, users } from '../../db/schema';
import { HttpError, pgCode } from '../../lib/httpError';
import { hashPassword, verifyPassword } from '../../lib/password';
import type { LoginBody, RegisterBody } from './schema';

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  tutorId: string | null;
};

async function toPublicUser(user: { id: string; email: string; name: string }): Promise<PublicUser> {
  const [tutor] = await db.select({ id: tutors.id }).from(tutors).where(eq(tutors.userId, user.id));
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    tutorId: tutor?.id ?? null,
  };
}

export async function registerUser(input: RegisterBody): Promise<PublicUser> {
  const passwordHash = await hashPassword(input.password);
  try {
    const [user] = await db
      .insert(users)
      .values({ email: input.email, passwordHash, name: input.name })
      .returning({ id: users.id, email: users.email, name: users.name });
    return toPublicUser(user);
  } catch (error) {
    if (pgCode(error) === '23505') {
      throw new HttpError(409, 'Пользователь с таким email уже зарегистрирован');
    }
    throw error;
  }
}

export async function authenticateUser(input: LoginBody): Promise<PublicUser> {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, input.email));

  const matches = user ? await verifyPassword(input.password, user.passwordHash) : false;
  if (!user || !matches) {
    throw new HttpError(401, 'Неверный email или пароль');
  }

  return toPublicUser(user);
}

export async function getUserById(userId: string): Promise<PublicUser> {
  const [user] = await db
    .select({ id: users.id, email: users.email, name: users.name })
    .from(users)
    .where(eq(users.id, userId));
  if (!user) throw new HttpError(401, 'Пользователь не найден');
  return toPublicUser(user);
}
