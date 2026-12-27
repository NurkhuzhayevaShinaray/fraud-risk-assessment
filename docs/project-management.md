# 10. Project Management and Risks

## 10.1 Repository

The project uses one [GitHub repository](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment), organised into src/, docs/, diagrams/, tests/ and config/.

The main branch contains reviewed changes. Commits and pull requests reference relevant YouTrack issue IDs.

The PA1 submission will be identified by the Git tag `pa1`, created on the final reviewed commit. Diploma project milestones use separate pre-defense tags.

Credentials and identifiable personal data must not be committed to the repository.

## 10.2 YouTrack

The [Alay-Aq YouTrack project](https://alay-aq.youtrack.cloud) uses project key ALQ. Its three planning versions are V1 (ALQ-20–83, 64 records), V2 (ALQ-84–146, 63 records), and V3 (ALQ-147–214 and restored ALQ-36, 69 records as of 16 December 2026). See the [backlog history and task mapping](youtrack-id-migration.md).

The original plan defined 19 foundation work items covering proposal development, research, comparisons, requirements, architecture, UX, evaluation and pre-defense preparation. ALQ-20–39 contain 20 records representing 19 distinct work items (duplicate pair ALQ-31/32); ALQ-40 adds ML feasibility. The original ALQ-1–19 records are unavailable.

Each work item has an assignee, priority, deadline and acceptance criteria. Contributions are tracked in YouTrack, Git commits and pull requests.

## 10.3 Responsibilities

| Team member | Role | Main responsibilities |
|---|---|---|
| Kissami Shakhnaz | ML/NLP and Speech Analysis | Datasets; text classification; speech-to-text; risk assessment method; ML evaluation; ML service and its contract |
| Nurkhuzhayeva Shinaray | Backend and System Architecture | REST API, database, ML integration, architecture and diagrams, technology comparison, requirements specification, backend testing, API documentation, and GitHub repository management. |
| Botabaeva Saltanat | Frontend, Analytics, QA and Documentation | Five application pages and Figma mockups, user research and evidence of relevance, usability testing, quality assurance, project documentation, YouTrack project setup, task assignment, and progress tracking. |
| Serek Azamat Galymzhanovich | Supervisor | Feedback on key deliverables and decisions; review of significant changes at agreed checkpoints |

## 10.4 Milestones

The preliminary project calendar is aligned with the 2026–2027 academic calendar and subject to supervisor agreement. The following calendar describes the full diploma project
schedule. The separate 10-week Capstone Project plan is
defined in the [Project Charter](proposal.md#112-project-charter).

Preliminary implementation and evaluation are included in
the Capstone Project, while extended testing, final
evaluation and thesis preparation continue according
to the diploma project calendar.

| # | Milestone | Planned outcomes | Internal acceptance deadline / academic window | YouTrack |
|---|---|---|---|---|
| M1 | First pre-defense | Proposal, research, comparisons, requirements, architecture, UX, verification plan, repository and tracker | 24 Oct 2026 | ALQ-201; remaining foundation work ALQ-36, ALQ-161, ALQ-163, ALQ-174, ALQ-193, ALQ-199, ALQ-200 |
| M2 | Mocked ML prototype | December API prototype, database and mock service, initial tests; Home, Checker, Learn; baseline and STT experiments | 31 Dec 2026 | ALQ-202 |
| M3 | Real ML integration | Text/audio end-to-end, secure upload, Results and Safety Assistant | 31 Jan 2027 | ALQ-203 |
| M4 | Full application | All pages and APIs, Docker Compose and startup instructions | Internal delivery 10 Feb; acceptance by 13 Feb 2027 | ALQ-192, ALQ-204 |
| — | February progress report | Review full application and remaining work | 28 Feb 2027 | ALQ-205 |
| M5 | Testing and evaluation | Execute at least 20 documented test cases; usability with at least five users; ML and speech evaluation | 31 Mar 2027 | ALQ-206 |
| — | Refinement and documentation | Defect fixes, final model evaluation and reproducibility, thesis draft and limitations | 30 Apr 2027 | ALQ-210 |
| M6 | Final pre-defense | Complete system demonstration, documentation, limitations and feedback | 24–29 May 2027; acceptance 29 May | ALQ-212, ALQ-213 |
| — | Diploma defense | Final presentation and report, rehearsal and archive | 31 May–30 Jun 2027; final deadline 30 Jun | ALQ-214 |

### Monthly plan and workstream alignment

| Period | Frontend / QA | Backend | ML | Coordination / evidence |
|---|---|---|---|---|
| Oct–Nov 2026 | Research, Figma and verification planning | Architecture, repository, planned API contract, PostgreSQL and mock service | Literature, scope, candidate data and language feasibility | First pre-defense on 24 Oct; archive evidence and follow up unresolved work |
| Dec 2026 | Frontend shell (17 Dec), Home (21 Dec), Checker (26 Dec), Learn (30 Dec) | Contract (16 Dec), configuration (18 Dec), DB (20 Dec), mock text API (23 Dec), content APIs (27 Dec), initial API tests (30 Dec) | Protocol (16 Dec), datasets (19 Dec), splits (22 Dec), baselines (26 Dec), STT candidates (30 Dec) | Calendar/roles/risks (18 Dec), M2 report (31 Dec) |
| Jan 2027 | Results (10 Jan), Assistant (17 Jan), real text (23 Jan), real audio (30 Jan) | Secure audio (17 Jan), real text (21 Jan), real audio (27 Jan) | Real text service (17 Jan), speech/audio service (23 Jan) | Architecture export repair (8 Jan), M3 report (31 Jan) |
| Feb 2027 | Content/API integration (5 Feb) | API resilience (5 Feb), full application/Compose (10 Feb, shared) | Integration support | M4 acceptance (13 Feb), report (28 Feb) |
| Mar 2027 | Functional/integration tests (21 Mar), usability (28 Mar) | API/privacy tests (20 Mar) | Held-out evaluation (23 Mar) | M5 report (31 Mar) |
| Apr 2027 | UI fixes/regression (24 Apr), frontend/QA/user docs (29 Apr) | Defects/performance (18 Apr), backend/deployment docs (25 Apr) | Reproducibility (16 Apr), ML chapter (25 Apr) | Release candidate and report (30 Apr) |
| May–Jun 2027 | Final demo and supporting material | Runnable release and deployment checks | Evaluation evidence and limitations | Thesis/presentation (16 May), runnable submission (23 May), pre-defense (24–29 May), defense window (31 May–30 Jun) |

Internal deadlines follow the V3 YouTrack plan as of 16 December 2026.

### Calendar constraints and schedule adjustments

- Exam periods: 16–28 Nov 2026 and 15–27 Feb 2027.
- Industrial internship: 9 Mar–1 May 2027; testing and evaluation run alongside it.
- Pre-diploma internship: 3–29 May 2027.
- Final pre-defense: 24–29 May 2027; diploma defense: 31 May–30 Jun 2027.
- The JSON contract, PostgreSQL schema, mock ML service and initial language feasibility were scheduled for November and rescheduled to December (ALQ-161, ALQ-166, ALQ-167, ALQ-175).

- Final supported languages and models depend on data access, feasibility and evaluation. March metrics: Precision, Recall, F1, ROC-AUC and confusion matrix where applicable; WER for transcription.

### Recorded progress

As of 16 December 2026, ALQ-156–160, ALQ-162 and ALQ-164 are recorded as Done; ALQ-163, ALQ-174 and ALQ-201 are recorded as ready after review.

| Work | Deliverables and evidence |
|---|---|
| Repository foundation (ALQ-36) | [Initial structure and README](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/4a882e13407b9e9e2e0a42205f9eb6f27c7aab75); [documentation update](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/a2b143b7577ce7289cbc7b15f61792691a7e356d). |
| Proposal, literature and relevance (ALQ-156–158) | [Document contributions](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/8b7270a886242eaa90cdb3807e29f7250a5c7ef3). |
| Requirements, architecture and verification (ALQ-160, 161, 193, 199, 200) | [Initial technical documents](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/bb4029cc90a662665ce5942f255fd117d07feaee). |
| UX (ALQ-162) | [UX documentation](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/14c09735425ae2e57613c451c7186a111f5cbe35) and [mockups](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/99a576b21a83cfd06aa5a1a82ef7954dfe048c26). |
| Backend (ALQ-164, 165) | [Merged skeleton PR #1](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/1); [configuration PR #2](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/2) (open). |
| ML (ALQ-174–176) | [Dataset comparison](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/1b56292129c16a3b9947b33de48d8a3fac626588) and [preprocessing PR #3](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/3); preliminary research and data preparation. |
| Frontend (ALQ-183) | [Runnable shell](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/829b0c28124ffef64c32e932c7361c18007d9322). |

### Supervisor Feedback

The supervisor provided positive feedback on the project documentation.

## 10.5 Risks

P and I use a five-point scale (Low = 1, Medium = 3, High = 5). Exposure is P × I. The cost estimate is the extra effort if the risk occurs plus direct spending with existing equipment and free resources. Total contingency: 18–36 h.

| ID | Risk and description | P | I | P × I | Cost estimate | Response | Owner |
|---|---|---|---|---|---|---|---|
| R1 | Insufficient language support: Kazakh or Russian results are too weak to present as supported | 5 | 5 | 25 | 4–6 h; 0 KZT | Evaluate languages separately; do not present unsupported languages as completed | Shakhnaz |
| R2 | Low speech-to-text accuracy: wrong transcripts hide fraud indicators | 3 | 5 | 15 | 2–5 h; 0 KZT | Compare models with reference transcripts and WER | Shakhnaz |
| R3 | ML service delay or interface change blocks integration | 3 | 5 | 15 | 2–4 h; 0 KZT | Version the contract; mock service; integration tests | Shinaray, Shakhnaz |
| R4 | Slow audio processing: requests exceed the timeout | 3 | 3 | 9 | 2–4 h; 0 KZT | Enforce limits; measure latency; asynchronous job if needed | Shinaray |
| R5 | Insufficient labelled data: metrics are not representative | 3 | 5 | 15 | 2–5 h; 0 KZT | Public data with recorded licences; limit claims | Shakhnaz |
| R6 | Personal data exposure through logs or temporary files | 1 | 5 | 5 | 3–5 h; 0 KZT | Validation, cleanup and safe logging | Shinaray |
| R7 | Unreliable news sources or usage restrictions | 3 | 1 | 3 | 1–3 h; 0 KZT | Verified sources and curated entries | Shinaray |
| R8 | Scope expansion: optional features delay Must requirements | 3 | 3 | 9 | 1–2 h; 0 KZT | Prioritize Must requirements; review scope at milestones | All |
| R9 | Late work or poor contribution traceability | 3 | 3 | 9 | 1–2 h; 0 KZT | Task owners, small commits with task IDs, pull request reviews | All |

## 10.6 Dependencies

| Dependency | Description |
|---|---|
| Backend on ML | The text and audio endpoints need the ML service or its mock; the contract in Section 7.6 must be agreed first |
| Frontend on backend | The pages need the API contract and example responses; the backend provides a mock-friendly contract and sample data |
| ML on data | Model selection and evaluation depend on the datasets and their licences |
| Everyone on requirements | The requirements in Section 6 define the acceptance criteria for all components |
| Delivery on environment | A shared Docker Compose set-up is needed to run and test the full system |
