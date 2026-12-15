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

## Scope and status (16 December 2026)

- Scope: text and uploaded prerecorded audio; no video analysis or identity verification. Risk estimates are indicative, not definitive.
- Foundation: project proposal, user research, literature review, system and technology comparisons, and UX flows and mockups are recorded as complete (ALQ-156–160, ALQ-162).
- Backend: the Express/TypeScript skeleton and health endpoint are merged. Configuration and common error handling are under review in [PR #2](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/2).
- Frontend: a runnable HTML/CSS/JavaScript shell with five routes and an initial Home layout exists in the `Saltanat` branch. Other pages are placeholders; verified news and real API integration remain outstanding.
- ML: preliminary research and data preparation are available; [PR #3](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/3) contains the sample preprocessing and splitting pipeline. Model training and evaluation remain in development.
- Full application integration, Docker Compose and evaluation are planned.

The full application is planned by 13 February 2027. See the [project calendar](docs/project-management.md#104-milestones).

## Technology stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| UX design | Figma / Figma Make |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL (planned integration) |
| ML / speech | Python, candidate NLP and speech-to-text methods (final selection pending evaluation) |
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

## Run the available components locally

Run the available components separately.

### Backend skeleton (main)

With Node.js and npm installed, from the repository root:

```powershell
cd src/backend
npm.cmd ci
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000/api/health`. Expected response: `{"status":"ok"}`. The current skeleton defaults to port 3000 and does not require a running database or ML service for this check. On macOS/Linux use `npm` instead of `npm.cmd`. Configuration examples are in `config/.env.example`; keep real secrets out of Git.

### Frontend shell (Saltanat branch, until merged)

With Python 3 installed, run from the repository root:

```powershell
python -m http.server 5500 --bind 127.0.0.1 --directory src/frontend
```

Open `http://127.0.0.1:5500/`. Check navigation, mobile layout and browser console. The shell does not send content to an analysis API. See [frontend instructions on the Saltanat branch](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/blob/Saltanat/src/frontend/README.md). Stop either local server with Ctrl+C.

### Testing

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
