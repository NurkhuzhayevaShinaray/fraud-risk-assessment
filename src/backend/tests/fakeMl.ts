import { createServer } from 'node:http';

const GOOD_ANSWER = {
  risk_level: 'high',
  indicators: ['request_for_sensitive_information', 'urgent_request'],
  explanation: 'Высокий риск мошенничества.',
  language: 'ru',
  score: 0.8,
  transcript: 'Срочно назовите код',
};

// A small server that answers instead of the real ML service.
const KAZAKH_ANSWER = { ...GOOD_ANSWER, explanation: 'Алаяқтық қаупі жоғары.', language: 'kk' };
// Each test can change what it answers.
export const fakeMl = {
  status: 200,
  body: GOOD_ANSWER as unknown,
  delayMs: 0,
  reset() {
    Object.assign(fakeMl, { status: 200, body: GOOD_ANSWER, delayMs: 0 });
  },
};

const server = createServer((req, res) => {
  let request = '';
  req.on('data', (chunk) => (request += chunk));
  req.on('end', () => {
    setTimeout(() => {
      res.writeHead(fakeMl.status, { 'Content-Type': 'application/json' });
      // Audio requests are not JSON, so the Kazakh answer is only for text requests.
      const kazakh = request.includes('"language":"kk"') && fakeMl.body === GOOD_ANSWER;
      res.end(JSON.stringify(kazakh ? KAZAKH_ANSWER : fakeMl.body));
    }, fakeMl.delayMs);
  });
});

export const startFakeMl = () => new Promise<void>((done) => server.listen(8099, '127.0.0.1', done));

export const stopFakeMl = () =>
  new Promise<void>((done) => {
    server.close(() => done());
    server.closeAllConnections();
  });