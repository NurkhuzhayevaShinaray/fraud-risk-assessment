import { pool } from './pool';

// $1 and $2 are parameters: user input never becomes part of the SQL text.

export async function listTechniques(language: string, category?: string) {
  const { rows } = await pool.query(
    `SELECT id, category, title, summary, language FROM fraud_technique
     WHERE language = $1 AND ($2::text IS NULL OR category = $2) ORDER BY id`,
    [language, category ?? null],
  );
  return rows;
}

export async function findTechnique(id: number) {
  const { rows } = await pool.query(
    'SELECT id, category, title, summary, warning_signs, prevention, language FROM fraud_technique WHERE id = $1',
    [id],
  );
  return rows[0]; // undefined if there is no such id
}

export async function listScenarios(language: string) {
  const { rows } = await pool.query(
    'SELECT code, title, description, language FROM safety_scenario WHERE language = $1 ORDER BY id',
    [language],
  );
  return rows;
}

export async function findGuidance(code: string, language: string) {
  const scenarios = await pool.query(
    'SELECT id, code, title, description, language FROM safety_scenario WHERE code = $1 AND language = $2',
    [code, language],
  );
  if (!scenarios.rows[0]) return undefined;
  const { id, ...scenario } = scenarios.rows[0];
  const steps = await pool.query(
    'SELECT step_order, text, official_channel FROM safety_step WHERE scenario_id = $1 ORDER BY step_order',
    [id],
  );
  return { ...scenario, steps: steps.rows };
}
export async function listNews(language: string) {
  const { rows } = await pool.query(
    `SELECT id, title, source_name, url, published_at, language FROM news_item
     WHERE language = $1 ORDER BY published_at DESC LIMIT 20`,
    [language],
  );
  return rows;
}