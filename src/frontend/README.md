# Alay-Aq Frontend

Responsive Kazakh/Russian web application for fraud risk assessment based on text and uploaded audio. The frontend uses HTML, modular CSS and strict TypeScript without a UI framework. Node.js is used for development, compilation and testing; browsers execute the JavaScript generated in `dist/`.

## Local development

Prerequisites: Node.js 22 or later, npm, and a configured backend on port 3000. The backend requires PostgreSQL and the ML service; speech analysis additionally requires a working STT setup. See the [ML setup](../ml/README.md) and [project configuration example](../../config/.env.example). For backend configuration, use a local `src/backend/.env` that is not committed to Git.

From the repository root (Windows PowerShell):

```powershell
cd src/frontend
npm.cmd ci
npm.cmd start
```

Open http://127.0.0.1:5500/. Stop the frontend server with Ctrl+C. On macOS/Linux, use `npm` instead of `npm.cmd`.

The development server serves the interface only. For real data and assessment, keep the backend, PostgreSQL and ML service running separately. The frontend does not call the ML service or database directly.

Health checks: http://localhost:3000/api/health and http://localhost:8000/ml/health. A healthy ML endpoint alone does not establish STT readiness or model accuracy.

## Application routes

| Route | Function |
|---|---|
| `#/` | Home: fraud news and safety information |
| `#/checker` | Text and prerecorded audio input, validation, assessment and result preview |
| `#/results` | Risk level, indicators, explanation, recommendations and audio transcript when available |
| `#/learn` | Educational categories, articles, warning signs and prevention advice |
| `#/assistant` | Scenario-based safety guidance |

The checker accepts up to 5,000 text characters or audio in WAV, MP3, M4A, OGG, FLAC and WEBM formats, with a limit of 25 × 1,024 × 1,024 bytes and five minutes. Client-side duration checks depend on available browser metadata; server-side validation remains authoritative.

Input language and interface language are sent separately. Mixed text omits the explicit input language; audio accepts Russian or Kazakh. Assessments are indicative, not proof of fraud or a guarantee of safety. Final speech recognition and classification quality require separate ML evaluation.

## Structure

- `ts/pages/`: page rendering and user interactions.
- `ts/components/`: reusable interface components.
- `ts/services/`: HTTP transport, response validation and assessment requests.
- `ts/state/`: temporary draft and assessment state.
- `ts/utils/`: input validation and localized error handling.
- `ts/i18n/`: Russian and Kazakh interface dictionaries.
- `ts/types.ts`, `ts/config.ts`, `ts/routes.ts`, `ts/app.ts`: data contracts, configuration, routing and application lifecycle.
- `css/`: shared styles, page styles and responsive layouts.
- `assets/`: static resources.
- `tests/`: unit, live API and browser smoke tests.
- `serve.mjs`: local development HTTP server.
- `dist/`: generated JavaScript; rebuild with `npm run build`, do not edit or commit it.

## API configuration

The local API base is `http://localhost:3000/api`. On a non-local hostname, the default is the same-origin `/api` endpoint. A deployment may override this using the `alayaq-api-base` meta element in `index.html`. Use HTTPS for HTTPS deployments; configure API routing and CORS on the server as needed. The local server binds to loopback and is not a production hosting configuration.

Only the interface language preference is stored in browser local storage. Submitted content, uploaded files and assessment results are kept in temporary application state. Do not commit credentials, private recordings or test data containing personal information. Backend storage and temporary-file handling are covered by separate server-side checks.

## Frontend verification

Run the following from `src/frontend`:

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd audit
```

The unit suite covers input validation, translation dictionaries, request construction, response contracts, temporary state, API configuration, unsafe paths, privacy notices and timeout/cancellation handling. Type checking uses strict mode across all TypeScript modules.

### Live API smoke tests

With the full local system running:

```powershell
npm.cmd run test:api
```

This checks system health, news, learning content, safety guidance and text assessment contracts in both languages. To include audio, supply an existing anonymized speech recording and its language:

```powershell
npm.cmd run test:api -- "C:\path\to\test-ru.wav" ru
npm.cmd run test:api -- "C:\path\to\test-kk.wav" kk
```

Replace the example paths with actual files. Audio tests verify response structure and a nonempty transcript, not transcription accuracy or classification correctness. Without a recording, audio is explicitly skipped. `ALAYAQ_API_URL` can override the live test API base.

### Browser smoke tests

Install the browser binaries for the pinned Playwright version if needed:

```powershell
npx.cmd playwright install chromium firefox webkit
```

Keep the frontend server running and execute in another terminal, from `src/frontend`:

```powershell
npm.cmd run test:browser
```

The suite covers Chromium, Firefox and WebKit, desktop/mobile navigation, localization, result preview, mock audio timeout and retry, escaped transcript rendering, learning and assistant interactions, and horizontal overflow across multiple viewport widths. It uses mocked API responses; live API and model-quality checks are separate. If testing with another local frontend port, set `FRONTEND_PORT` consistently for both the server and browser test.

## Development status

The five routes are implemented and connected to the backend API. Local text integration and initial audio integration have been exercised. The final model evaluation, bilingual live-audio regression, full-system deployment and user evaluation remain separate acceptance activities. Test results should be recorded against the tested revision rather than treated as permanent guarantees.
