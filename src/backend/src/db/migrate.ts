import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pool } from './pool';

const FOLDER = path.resolve(__dirname, '../../migrations');

// Runs every new .sql file once, in order. If one fails, nothing is changed.
export async function migrate(): Promise<string[]> {
  const files = (await readdir(FOLDER)).filter((name) => name.endsWith('.sql')).sort();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migration (name text PRIMARY KEY)');
    const { rows } = await client.query<{ name: string }>('SELECT name FROM schema_migration');
    const done = rows.map((row) => row.name);
    const newFiles = files.filter((name) => !done.includes(name));
    for (const name of newFiles) {
      await client.query(await readFile(path.join(FOLDER, name), 'utf8'));
      await client.query('INSERT INTO schema_migration (name) VALUES ($1)', [name]);
    }
    await client.query('COMMIT');
    return newFiles;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  migrate()
    .then((names) => console.log(names.length ? `Applied: ${names.join(', ')}` : 'Nothing new to apply'))
    .catch((err) => {
      console.error('Migration failed:', err.message || err.code);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}