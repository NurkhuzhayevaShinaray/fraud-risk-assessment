# 10. Project Management and Risks

## 10.1 Repository

The project uses one [GitHub repository](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment), organised into src/ (backend, ml, frontend), docs/, diagrams/, tests/ and config/. The main branch is the reviewed baseline. New changes should reference the active YouTrack ID and be reviewed through pull requests. Task branches follow the agreed workflow; existing personal branches and historical commits and pull requests are preserved. Submission tags (pre-defense-1, pre-defense-2 and final-pre-defense) are required; their existence and target commits must be verified before they are reported as evidence. No passwords, keys or personal research data may be committed.

## 10.2 YouTrack

The [Alay-Aq YouTrack project](https://alay-aq.youtrack.cloud) uses project key ALQ. There are three confirmed planning versions: V1 (ALQ-20–83, 64 records), V2 (ALQ-84–146, 63 records), and V3 (ALQ-147–214, plus the restored ALQ-36 repository setup task, 69 records based on the saved snapshot and reported restoration). The team reported the restoration and title updates on 16 December 2026. ALQ-1–19 are an unverified historical ID range; their purpose is unknown and they are not counted as another confirmed version. Previous IDs are recorded in current task titles and historical GitHub evidence in issue records. See [Backlog Evolution and Task Traceability](youtrack-id-migration.md) for the complete mapping and limitations.

The original diploma planning document describes 19 planned work items before the first pre-defense, covering proposal development, research, system and technology comparisons, requirements, architecture, UX design, evaluation planning and pre-defense preparation. The earliest confirmed set, ALQ-20–39, contains 20 records including duplicate UX records ALQ-31 and ALQ-32 (19 distinct work items); ALQ-40 is an additional ML feasibility task. This is a plausible explanation of the historical count, not proof of the identities or purpose of ALQ-1–19.

Each actionable task should have one primary assignee, a priority, a deadline, acceptance criteria and evidence. Contributors are recorded through the issue, commits and reviewed pull requests. Task completion requires verification, not merely a historical reference.

## 10.3 Responsibilities

| Team member | Role | Main responsibilities |
|---|---|---|
| Kissami Shakhnaz | ML/NLP and Speech Analysis | Datasets; text classification; speech-to-text; risk assessment method; ML evaluation; ML service and its contract |
| Nurkhuzhayeva Shinaray | Backend and System Architecture | REST API, database, ML integration, architecture and diagrams, technology comparison, requirements specification, backend testing, API documentation, and GitHub repository management. |
| Botabaeva Saltanat | Frontend, Analytics, QA and Documentation | Five application pages and Figma mockups, user research and evidence of relevance, usability testing, quality assurance, project documentation, YouTrack project setup, task assignment, and progress tracking. |
| Serek Azamat Galymzhanovich | Supervisor | Feedback on key deliverables and decisions; review of significant changes at agreed checkpoints |

## 10.4 Milestones

Source: *Alay-Aq Project Calendar Plan (1).docx*, aligned with the 2026–2027 academic calendar. The calendar is preliminary and subject to supervisor agreement. The dates below distinguish university windows from internal YouTrack deadlines. Planned dates and historical references are not evidence of completion.

| # | Milestone | Planned outcomes | Internal acceptance deadline / academic window | YouTrack |
|---|---|---|---|---|
| M1 | First pre-defense | Proposal, research, comparisons, requirements, architecture, UX, verification plan, repository and tracker | 24 Oct 2026 (calendar records the event as completed; archived evidence to be checked) | ALQ-201; remaining foundation work ALQ-36, ALQ-161, ALQ-163, ALQ-174, ALQ-193, ALQ-199, ALQ-200 |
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

Internal dates are taken from the saved V3 YouTrack issue snapshot on 16 December 2026, before the reported title updates and restoration of ALQ-36. The updated ALQ-36 deadline and any subsequent task changes must be verified in the live tracker. The tracker is the operational source for individual deadlines; do not infer actual completion from this table.

### Calendar constraints and November carry-over

- Exam periods: 16–28 Nov 2026 and 15–27 Feb 2027.
- Industrial internship: 9 Mar–1 May 2027; testing and evaluation run alongside it.
- Pre-diploma internship: 3–29 May 2027.
- Final pre-defense: 24–29 May 2027; diploma defense: 31 May–30 Jun 2027.
- The original calendar schedules the v1 JSON contract, PostgreSQL schema, mock ML service and initial language feasibility in November; the saved tracker has December deadlines for ALQ-161, ALQ-166, ALQ-167 and ALQ-175. Revised deadlines do not change the dates of earlier contributions or invalidate existing deliverables. The architecture and preliminary ML research are historical evidence; the implementation and acceptance of each remaining criterion must be checked against its issue, commits, PRs and tests.

- Final supported languages and models depend on data access, feasibility and evaluation. March metrics: Precision, Recall, F1, ROC-AUC and confusion matrix where applicable; WER for transcription. No results are claimed yet.

### Recorded progress before the current revision

The saved 16 December 2026 issue snapshot records ALQ-156, ALQ-157, ALQ-158, ALQ-159, ALQ-160, ALQ-162 and ALQ-164 as Done. ALQ-163, ALQ-174 and ALQ-201 are recorded as ready after review (the original tracker state is `Готово после проверки`). These are recorded tracker states, not an independent re-certification of every criterion. Existing contributions remain part of project history regardless of any revised deadline.

| Work | Historical evidence / current distinction |
|---|---|
| Repository foundation (ALQ-36) | [Initial structure and README](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/4a882e13407b9e9e2e0a42205f9eb6f27c7aab75); initial work exists, README revision and access/tag checks remain. |
| Proposal, literature and relevance (ALQ-156–158) | [Document contributions](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/8b7270a886242eaa90cdb3807e29f7250a5c7ef3); current Done states preserved. |
| Requirements, architecture and verification (ALQ-160, 161, 193, 199, 200) | [Initial technical documents](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/bb4029cc90a662665ce5942f255fd117d07feaee); subsequent contract, exports and review criteria are separate work. |
| UX (ALQ-162) | [UX documentation](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/14c09735425ae2e57613c451c7186a111f5cbe35) and [mockups](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/99a576b21a83cfd06aa5a1a82ef7954dfe048c26); Done state preserved, prototype handoff review tracked separately. |
| Backend (ALQ-164, 165) | [Merged skeleton PR #1](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/1); [configuration PR #2](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/2) is open as last checked. |
| ML (ALQ-174–176) | [Dataset comparison](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/1b56292129c16a3b9947b33de48d8a3fac626588) and [preprocessing PR #3](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/pull/3); research and sample code are contributions, not proof of final trained model performance. |
| Frontend (ALQ-183) | [Runnable shell](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/829b0c28124ffef64c32e932c7361c18007d9322); initial implementation exists, remaining acceptance criteria require verification. |

Historical commit dates and review states must be retained; no completion date is inferred from a planned deadline.

### Supervisor feedback

Supervisor feedback (reported by the team): “Хорошо написано” (“Well written”). No specific corrections were mentioned in this feedback. The date and original message link have not been supplied.

## 10.5 Risks

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| R1 | Reliable processing is not available for Kazakh or Russian text and audio | High | High | Language feasibility check early; document supported languages; do not present unsupported languages as completed | ML |
| R2 | Speech-to-text quality is too low for useful analysis | Medium | High | Compare existing models on sample recordings; restrict formats and duration; report word error rate | ML |
| R3 | The ML service is late or its interface changes | Medium | High | Agree the JSON contract now; develop against a mock service; version the contract | Backend and ML |
| R4 | Audio processing takes too long for a normal request | Medium | Medium | Timeouts and clear errors; asynchronous job endpoint (GET /api/analyze/jobs/:id) if needed | Backend |
| R5 | Lack of suitable labelled data | Medium | High | Use public datasets; document dataset limitations; evaluate only where labelled data exist | ML |
| R6 | Uploaded recordings or messages expose personal data | Low | High | Temporary storage with deletion; no sensitive content in logs or database; synthetic test data only | Backend |
| R7 | News sources are unreliable or restrict automated use | Medium | Low | Use a small number of verified sources; allow manual news entries; treat automatic collection as optional | Backend |
| R8 | Scope grows beyond the available time | Medium | Medium | Keep the exclusions in the proposal; prioritise Must requirements; review scope at each milestone | All |
| R9 | Work is concentrated at the end and contributions are not traceable | Medium | Medium | YouTrack tasks with owners; small commits with task IDs; pull request reviews | All |

## 10.6 Dependencies

| Dependency | Description |
|---|---|
| Backend on ML | The text and audio endpoints need the ML service or its mock; the contract in Section 7.6 must be agreed first |
| Frontend on backend | The pages need the API contract and example responses; the backend provides a mock-friendly contract and sample data |
| ML on data | Model selection and evaluation depend on the datasets and their licences |
| Everyone on requirements | The requirements in Section 6 define the acceptance criteria for all components |
| Delivery on environment | A shared Docker Compose set-up is needed to run and test the full system |
