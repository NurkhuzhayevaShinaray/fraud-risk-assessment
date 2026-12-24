import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string({ error: 'DATABASE_URL is missing in src/backend/.env' }).min(1),
  ML_SERVICE_URL: z.string().default('http://localhost:8000'),
  ML_TIMEOUT_MS: z.coerce.number().default(30000),
  ML_AUDIO_TIMEOUT_MS: z.coerce.number().default(240000),
  MAX_UPLOAD_MB: z.coerce.number().default(25),
  MAX_AUDIO_SECONDS: z.coerce.number().default(300),
  TEMP_UPLOAD_DIR: z.string().default('./tmp/uploads'),
  RATE_LIMIT_PER_MIN: z.coerce.number().default(30),
});

export const env = schema.parse(process.env);