# Alay-Aq — Fraud Risk Assessment Based on Text and Speech Analysis

Alay-Aq is a diploma project at Astana IT University. The web application is designed to assess potential fraud risk in user-submitted text messages and prerecorded audio, explain suspicious indicators, and provide practical safety recommendations.

## Problem statement

Fraudulent communications may imitate trusted organizations and use social engineering to obtain money or sensitive information. Alay-Aq aims to help users recognize warning signs and decide on appropriate safety actions. It is a decision-support tool, not a guarantee of safety or proof of fraud.

## Target users

Individuals in Kazakhstan who encounter suspicious messages or recordings, including users of messaging, telephone, digital banking and online services. These intended groups are preliminary; further usability evaluation is planned. Kazakh and Russian language support is subject to dataset availability and evaluation.

## Expected outcomes

A web application with five pages: Home (fraud news and alerts), Fraud Checker (text and audio input), Results and Recommendations, Learn, and Safety Assistant. The system is designed to integrate a REST API, PostgreSQL, text classification and speech-to-text analysis, with explainable risk indicators and practical guidance.

## Team

| Member | Role | Responsibilities |
|---|---|---|
| Kissami Shakhnaz | ML/NLP and Speech Analysis | Datasets, classification, speech-to-text, ML service and evaluation |
| Nurkhuzhayeva Shinaray | Backend and System Architecture | REST API, PostgreSQL, ML integration, architecture, backend testing, API documentation and GitHub management |
| Botabaeva Saltanat | Frontend, Analytics, QA and Documentation | Five pages, Figma, user research, usability, QA, documentation and YouTrack management |

**Supervisor:** Serek Azamat Galymzhanovich

## Scope and status

- **Scope:** Text and uploaded prerecorded audio analysis. No video analysis, live call monitoring or identity verification.
- **Documentation:** Project proposal, user research, literature review, system and technology comparisons, requirements and UX design are documented.
- **Backend:** Text and audio assessment, Learn, Safety Assistant, news and health endpoints, PostgreSQL migrations, validation, common errors and automated tests are implemented.
- **ML:** Rule-based Russian/Kazakh service, dataset preparation, two evaluated text baselines, speech-to-text wrapper and tests are available. Speech-to-text comparison and final model evaluation are pending.
- **Frontend:** Five pages in Russian and Kazakh are implemented in strict TypeScript and connected to the API.
- **Integration:** Text assessment works end to end. Live audio regression, Docker Compose and full verification are planned.

Fraud risk assessments are indicative and do not constitute definitive proof of fraud.

The full application is planned by 13 February 2027. See the [project calendar](docs/project-management.md#104-milestones).

## Technology stack

| Component | Technology |
|---|---|
| Frontend | HTML, modular CSS, TypeScript |
| UX design | Figma / Figma Make |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ML / speech | Python, FastAPI, scikit-learn, faster-whisper |
| Deployment | Docker Compose (planned full-system startup) |
| Project management | YouTrack and GitHub |

## Links

- [YouTrack project](https://alay-aq.youtrack.cloud)
- [Figma prototype](https://www.figma.com/make/mAZvGzwnixFOTvGZ1eUSVO/Interactive-UX-Prototype-Build)
- [Project documentation](docs/)
- [Project management, milestones and risks](docs/project-management.md)
- [Historical YouTrack task mapping](docs/youtrack-id-migration.md)
- [Existing systems comparison](docs/existing-systems-comparison.md)
- [Technology comparison](docs/technology-comparison.md)
- [ML service documentation](docs/ml-service.md)
- [ML dataset feasibility](docs/ml-datasets-feasibility.md)
- [Data collection protocol](docs/ml-data-collection-protocol.md)
- [AI use log](docs/ai-log.md)
- [Frontend instructions](src/frontend/README.md)
## Run the available components locally

Start the three services separately. On Windows PowerShell use `npm.cmd` instead of `npm`.

### 1. ML service

```bash
cd src/ml
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn service.main:app --port 8000
```

Audio also needs ffmpeg and `requirements-stt.txt`. See the [ML README](src/ml/README.md).

### 2. Backend

Create a PostgreSQL database. Copy `config/.env.example` to `src/backend/.env` and set `DATABASE_URL`.

```bash
cd src/backend
npm ci
npm run migrate
npm run dev
```

Check `http://localhost:3000/api/health`.

### 3. Frontend

Node.js 22 or later is required.

```bash
cd src/frontend
npm ci
npm start
```

Open `http://127.0.0.1:5500/`. See the [frontend README](src/frontend/README.md).

### Testing

| Component | Command |
|---|---|
| ML (`src/ml`) | `python -m pytest tests` |
| Backend (`src/backend`) | `npm test` |
| Frontend (`src/frontend`) | `npm test` |

For API, functional, integration, privacy, usability and ML evaluation, see the [verification plan](docs/verification-plan.md).

## Repository structure

```text
src/backend    REST API, database and integration
src/ml         Text and speech analysis
src/frontend   User interface
docs/          Research, requirements and technical documentation
diagrams/      Editable diagrams and exports
tests/         Test materials
config/        Configuration examples
```

## Workflow

Reference YouTrack issue IDs in commits and pull requests. Merge reviewed changes into `main`. Keep credentials and personal data out of Git.
