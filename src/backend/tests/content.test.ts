import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { migrate } from '../src/db/migrate';
import { pool } from '../src/db/pool';
import { fakeMl, startFakeMl, stopFakeMl } from './fakeMl';

beforeAll(async () => {
  await migrate(); // creates the tables and content in fraud_risk_test
  await startFakeMl();
});
beforeEach(() => fakeMl.reset());
afterAll(async () => {
  await stopFakeMl();
  await pool.end();
});

describe('Learn', () => {
  it('TC-17 returns the list of articles', async () => {
    const res = await request(app).get('/api/learn');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(6);
    expect(res.body.items[0]).toMatchObject({ title: expect.any(String), summary: expect.any(String) });
  });

  it('filters articles by category', async () => {
    const res = await request(app).get('/api/learn?category=calls');
    expect(res.body.items).toHaveLength(3);
  });

  it('TC-18 returns one full article', async () => {
    const list = await request(app).get('/api/learn');
    const res = await request(app).get(`/api/learn/${list.body.items[0].id}`);
    expect(res.status).toBe(200);
    expect(res.body.warning_signs.length).toBeGreaterThan(0);
    expect(res.body.prevention.length).toBeGreaterThan(0);
  });

  it('TC-19 returns 404 for an unknown id', async () => {
    const res = await request(app).get('/api/learn/999999');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('Safety Assistant', () => {
  it('TC-20 returns ordered steps for every situation', async () => {
    const list = await request(app).get('/api/safety-assistant/scenarios');
    expect(list.body.items).toHaveLength(7);
    for (const { code } of list.body.items) {
      const res = await request(app).post('/api/safety-assistant').send({ scenario: code });
      expect(res.status).toBe(200);
      const order = res.body.steps.map((step: { step_order: number }) => step.step_order);
      expect(order.length).toBeGreaterThan(0);
      expect(order).toEqual(order.map((_: number, index: number) => index + 1));
    }
  });

  it('TC-21 returns 400 for an unknown situation', async () => {
    const res = await request(app).post('/api/safety-assistant').send({ scenario: 'unknown' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('Languages', () => {
  it('NFR-14 has the same content in Russian and Kazakh', async () => {
    const load = async (language: string) => {
      const articles = await request(app).get('/api/learn').query({ language });
      const situations = await request(app).get('/api/safety-assistant/scenarios').query({ language });
      const news = await request(app).get('/api/news').query({ language });
      expect(news.body.items.length).toBeGreaterThan(0);
      const steps = [];
      for (const { code } of situations.body.items) {
        const res = await request(app).post('/api/safety-assistant').send({ scenario: code, language });
        steps.push([code, res.body.steps.length]);
      }
      return { categories: articles.body.items.map((item: { category: string }) => item.category), steps };
    };
    const russian = await load('ru');
    expect(russian.steps).toHaveLength(7);
    expect(await load('kk')).toEqual(russian);
  });
});

describe('News', () => {
  it('FR-22 returns news with title, source and date, newest first', async () => {
    const res = await request(app).get('/api/news');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    for (const item of res.body.items) {
      expect(item).toMatchObject({ title: expect.any(String), source_name: expect.any(String) });
      expect(item.url).toMatch(/^https:/);
    }
    const dates = res.body.items.map((item: { published_at: string }) => item.published_at);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe('Common', () => {
  it('TC-22 uses the same error format everywhere', async () => {
    fakeMl.status = 503;
    const errors = [
      await request(app).post('/api/analyze/text').send({}),
      await request(app).get('/api/unknown'),
      await request(app).post('/api/analyze/text').send({ text: 'Привет' }),
    ];
    expect(errors.map((res) => res.status)).toEqual([400, 404, 503]);
    for (const res of errors) {
      expect(res.body).toEqual({
        error: { code: expect.any(String), message: expect.any(String), details: expect.any(Array) },
      });
    }
  });

  it('TC-24 shows the status of each part', async () => {
    const on = await request(app).get('/api/health');
    expect(on.body).toEqual({ status: 'ok', database: 'ok', ml_service: 'ok' });
    fakeMl.status = 500;
    const off = await request(app).get('/api/health');
    expect(off.body).toEqual({ status: 'degraded', database: 'ok', ml_service: 'unavailable' });
  });
});