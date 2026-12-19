import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env");
dotenv.config({ path: envPath });

const envSchema = z.object({
    DATABASE_URL: z.string().min(1, 'Укажите DATABASE_URL'),
    JWT_SECRET: z.string().min(8, 'JWT_SECRET должен быть не короче 8 символов'),
    PORT: z.coerce.number().default(3000),
    CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  });

const env = envSchema.parse(process.env);

export const config = {
    databaseUrl: env.DATABASE_URL,
    jwtSecret: env.JWT_SECRET,
    port: env.PORT,
    clientOrigin: env.CLIENT_ORIGIN,
};
