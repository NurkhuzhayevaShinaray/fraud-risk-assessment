import { Pool } from 'pg';
import { env } from '../config/env';
import { logger } from '../config/logger';

// A pool keeps several open connections and reuses them for all requests.
export const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5000 });

// Without this, a lost connection would stop the whole backend (NFR-07).
pool.on('error', (err) => logger.error({ message: err.message }, 'Database connection lost'));