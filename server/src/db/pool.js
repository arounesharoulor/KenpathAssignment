import pg from 'pg';
import { env } from '../config/env.js';

const { Pool, types } = pg;

// Return DATE (OID 1082) as plain 'YYYY-MM-DD' string to avoid timezone shifts
types.setTypeParser(1082, (val) => val);

export const pool = new Pool(
  env.databaseUrl
    ? { connectionString: env.databaseUrl }
    : {
        host: env.db.host,
        port: env.db.port,
        user: env.db.user,
        password: env.db.password,
        database: env.db.database,
      }
);
