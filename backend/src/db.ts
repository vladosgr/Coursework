import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { config } from "./congig";
import * as schema from "./db/schema";

export const pool = new pg.Pool({ connectionString: config.databaseUrl });
export const db = drizzle(pool, { schema });