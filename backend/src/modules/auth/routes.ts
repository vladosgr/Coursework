import type { FastifyInstance } from 'fastify';
import { parseOrThrow } from '../../lib/validate';
import { auth } from '../../plugins/auth';
import { loginSchema, registerSchema } from './schema';
import { authenticateUser, getUserById, registerUser, type PublicUser } from './service';

function issueToken(app: FastifyInstance, user: PublicUser): string {
  return app.jwt.sign({ sub: user.id, email: user.email, name: user.name }, { expiresIn: '7d' });
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/auth/register', async (request, reply) => {
    const body = parseOrThrow(registerSchema, request.body);
    const user = await registerUser(body);
    return reply.status(201).send({ token: issueToken(app, user), user });
  });

  app.post('/api/auth/login', async (request) => {
    const body = parseOrThrow(loginSchema, request.body);
    const user = await authenticateUser(body);
    return { token: issueToken(app, user), user };
  });

  app.get('/api/auth/me', { preHandler: auth }, async (request) => {
    return getUserById(request.user.sub);
  });
}
