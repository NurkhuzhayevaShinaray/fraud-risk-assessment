import 'dotenv/config';

// This file runs before every test file and changes the settings for tests only.
// The tests use the fraud_risk_test database, so your real data is never touched.
const url = new URL(process.env.DATABASE_URL ?? 'missing DATABASE_URL in src/backend/.env');
url.pathname = '/fraud_risk_test';

Object.assign(process.env, {
  DATABASE_URL: url.href,
  ML_SERVICE_URL: 'http://127.0.0.1:8099', // the fake ML service
  ML_TIMEOUT_MS: '500',
  ML_AUDIO_TIMEOUT_MS: '500',
  MAX_UPLOAD_MB: '1',
  MAX_AUDIO_SECONDS: '5',
  TEMP_UPLOAD_DIR: './tmp/test-uploads',
});