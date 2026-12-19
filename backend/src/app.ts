import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { config } from './config';
import { HttpError } from './lib/httpError';
import { authRoutes } from './modules/auth/routes';
import jwtPlugin from '@fastify/jwt';
export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: 'Внутренняя ошибка сервера' });
  });

  app.setNotFoundHandler((request, reply) => {
    return reply.status(404).send({ message: `Маршрут не найден: ${request.method} ${request.url}` });
  });

  await app.register(cors, {
    origin: [config.clientOrigin, 'http://127.0.0.1:5173'],
  });

  await app.register(jwtPlugin, {
    secret: config.jwtSecret,
  });

  app.get('/api/health', async () => ({ ok: true }));
  await authRoutes(app);

  return app;
}
