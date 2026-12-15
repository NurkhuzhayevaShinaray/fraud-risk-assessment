# YouTrack backlog evolution and historical task mapping

**Project:** Alay-Aq | **Record date:** 16 December 2026

## Backlog versions

| Version | Issue IDs | Records | Meaning |
|---|---|---:|---|
| V1 | ALQ-20–83 | 64 | First confirmed backlog, including foundation and later development planning. |
| V2 | ALQ-84–146 | 63 | Intermediate calendar-aligned backlog. |
| V3 | ALQ-147–214; restored ALQ-36 | 69 | Current backlog: 9 grouping issues, 59 work items, and the restored repository task. Count based on the saved snapshot plus the reported restoration. |

ALQ-1–19 are an unverified historical ID range, not a fourth confirmed version. Their original records and purpose are unavailable.

The version labels are retrospective planning labels, not software releases. V1 and V2 issue IDs were preserved in current titles through a migration; old GitHub commits, branches and pull requests are not rewritten. The team reported the title update and restoration of ALQ-36 on 16 December. No live issue audit is implied by this document.

## Interpretation

The historical planning document records 19 planned work items. ALQ-20–39 contain 20 records including one duplicate pair, ALQ-31/32, making 19 distinct work items; the match is plausible but does not establish the contents of ALQ-1–19.

The table is a semantic mapping of documented work, not a one-to-one recovery of deleted issue records. Several old tasks can contribute to a current task, and one old task can map to multiple current tasks. In particular, ALQ-36 is restored as the primary repository/README task; its references on ALQ-164 and ALQ-192 are earlier partial migration links, not evidence of completed backend or Docker work. ALQ-97 and ALQ-116 are covered by the restored ALQ-36; their old records remain historical. ALQ-31 and ALQ-32 are duplicate UX records. New work should use the active issue ID. Historical references do not prove task completion.

Sources: V1 issue backup, V2 deleted-items list supplied by the team, V3 snapshot and title migration plan, and the team's report of the latest changes. The original ALQ-1–19 records are unavailable in these sources. The initial GitHub merge references DIP-1; it is not established that DIP-1 equals ALQ-1.

## Historical mapping: V1 → V3 and V2 → V3

V1 titles match the preserved issue backup. V2 labels describe the recorded work and may be normalized rather than verbatim deleted-issue titles. The correspondences are semantic, not proof of exact issue identity or acceptance.

| Version | Historical ID | Historical work item (V1 original / V2 descriptive label) | V3 issue(s) |
|---|---|---|---|
| V1 | ALQ-20 | Prepare project proposal and scope | ALQ-156 |
| V1 | ALQ-21 | Conduct user interviews and document findings | ALQ-157 |
| V1 | ALQ-22 | Analyse Google Forms survey responses | ALQ-157 |
| V1 | ALQ-23 | Complete the literature review | ALQ-158 |
| V1 | ALQ-24 | Compare existing fraud detection systems | ALQ-159 |
| V1 | ALQ-25 | Document technology selection and alternatives | ALQ-160 |
| V1 | ALQ-26 | Finalise functional and non-functional requirements | ALQ-161 |
| V1 | ALQ-27 | Prepare system context and use case diagrams | ALQ-199 |
| V1 | ALQ-28 | Prepare component diagram and architecture description | ALQ-199 |
| V1 | ALQ-29 | Document preliminary API and database design | ALQ-161 |
| V1 | ALQ-30 | Complete the interactive Figma prototype | ALQ-163 |
| V1 | ALQ-31 | Document UX flows and interface mockups | ALQ-162 |
| V1 | ALQ-32 | Document UX flows and interface mockups | ALQ-162 |
| V1 | ALQ-33 | Prepare the application testing and evaluation plan | ALQ-193 |
| V1 | ALQ-34 | Prepare ML and speech evaluation plan | ALQ-174 |
| V1 | ALQ-35 | Compare datasets and define fraud detection scope | ALQ-174, ALQ-175 |
| V1 | ALQ-36 | Prepare Git repository structure and README | ALQ-36, ALQ-164, ALQ-192 |
| V1 | ALQ-37 | Document milestones, risks and dependencies | ALQ-200 |
| V1 | ALQ-38 | Collect and address supervisor feedback | ALQ-200 |
| V1 | ALQ-39 | Prepare the first pre-defense submission | ALQ-201 |
| V1 | ALQ-40 | Prepare ML Feasibility Report | ALQ-174 |
| V1 | ALQ-41 | F01 — Initialize frontend application | ALQ-183 |
| V1 | ALQ-42 | F02 — Implement Home page and news UI | ALQ-184 |
| V1 | ALQ-43 | F03 — Implement text checker and mock results | ALQ-185 |
| V1 | ALQ-44 | F04 — Connect real text assessment and results | ALQ-187, ALQ-189 |
| V1 | ALQ-45 | F05 — Implement audio upload interface | ALQ-185 |
| V1 | ALQ-46 | F06 — Integrate audio results end to end | ALQ-190 |
| V1 | ALQ-47 | F07 — Implement Learn page | ALQ-186 |
| V1 | ALQ-48 | F08 — Implement Safety Assistant | ALQ-188 |
| V1 | ALQ-49 | F09 — Finish page integration and UI consistency | ALQ-191, ALQ-192 |
| V1 | ALQ-50 | F10 — Execute functional and usability tests | ALQ-195, ALQ-196 |
| V1 | ALQ-51 | F11 — Run regression and requirements traceability | ALQ-198 |
| V1 | ALQ-52 | F12 — Prepare frontend and QA documentation | ALQ-209 |
| V1 | ALQ-53 | B01 — Initialize backend and development environment | ALQ-164, ALQ-165 |
| V1 | ALQ-54 | B02 — Implement database schema and migrations | ALQ-166 |
| V1 | ALQ-55 | B03 — Implement news API and curated source data | ALQ-168 |
| V1 | ALQ-56 | B04 — Implement text endpoint with mock ML | ALQ-167 |
| V1 | ALQ-57 | B05 — Integrate real text ML service and recommendations | ALQ-171 |
| V1 | ALQ-58 | B06 — Implement secure audio upload and cleanup | ALQ-170 |
| V1 | ALQ-59 | B07 — Integrate real audio ML service | ALQ-172 |
| V1 | ALQ-60 | B08 — Implement Learn and Safety Assistant APIs | ALQ-168 |
| V1 | ALQ-61 | B09 — Finalize API contract, privacy and resilience | ALQ-173 |
| V1 | ALQ-62 | B10 — Execute automated API and privacy tests | ALQ-169, ALQ-194 |
| V1 | ALQ-63 | B11 — Measure API performance and resolve defects | ALQ-194, ALQ-197 |
| V1 | ALQ-64 | B12 — Finalize backend and deployment documentation | ALQ-207 |
| V1 | ALQ-65 | M01 — Complete language and dataset feasibility experiments | ALQ-175, ALQ-178 |
| V1 | ALQ-66 | M02 — Build reproducible text baseline | ALQ-176, ALQ-177 |
| V1 | ALQ-67 | M03 — Expose real text inference service | ALQ-179 |
| V1 | ALQ-68 | M04 — Implement speech-to-text and transcript analysis | ALQ-178, ALQ-180 |
| V1 | ALQ-69 | M05 — Expose real audio inference service | ALQ-180 |
| V1 | ALQ-70 | M06 — Evaluate text and speech models | ALQ-181 |
| V1 | ALQ-71 | M07 — Finalize model selection and reproducibility | ALQ-182 |
| V1 | ALQ-72 | M08 — Write ML implementation and experiment report | ALQ-182, ALQ-208 |
| V1 | ALQ-73 | P01 — Set up calendar tracking and development backlog | ALQ-200 |
| V1 | ALQ-74 | P02 — Approve shared API contract and scope with team | ALQ-161 |
| V1 | ALQ-75 | P03 — Review December milestone and progress report | ALQ-202 |
| V1 | ALQ-76 | P04 — Accept text MVP and January report | ALQ-203 |
| V1 | ALQ-77 | P05 — Review February audio preparation and progress report | ALQ-204 |
| V1 | ALQ-78 | P06 — Accept full application and March report | ALQ-206 |
| V1 | ALQ-79 | P07 — Freeze core functionality and compile evaluation report | ALQ-210 |
| V1 | ALQ-80 | P08 — Finalize thesis and prepare defense materials | ALQ-211 |
| V1 | ALQ-81 | P09 — Prepare final pre-defense submission | ALQ-212 |
| V1 | ALQ-82 | P10 — Record pre-defense feedback and assign fixes | ALQ-213 |
| V1 | ALQ-83 | P11 — Complete final defense and archive evidence | ALQ-214 |
| V2 | ALQ-84 | Document project proposal and text/audio scope | ALQ-156 |
| V2 | ALQ-85 | Document exploratory user interviews | ALQ-157 |
| V2 | ALQ-86 | Analyze consenting questionnaire responses | ALQ-157 |
| V2 | ALQ-87 | Write literature review and comparison matrices | ALQ-158 |
| V2 | ALQ-88 | Compare existing fraud detection systems in thesis | ALQ-159 |
| V2 | ALQ-89 | Compare backend and integration technologies | ALQ-160 |
| V2 | ALQ-90 | Draft functional and non-functional requirements | ALQ-161 |
| V2 | ALQ-91 | Document five UX mockups and six user flows | ALQ-162 |
| V2 | ALQ-92 | Verify interactive Figma prototype | ALQ-163 |
| V2 | ALQ-93 | Complete architecture diagrams and correct image exports | ALQ-199 |
| V2 | ALQ-94 | Draft API and database architecture | ALQ-161 |
| V2 | ALQ-95 | Complete verification plan for frontend, API and usability | ALQ-193 |
| V2 | ALQ-96 | Review ML dataset comparison and evaluation protocol | ALQ-174 |
| V2 | ALQ-97 | Create shared repository and development directory structure | ALQ-36 |
| V2 | ALQ-98 | Record first pre-defense evidence and supervisor feedback | ALQ-201 |
| V2 | ALQ-99 | Publish calendar and synchronize repository management documentation | ALQ-200 |
| V2 | ALQ-100 | Agree version 1 backend–ML JSON contract | ALQ-161 |
| V2 | ALQ-101 | Set up PostgreSQL schema and seed content | ALQ-166 |
| V2 | ALQ-102 | Prepare mock ML HTTP service | ALQ-167 |
| V2 | ALQ-103 | Select candidate datasets and start Kazakh/Russian feasibility | ALQ-175 |
| V2 | ALQ-104 | Implement Express TypeScript skeleton and health endpoint | ALQ-164 |
| V2 | ALQ-105 | Complete backend environment, logging and common error format | ALQ-165 |
| V2 | ALQ-106 | Implement text analysis endpoint with mock ML | ALQ-167 |
| V2 | ALQ-107 | Implement Learn and Safety Assistant endpoints | ALQ-168 |
| V2 | ALQ-108 | Add initial automated API tests and curated news endpoint | ALQ-168, ALQ-169 |
| V2 | ALQ-109 | Prepare reproducible text datasets and splits | ALQ-176 |
| V2 | ALQ-110 | Train and compare rule-based and TF-IDF logistic regression baselines | ALQ-177 |
| V2 | ALQ-111 | Compare speech-to-text candidates on sample recordings | ALQ-178 |
| V2 | ALQ-112 | Initialize runnable frontend and shared navigation | ALQ-183 |
| V2 | ALQ-113 | Implement Home page | ALQ-184 |
| V2 | ALQ-114 | Implement Fraud Checker text and audio interface | ALQ-185 |
| V2 | ALQ-115 | Implement Learn page | ALQ-186 |
| V2 | ALQ-116 | Clean README and synchronize project documentation | ALQ-36 |
| V2 | ALQ-117 | Review December M2 and submit progress report | ALQ-202 |
| V2 | ALQ-118 | Expose real text ML inference service | ALQ-179 |
| V2 | ALQ-119 | Implement speech transcription and transcript analysis | ALQ-180 |
| V2 | ALQ-120 | Expose real audio inference service | ALQ-180 |
| V2 | ALQ-121 | Implement secure audio upload and temporary cleanup | ALQ-170 |
| V2 | ALQ-122 | Integrate real text service into backend | ALQ-171 |
| V2 | ALQ-123 | Integrate real audio service into backend | ALQ-172 |
| V2 | ALQ-124 | Implement Results and Recommendations page | ALQ-187 |
| V2 | ALQ-125 | Implement Safety Assistant page | ALQ-188 |
| V2 | ALQ-126 | Connect real text and audio analysis end to end | ALQ-189, ALQ-190 |
| V2 | ALQ-127 | Accept January M3 and submit progress report | ALQ-203 |
| V2 | ALQ-128 | Finalize APIs, privacy and resilience | ALQ-173 |
| V2 | ALQ-129 | Set up Docker Compose and startup documentation | ALQ-192 |
| V2 | ALQ-130 | Complete frontend integration and UI consistency | ALQ-191, ALQ-192 |
| V2 | ALQ-131 | Accept complete application M4 before exams | ALQ-204 |
| V2 | ALQ-132 | Submit February progress report | ALQ-205 |
| V2 | ALQ-133 | Execute automated API and privacy tests | ALQ-194 |
| V2 | ALQ-134 | Evaluate text and speech models | ALQ-181 |
| V2 | ALQ-135 | Execute functional, integration and usability tests | ALQ-195, ALQ-196 |
| V2 | ALQ-136 | Review March M5 testing and progress report | ALQ-206 |
| V2 | ALQ-137 | Fix backend defects and measure API performance | ALQ-197 |
| V2 | ALQ-138 | Finalize model evaluation and reproducibility | ALQ-182, ALQ-208 |
| V2 | ALQ-139 | Fix frontend defects and run regression | ALQ-198 |
| V2 | ALQ-140 | Write backend and deployment documentation | ALQ-207 |
| V2 | ALQ-141 | Write frontend, QA and user documentation | ALQ-209 |
| V2 | ALQ-142 | Compile final documentation draft and April progress report | ALQ-210 |
| V2 | ALQ-143 | Finalize thesis and prepare defense materials | ALQ-211 |
| V2 | ALQ-144 | Prepare runnable pre-defense submission | ALQ-212 |
| V2 | ALQ-145 | Demonstrate final pre-defense and record feedback | ALQ-213 |
| V2 | ALQ-146 | Rehearse and complete diploma defense | ALQ-214 |

## V3 — current backlog index

The 68 original V3 entries below use the base titles and states from the saved 16 December 2026 snapshot (before the reported title suffix updates). The separate restored ALQ-36 row uses the team-reported state. Historical links are semantic mappings; the index is not a live tracker export. Grouping issues have no direct legacy work-item mapping.

| V3 issue | Base title | V1 references | V2 references | Recorded state |
|---|---|---|---|---|
| ALQ-147 | [Epic] Research & requirements | — | — | В работе |
| ALQ-148 | [Epic] UX design | — | — | В работе |
| ALQ-149 | [Epic] Frontend implementation | — | — | To do |
| ALQ-150 | [Epic] Backend & data | — | — | В работе |
| ALQ-151 | [Epic] Machine learning & speech | — | — | В работе |
| ALQ-152 | [Epic] System integration | — | — | To do |
| ALQ-153 | [Epic] Verification & evaluation | — | — | В работе |
| ALQ-154 | [Epic] Milestones & reporting | — | — | В работе |
| ALQ-155 | [Epic] Documentation & defense | — | — | В работе |
| ALQ-156 | Document problem, users and project scope | ALQ-20 | ALQ-84 | Done |
| ALQ-157 | Analyse interviews and questionnaire | ALQ-21, ALQ-22 | ALQ-85, ALQ-86 | Done |
| ALQ-158 | Complete literature review | ALQ-23 | ALQ-87 | Done |
| ALQ-159 | Compare existing fraud-assessment solutions | ALQ-24 | ALQ-88 | Done |
| ALQ-160 | Justify technology choices | ALQ-25 | ALQ-89 | Done |
| ALQ-161 | Finalize requirements and shared API contract v1 | ALQ-26, ALQ-29, ALQ-74 | ALQ-90, ALQ-94, ALQ-100 | В работе |
| ALQ-162 | Document UX flows and five page mockups | ALQ-31, ALQ-32 | ALQ-91 | Done |
| ALQ-163 | Verify interactive prototype and handoff | ALQ-30 | ALQ-92 | Готово после проверки |
| ALQ-164 | Create Express/TypeScript backend skeleton | ALQ-36, ALQ-53 | ALQ-104 | Done |
| ALQ-165 | Complete backend configuration and error handling | ALQ-53 | ALQ-105 | В работе |
| ALQ-166 | Implement PostgreSQL schema and seed content | ALQ-54 | ALQ-101 | To do |
| ALQ-167 | Implement mock ML adapter and text assessment API | ALQ-56 | ALQ-102, ALQ-106 | To do |
| ALQ-168 | Implement Learn, Safety Assistant and news APIs | ALQ-55, ALQ-60 | ALQ-107, ALQ-108 | To do |
| ALQ-169 | Verify backend prototype with automated API tests | ALQ-62 | ALQ-108 | To do |
| ALQ-170 | Implement secure audio upload and cleanup | ALQ-58 | ALQ-121 | To do |
| ALQ-171 | Connect real text ML inference to backend | ALQ-57 | ALQ-122 | To do |
| ALQ-172 | Connect real audio inference to backend | ALQ-59 | ALQ-123 | To do |
| ALQ-173 | Finalize API contract and resilience | ALQ-61 | ALQ-128 | To do |
| ALQ-174 | Review ML evaluation protocol and fraud scope | ALQ-34, ALQ-35, ALQ-40 | ALQ-96 | Готово после проверки |
| ALQ-175 | Confirm usable datasets and language feasibility | ALQ-35, ALQ-65 | ALQ-103 | В работе |
| ALQ-176 | Prepare reproducible datasets and splits | ALQ-66 | ALQ-109 | В работе |
| ALQ-177 | Compare rule-based and TF-IDF text baselines | ALQ-66 | ALQ-110 | To do |
| ALQ-178 | Compare speech-to-text candidates | ALQ-65, ALQ-68 | ALQ-111 | To do |
| ALQ-179 | Deliver real text inference service | ALQ-67 | ALQ-118 | To do |
| ALQ-180 | Deliver speech-to-text and audio risk inference | ALQ-68, ALQ-69 | ALQ-119, ALQ-120 | To do |
| ALQ-181 | Evaluate text and speech on held-out data | ALQ-70 | ALQ-134 | To do |
| ALQ-182 | Finalize model and reproducibility package | ALQ-71, ALQ-72 | ALQ-138 | To do |
| ALQ-183 | Initialize frontend shell and shared UI | ALQ-41 | ALQ-112 | В работе |
| ALQ-184 | Implement Home page and news section | ALQ-42 | ALQ-113 | To do |
| ALQ-185 | Implement Fraud Checker text and audio input UI | ALQ-43, ALQ-45 | ALQ-114 | To do |
| ALQ-186 | Implement Learn page | ALQ-47 | ALQ-115 | To do |
| ALQ-187 | Implement Results and Recommendations page | ALQ-44 | ALQ-124 | To do |
| ALQ-188 | Implement Safety Assistant page | ALQ-48 | ALQ-125 | To do |
| ALQ-189 | Integrate real text workflow | ALQ-44 | ALQ-126 | To do |
| ALQ-190 | Integrate real uploaded audio workflow | ALQ-46 | ALQ-126 | To do |
| ALQ-191 | Connect Home, Learn and Safety Assistant to real APIs | ALQ-49 | ALQ-130 | To do |
| ALQ-192 | Deliver full application and Docker Compose startup | ALQ-36, ALQ-49 | ALQ-129, ALQ-130 | To do |
| ALQ-193 | Complete application verification plan | ALQ-33 | ALQ-95 | В работе |
| ALQ-194 | Execute automated API, privacy and resilience suite | ALQ-62, ALQ-63 | ALQ-133 | To do |
| ALQ-195 | Execute frontend and end-to-end functional tests | ALQ-50 | ALQ-135 | To do |
| ALQ-196 | Conduct usability study with at least five users | ALQ-50 | ALQ-135 | To do |
| ALQ-197 | Resolve backend defects and measure performance | ALQ-63 | ALQ-137 | To do |
| ALQ-198 | Resolve UI defects and run regression | ALQ-51 | ALQ-139 | To do |
| ALQ-199 | Repair and finalize architecture diagrams | ALQ-27, ALQ-28 | ALQ-93 | В работе |
| ALQ-200 | Publish replanned calendar, roles and risk register | ALQ-37, ALQ-38, ALQ-73 | ALQ-99 | В работе |
| ALQ-201 | Archive first pre-defense materials and repository research | ALQ-39 | ALQ-98 | Готово после проверки |
| ALQ-202 | M2 — Accept December prototype and submit progress report | ALQ-75 | ALQ-117 | To do |
| ALQ-203 | M3 — Accept real text/audio integration and January report | ALQ-76 | ALQ-127 | To do |
| ALQ-204 | M4 — Accept complete application before exams | ALQ-77 | ALQ-131 | To do |
| ALQ-205 | Submit February progress report | — | ALQ-132 | To do |
| ALQ-206 | M5 — Review March evaluation and progress report | ALQ-78 | ALQ-136 | To do |
| ALQ-207 | Document backend, architecture and deployment | ALQ-64 | ALQ-140 | To do |
| ALQ-208 | Write ML implementation and evaluation chapter | ALQ-72 | ALQ-138 | To do |
| ALQ-209 | Write frontend, testing and user guide chapters | ALQ-52 | ALQ-141 | To do |
| ALQ-210 | Accept release candidate and April report | ALQ-79 | ALQ-142 | To do |
| ALQ-211 | Assemble final thesis and defense presentation | ALQ-80 | ALQ-143 | To do |
| ALQ-212 | Prepare runnable pre-defense release and rehearse demo | ALQ-81 | ALQ-144 | To do |
| ALQ-213 | M6 — Complete pre-defense and log feedback | ALQ-82 | ALQ-145 | To do |
| ALQ-214 | Complete final defense and archive project | ALQ-83 | ALQ-146 | To do |
| ALQ-36 | Prepare Git repository structure and README (restored) | ALQ-36 | ALQ-97, ALQ-116 | В работе (reported) |

## Historical repository evidence

- [Initial repository structure and README](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/4a882e13407b9e9e2e0a42205f9eb6f27c7aab75) — ALQ-36.
- [Initial repository merge (DIP-1)](https://github.com/NurkhuzhayevaShinaray/fraud-risk-assessment/commit/35f41303d3d8341d70fdcd4661e2b6252f74fb34) — repository history.
- Historical commit and PR references are recorded in relevant YouTrack issues. They support specific deliverables but do not automatically close tasks.
