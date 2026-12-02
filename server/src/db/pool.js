import pg from 'pg';
import { env } from '../config/env.js';

const { Pool, types } = pg;

// Return DATE (OID 1082) as plain 'YYYY-MM-DD' string to avoid timezone shifts
types.setTypeParser(1082, (val) => val);

const useSsl =
  process.env.DB_SSL === 'true' ||
  (env.nodeEnv === 'production' && Boolean(env.databaseUrl));

export const pool = new Pool(
  env.databaseUrl
    ? {
        connectionString: env.databaseUrl,
        ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
      }
    : {
        host: env.db.host,
        port: env.db.port,
        user: env.db.user,
        password: env.db.password,
        database: env.db.database,
      }
);
