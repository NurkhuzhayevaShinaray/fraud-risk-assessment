import { readdirSync } from 'node:fs';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { logger } from '../src/config/logger';
import { fakeMl, startFakeMl, stopFakeMl } from './fakeMl';

beforeAll(startFakeMl);
beforeEach(() => fakeMl.reset());
afterAll(stopFakeMl);

const TEXT = 'Срочно сообщите код из СМС';
const sendText = (body: object) => request(app).post('/api/analyze/text').send(body);
const sendAudio = (file: Buffer, name: string) => request(app).post('/api/analyze/audio').attach('file', file, name);
const uploadedFiles = () => readdirSync('./tmp/test-uploads');

// Makes a real WAV file: 8000 samples per second, 1 byte per sample.
function makeWav(seconds: number): Buffer {
  const size = 8000 * seconds;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + size, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(8000, 24);
  header.writeUInt32LE(8000, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write('data', 36);
  header.writeUInt32LE(size, 40);
  return Buffer.concat([header, Buffer.alloc(size, 128)]);
}

describe('POST /api/analyze/text', () => {
  it('TC-01 returns a full assessment', async () => {
    const res = await sendText({ text: TEXT });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      risk_level: 'high',
      indicators: ['request_for_sensitive_information', 'urgent_request'],
      explanation: 'Высокий риск мошенничества.',
      recommendations: expect.arrayContaining(['Не сообщайте пароли, коды из SMS и данные карты.']),
      transcript: null,
      language: 'ru',
      ui_language: 'ru',
      disclaimer: 'Это ориентировочная оценка, а не гарантия.',
    });
  });

  it.each([
    ['TC-02 empty text', { text: '   ' }],
    ['TC-03 text over the limit', { text: 'а'.repeat(5001) }],
    ['TC-04 missing text', {}],
    ['TC-05 unsupported language', { text: TEXT, language: 'fr' }],
  ])('%s returns 400', async (_name, body) => {
    const res = await sendText(body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

    it('FR-05 explains a Russian message in Kazakh when the website is in Kazakh', async () => {
    const res = await sendText({ text: TEXT, language: 'ru', ui_language: 'kk' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      language: 'ru',
      ui_language: 'kk',
      explanation: 'Алаяқтық қаупі жоғары.',
      disclaimer: 'Бұл — болжамды бағалау, кепілдік емес.',
    });
    expect(res.body.recommendations[0]).toBe('Құпиясөздерді, SMS кодтарын және карта деректерін айтпаңыз.');
  });

  it('TC-14 returns 503 when ML is off, and works again when ML is back', async () => {
    await stopFakeMl();
    const res = await sendText({ text: TEXT });
    await startFakeMl();
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('ML_UNAVAILABLE');
    expect((await sendText({ text: TEXT })).status).toBe(200);
  });

  it('TC-15 returns 504 when ML is too slow', async () => {
    fakeMl.delayMs = 1000;
    const res = await sendText({ text: TEXT });
    expect(res.status).toBe(504);
    expect(res.body.error.code).toBe('ML_TIMEOUT');
  });

  it('TC-16 returns 502 when the ML answer is wrong', async () => {
    fakeMl.body = { risk_level: 'very high' };
    const res = await sendText({ text: TEXT });
    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('ML_BAD_RESPONSE');
  });

  it('TC-23 does not write the text to the logs', async () => {
    const info = vi.spyOn(logger, 'info');
    const error = vi.spyOn(logger, 'error');
    await sendText({ text: TEXT });
    fakeMl.status = 500;
    await sendText({ text: TEXT });
    const logs = JSON.stringify([...info.mock.calls, ...error.mock.calls]);
    expect(logs).toContain('Text assessed');
    expect(logs).not.toContain(TEXT);
  });
});

describe('POST /api/analyze/audio', () => {
  it('TC-06, TC-12 returns an assessment with a transcript and deletes the file', async () => {
    const res = await sendAudio(makeWav(1), 'call.wav');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ risk_level: 'high', transcript: 'Срочно назовите код' });
    expect(uploadedFiles()).toEqual([]);
  });

  it.each([
    ['TC-07 unsupported format', Buffer.from('text'), 'notes.txt', 415, 'UNSUPPORTED_MEDIA_TYPE'],
    ['TC-08 text file renamed to .mp3', Buffer.from('not audio '.repeat(100)), 'fake.mp3', 422, 'UNPROCESSABLE_AUDIO'],
    ['TC-09 file over the size limit', Buffer.alloc(1024 * 1024 + 1), 'big.wav', 413, 'FILE_TOO_LARGE'],
    ['TC-10 damaged file', makeWav(1).subarray(0, 20), 'damaged.wav', 422, 'UNPROCESSABLE_AUDIO'],
    ['recording over the length limit', makeWav(6), 'long.wav', 413, 'FILE_TOO_LARGE'],
  ])('%s is rejected', async (_name, file, fileName, status, code) => {
    const res = await sendAudio(file, fileName);
    expect(res.status).toBe(status);
    expect(res.body.error.code).toBe(code);
    expect(uploadedFiles()).toEqual([]);
  });

  it('TC-11, TC-13 returns 422 for a recording without speech and deletes the file', async () => {
    fakeMl.status = 422;
    fakeMl.body = { error: { code: 'UNPROCESSABLE_AUDIO', message: 'No speech was detected.', details: [] } };
    const res = await sendAudio(makeWav(1), 'silent.wav');
    expect(res.status).toBe(422);
    expect(res.body.error.message).toBe('No speech was detected.');
    expect(uploadedFiles()).toEqual([]);
  });

    it('FR-05 explains a Russian recording in Kazakh when the website is in Kazakh', async () => {
    const res = await sendAudio(makeWav(1), 'call.wav').field('language', 'ru').field('ui_language', 'kk');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      language: 'ru',
      ui_language: 'kk',
      explanation: 'Алаяқтық қаупі жоғары.',
      transcript: 'Срочно назовите код',
    });
  });

  it('returns 400 when there is no file', async () => {
    const res = await request(app).post('/api/analyze/audio').field('language', 'ru');
    expect(res.status).toBe(400);
  });
});