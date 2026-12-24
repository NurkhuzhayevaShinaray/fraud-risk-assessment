import { Router } from 'express';
import { env } from '../config/env';
import { pool } from '../db/pool';

export const healthRouter = Router();

async function isDatabaseUp(): Promise<boolean> {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

async function isMlUp(): Promise<boolean> {
  try {
    const url = new URL('/ml/health', env.ML_SERVICE_URL);
    return (await fetch(url, { signal: AbortSignal.timeout(3000) })).ok;
  } catch {
    return false;
  }
}

healthRouter.get('/', async (_req, res) => {
  const [database, ml] = await Promise.all([isDatabaseUp(), isMlUp()]);
  res.json({
    status: database && ml ? 'ok' : 'degraded', // degraded = the backend works, but a part of it does not
    database: database ? 'ok' : 'unavailable',
    ml_service: ml ? 'ok' : 'unavailable',
  });
});