# 7. Architecture and Diagrams

The Alay-Aq application comprises a frontend, REST API backend, PostgreSQL database and separate ML service. The backend implements text and audio assessment, educational content, safety guidance, news and health-check endpoints. The frontend implements five application routes and communicates with the backend API. The database schema and initial ML service are implemented; final model evaluation, bilingual live-audio regression and full-system deployment remain separate activities.

**Diagram versions.** The preliminary PA1 architecture diagrams are retained to document the evolution of the system design. Files ending in the suffix `0` contain the preliminary versions. The diagrams without this suffix show the revised PA2 architecture and are used as the main figures in this section. The entity-relationship diagram and audio assessment sequence diagram were added during PA2. The figures describe the design and implementation structure; verification results are reported separately.

## 7.1 Architectural Overview

The application follows a layered client-server architecture with four runtime parts: the frontend, backend REST API, PostgreSQL database and a separate ML service. The backend is the central communication layer; the frontend never calls the ML service or database directly.

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | HTML, modular CSS, strict TypeScript compiled into JavaScript | Five application routes, input handling, API requests, localized results and errors |
| Backend | Node.js, Express.js, TypeScript | REST API, request validation, audio uploads, analysis coordination, content services, error handling and logging |
| ML service | Python, FastAPI | Text analysis, risk assessment and speech-to-text transcription; returns structured results through HTTP |
| Database | PostgreSQL | Stores curated educational materials, safety scenarios, guidance steps and news |
| Temporary file storage | Local file system | Holds uploaded audio during processing in the backend and, when needed, in the ML service |

The frontend uses Russian and Kazakh interface dictionaries. Submitted text, audio and assessment results are held in temporary application state; only the interface language preference is stored in browser local storage, as described in the [frontend documentation](../src/frontend/README.md).

The backend uses Zod for validation of requests and ML responses, Multer to receive a single audio file and music-metadata to check actual audio content and duration.

### Main data flows

1. **Text assessment.** The frontend sends JSON to the text endpoint. The backend validates the request, calls the ML service, validates its response and returns the risk level, indicators, explanation, recommendations and disclaimer.
2. **Audio assessment.** The frontend uploads a recording as multipart/form-data. The backend checks the extension and upload size, saves the file with a randomly generated name, validates its actual audio content and duration, and forwards it to the ML service. The ML service transcribes the speech and assesses the transcript. Both services implement temporary-file cleanup. The backend sends the response only after removing its temporary uploaded file.
3. **Learn, Safety Assistant and news.** The backend reads content from PostgreSQL and returns it as JSON. News is curated from verified sources and stored in the database. Automatic collection remains optional (FR-23) and is not part of the currently implemented data flow.
4. **Failures.** Invalid input, unsupported files, ML timeouts, unavailable services and invalid ML responses are mapped to documented API errors (Section 7.6).

The technology choices and alternatives are justified in [Section 5 — Technology Comparison](technology-comparison.md). Runtime integration and performance are evaluated separately from this architectural description.

## 7.2 System Context Diagram

The system context diagram defines Alay-Aq as one system interacting with its user and external sources of information. The frontend, backend, ML service and PostgreSQL database are inside the system boundary. Existing speech and text models and libraries support analysis within the ML service. Verified news sources are used for content curation, while official channels, such as banks and government services, are referenced in recommendations rather than directly integrated.

![Figure 7.1. System Context Diagram — PA2](../diagrams/system-context.png)

Editable Mermaid source: [system-context.mmd](../diagrams/system-context.mmd).

Preliminary PA1 version: [diagram](../diagrams/system-context0.png) and [Mermaid source](../diagrams/system-context0.mmd).

The revised diagram distinguishes between the implemented system and external reference sources. Verified news sources provide curated content rather than an automatic runtime feed, and users independently verify suspicious communications through official channels.

## 7.3 Use Case Diagram

The five principal user scenarios remain unchanged.

| ID | Use case | Related functional requirements |
|---|---|---|
| UC1 | Submit text and view risk results and recommendations | FR-01–FR-07, FR-14–FR-17, FR-32 |
| UC2 | Upload prerecorded audio and view risk results and recommendations | FR-08–FR-13, FR-14–FR-17, FR-25, FR-32 |
| UC3 | Browse educational materials | FR-18, FR-19 |
| UC4 | Get Safety Assistant guidance | FR-20, FR-21 |
| UC5 | View fraud news and alerts | FR-22, FR-23 |

![Figure 7.2. Use Case Diagram — PA2](../diagrams/use-case.png)

Editable Mermaid source: [use-case.mmd](../diagrams/use-case.mmd).

Preliminary PA1 version: [diagram](../diagrams/use-case0.png) and [Mermaid source](../diagrams/use-case0.mmd).

The revised figure retains the five principal scenarios and represents the ML service as an internal part of Alay-Aq rather than a separate user actor.

The ML service supports UC1 and UC2 internally. Verified news sources support content curation. FR-13 and FR-23 describe optional enhancements and are not mandatory implemented use-case steps.

## 7.4 Component Diagram

The frontend contains five application routes (Home, Fraud Checker, Results and Recommendations, Learn, Safety Assistant), together with reusable interface components, an HTTP service layer, validation, localization and temporary application state.

![Figure 7.3. Component Diagram — PA2](../diagrams/component.png)

Editable Mermaid source: [component.mmd](../diagrams/component.mmd).

Preliminary PA1 version: [diagram](../diagrams/component0.png) and [Mermaid source](../diagrams/component0.mmd).

The revised diagram reflects the TypeScript frontend, the backend REST API and its validation and content services, HTTP communication with the ML service, PostgreSQL data access, and temporary audio-file handling in both services. It also shows the separation between user-facing functionality and internal processing.

| Component | Responsibility |
|---|---|
| REST API routes / controllers | Receive HTTP requests, call the services and return JSON responses |
| Validation and upload middleware | Validate request fields and receive one audio file with a supported extension and within the configured upload size limit |
| Audio content validation | Check the actual audio content and duration before ML analysis |
| Analysis service | Coordinates text and audio assessment, invokes audio validation and prepares the assessment, recommendations and disclaimer |
| ML client | Calls the ML service over HTTP with configurable timeouts, validates its response and maps dependency failures to API errors |
| Content service (Learn) | Returns educational materials from PostgreSQL |
| Safety guidance service | Returns predefined scenarios and ordered guidance steps |
| News service | Retrieves curated news from PostgreSQL |
| Data access layer | Manages PostgreSQL communication and queries |
| Error handling and logging | Converts errors to a common structure and records operational events without original user submissions |
| Temporary file storage and cleanup | Uses generated filenames; the backend audio route and ML service implement cleanup during normal and handled-failure processing |
| ML service | Provides speech-to-text, text analysis, risk assessment and health information |

### Configured input limits and timeouts

The following limits are defined by the backend [request schemas](../src/backend/src/schemas/analysis.ts) and [environment configuration](../src/backend/src/config/env.ts). Deployment and test environments can override applicable environment settings.

| Setting | Default |
|---|---|
| Maximum text length | 5,000 characters |
| Maximum audio upload size | 25 MiB (25 × 1,024 × 1,024 bytes) |
| Maximum audio duration | 300 seconds (5 minutes) |
| Accepted audio extensions | WAV, MP3, M4A, OGG, FLAC, WebM |
| Text ML request timeout | 30 seconds |
| Audio ML request timeout | 240 seconds |
| Backend temporary upload directory | `./tmp/uploads` |
| Backend development port | 3000 |
| Default local ML service URL | `http://localhost:8000` |

The timeouts apply to individual ML calls, not the total end-to-end response time. Performance targets are evaluated separately according to the [verification plan](verification-plan.md). The backend tests override several configuration values to exercise boundary and failure behaviour efficiently.

Although both services implement temporary-file cleanup, unexpected process or machine termination may bypass normal cleanup. Restart and residual-file behaviour must still be verified before full deployment.

## 7.5 Data Model

The PostgreSQL schema is implemented through SQL migrations in [src/backend/migrations/](../src/backend/migrations). The initial migration creates four core content tables. Subsequent migrations populate Russian and Kazakh educational content, safety guidance and news.

| Table | Main fields | Purpose |
|---|---|---|
| fraud_technique | id, category, title, summary, warning_signs, prevention, language | Learn page content and category filtering |
| safety_scenario | id, code, title, description, language | Situations offered by the Safety Assistant |
| safety_step | id, scenario_id (FK), step_order, text, official_channel | Ordered guidance steps for a scenario |
| news_item | id, title, source_name, url, published_at, language, fetched_at | Curated Home page news and alerts |

One safety scenario can have multiple safety steps. Each step belongs to one scenario through the `scenario_id` foreign key. The relation uses cascading deletion. The remaining content tables are independent. The schema also defines unique constraints for article title and language, scenario code and language, step order within a scenario, and news URLs.

The proposed `assessment_record` table from the preliminary design remains an optional future enhancement (FR-26). It is not created in the current migration. The MVP does not require persistent assessment history or user accounts. No original submitted text, recording or transcript belongs in the content database (NFR-04).

![Figure 7.4. Entity-Relationship Diagram — PA2](../diagrams/er-diagram.png)

Editable Mermaid source: [er-diagram.mmd](../diagrams/er-diagram.mmd).

The diagram shows the four implemented content tables and the one-to-many relationship between safety scenarios and their guidance steps. It does not include the optional assessment history table.

Schema source: [001_create_tables.sql](../src/backend/migrations/001_create_tables.sql).

## 7.6 API Contract

The public API uses JSON for text, content and guidance requests, and multipart/form-data for audio uploads. Eight of the originally defined public endpoints are implemented in the current backend. The optional asynchronous audio-job endpoint remains a future enhancement (FR-13). The original endpoint numbering is retained for consistency with the preliminary design and requirements mapping.

| # | Method | Endpoint | Purpose | Implementation status |
|---|---|---|---|---|
| 1 | POST | /api/analyze/text | Assess submitted text (JSON) | Implemented |
| 2 | POST | /api/analyze/audio | Assess audio recording (multipart/form-data) | Implemented |
| 3 | GET | /api/analyze/jobs/:id | Get the result of a long-running audio job | Optional; not implemented |
| 4 | GET | /api/learn | List educational materials | Implemented |
| 5 | GET | /api/learn/:id | Get one fraud technique | Implemented |
| 6 | GET | /api/safety-assistant/scenarios | List predefined safety situations | Implemented |
| 7 | POST | /api/safety-assistant | Get guidance for a selected situation | Implemented |
| 8 | GET | /api/news | List curated news and alerts | Implemented |
| 9 | GET | /api/health | Status of backend, database and ML service | Implemented |

Implementation status refers to code present in the repository, not a guarantee of successful full-system deployment or model accuracy.

### Text request (POST /api/analyze/text)

```json
{
  "text": "Срочно сообщите код из СМС",
  "language": "ru",
  "ui_language": "ru"
}
```

The `text` field is required, trimmed and checked against the 5,000-character limit. Both `language` (input language) and `ui_language` (preferred explanation/interface language) are optional. The backend schemas accept `ru`, `kk` and `en`; this does not establish that the ML models are validated in all three languages. The current frontend interface is Russian and Kazakh. Supported analysis languages and accuracy depend on the actual ML service and evaluation results.

### Audio request (POST /api/analyze/audio)

The request is sent as multipart/form-data.

| Field | Type | Required |
|---|---|---|
| file | One audio file in WAV, MP3, M4A, OGG, FLAC or WebM format | Yes |
| language | ru, kk or en | No |
| ui_language | ru, kk or en | No |

The server checks configured upload size and duration limits and inspects the actual audio content; a renamed non-audio file is rejected. The file is assigned a generated filename and is forwarded to the ML service only after audio validation.

### Assessment response (text and audio)

Illustrative example based on the backend contract and its mocked-service tests:

```json
{
  "risk_level": "high",
  "indicators": [
    "request_for_sensitive_information",
    "urgent_request"
  ],
  "explanation": "Высокий риск мошенничества.",
  "recommendations": [
    "Не сообщайте пароли, коды из SMS и данные карты."
  ],
  "transcript": null,
  "language": "ru",
  "ui_language": "ru",
  "disclaimer": "Это ориентировочная оценка, а не гарантия."
}
```

The `risk_level` field is one of `low`, `medium` or `high`. The `transcript` field is null for text submissions and contains recognized speech for successful audio assessments. The `language` field identifies the language reported for the original message or transcript; `ui_language` identifies the language reported for the returned explanation.

The backend preserves the risk level and indicators from the original ML assessment. When the requested interface language differs from the original assessment language, the current analysis service makes a second text analysis request with the preferred language to obtain the explanation, provided the text or transcript is within the length limit. This is a separate analysis request, not a dedicated translation operation. Cross-language explanation consistency and the fallback for long transcripts require real ML integration testing. Recommendations and the disclaimer are generated in the requested interface language, or in the original assessment language if none is specified.

The ML service may return an internal numeric score, but the current public backend assessment response does not expose it. The result is indicative and does not guarantee that a communication is fraudulent or legitimate.

### Error response (all endpoints)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Text must not be empty.",
    "details": []
  }
}
```

| HTTP status | Code | Situation |
|---|---|---|
| 400 | VALIDATION_ERROR | Missing or invalid field, empty or over-limit text, missing audio file, or unsupported language parameter |
| 404 | NOT_FOUND | Unknown technique or API route; asynchronous job lookup is not currently implemented |
| 413 | FILE_TOO_LARGE | Audio upload exceeds the configured size or duration limit |
| 415 | UNSUPPORTED_MEDIA_TYPE | Unsupported audio extension or format |
| 422 | UNPROCESSABLE_AUDIO | Corrupted, empty, speechless or renamed non-audio recording |
| 429 | RATE_LIMITED | Planned request-rate limiting response (NFR-06); enforcement is not verified in the inspected implementation |
| 502 | ML_BAD_RESPONSE | ML service returned malformed JSON or a response that fails the backend contract |
| 503 | ML_UNAVAILABLE | ML service is unavailable or reports an unavailable dependency |
| 504 | ML_TIMEOUT | An ML request exceeded its configured timeout |
| 500 | INTERNAL_ERROR | Unexpected server error |

### ML service contract (backend to ML service)

| Method | Endpoint | Request | Response consumed by backend |
|---|---|---|---|
| POST | /ml/analyze/text | JSON containing `text` and optional `language` | `risk_level`, `indicators`, `explanation`, `language` |
| POST | /ml/analyze/audio | multipart/form-data containing one file and optional `language` | Text-assessment fields plus `transcript` |
| GET | /ml/health | No request body | Service status and health information |

The FastAPI service declares contract version 1 through its health response. The backend validates assessment fields with Zod, applies separate text and audio timeouts and maps network, timeout and response-validation failures to documented public API errors.

The ML service is implemented separately. Backend automated tests use a compatible fake ML service. Successful mock-based API tests demonstrate request and response handling and dependency resilience; they do not establish actual model accuracy, speech recognition quality or full-system integration.

### Implementation references

- [Backend application and route registration](../src/backend/src/app.ts)
- [Text and audio route handling](../src/backend/src/routes/analyze.ts)
- [Request and ML response schemas](../src/backend/src/schemas/analysis.ts)
- [Upload middleware](../src/backend/src/middleware/upload.ts)
- [Audio content and duration checks](../src/backend/src/services/audioCheck.ts)
- [Analysis and result construction](../src/backend/src/services/analysisService.ts)
- [Backend ML client](../src/backend/src/clients/mlClient.ts)
- [FastAPI ML service](../src/ml/service/main.py)
- [ML service documentation](ml-service.md)
- [Backend automated tests](../src/backend/tests/)
- [Verification plan](verification-plan.md)

## 7.7 Audio Assessment Sequence Diagram

The audio assessment sequence diagram describes the interaction between the user, frontend, backend REST API, ML service and speech-to-text component when a prerecorded audio file is submitted.

![Figure 7.5. Audio Assessment Sequence Diagram — PA2](../diagrams/audio-sequence.png)

The frontend sends the selected recording to the backend. The backend checks the file extension and size, stores the upload using a generated filename, and checks its actual audio content and duration before forwarding it to the ML service. The ML service transcribes the recording and assesses the recognized speech. The backend validates the returned assessment, prepares recommendations and the disclaimer, and sends the result to the frontend.

The diagram also shows conditional branches for rejected uploads, invalid recordings, transcription errors, and unavailable or slow ML processing. Temporary audio copies are removed during normal and handled-failure processing. Unexpected process termination may interrupt cleanup, as noted in Section 7.4. The diagram documents the audio workflow; end-to-end audio processing, cross-language behaviour and cleanup still require live verification.
