# Standards Check and Applicability Assessment

**Project:** Alay-Aq — Development of an Application for Fraud Risk Assessment Based on Text and Speech Data Analysis  
**Stage:** PA2 — Project Plan, Requirements and Design  
**Status:** Draft project-level applicability assessment; team and supervisor confirmation pending  
**Responsible:** Nurkhuzhayeva Shinaray (requirements and architecture mapping); Saltanat (UX, quality attributes and traceability); Shakhnaz (ML, speech and evaluation evidence).

## 1. Purpose and scope

The PA2 brief requires mapping selected requirements and architectural views to ISO/IEC/IEEE 29148 and ISO/IEC/IEEE 42010 guidance, together with identification of relevant domestic requirements in consultation with the supervisor.

The assessment connects existing Alay-Aq requirements, diagrams, architectural decisions and verification activities to selected engineering principles. It does not introduce a second requirements specification or duplicate the team's requirements traceability matrix. References to FR, NFR, PA2-AT and TC identifiers refer to the existing project documentation and tests.

This is a tailored academic applicability check, not a formal conformity assessment, certification, legal opinion or assertion that every provision of either standard has been satisfied. The standards' official public descriptions and publicly available previews were consulted [1], [2]. Their complete normative texts were not audited clause by clause. The following check categories are project-level interpretations, not quotations or invented standard clause numbers.

### Review status definitions

| Status | Meaning |
| --- | --- |
| Addressed | Relevant design or documentation evidence is present; this is not a certification or an executed test result. |
| Partial | Some evidence exists, but an identified gap, integration check or review remains. |
| Pending | Verification, decision or evidence is still needed. |
| Out of MVP | The feature is deliberately excluded from the current release; reconsider if scope changes. |

## 2. Selected standards and applicability

| Reference | Standard / document | Applicability to Alay-Aq |
| --- | --- | --- |
| [1] | ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering* | Applicable as requirements-engineering guidance: scope, requirements quality, acceptance criteria, traceability and lifecycle maintenance. |
| [2] | ISO/IEC/IEEE 42010:2022, *Software, systems and enterprise — Architecture description* | Applicable to documenting the architecture: system of interest, stakeholders, concerns, views, model conventions, consistency and decision rationale. |
| [3] | Kazakhstan Law No. 94-V of 21 May 2013, *On Personal Data and their Protection*, as amended | Relevant because uploaded messages and voice recordings might contain personal data. Review lawful processing, minimization, access, retention and deployment location. Exact obligations and roles require confirmation. |
| [4] | Kazakhstan Law No. 230-VIII of 17 November 2025, *On Artificial Intelligence*, as amended | Relevant to AI-assisted fraud risk assessment, especially transparency, explainability, human oversight, privacy and system risk assessment. Confirm the applicable legal classification and obligations before deployment. |

The ISO catalogue lists the 2018 edition of 29148 as current, with a replacement draft under development at the review date. The 2022 edition of 42010 is the published second edition. The report uses these published editions rather than the withdrawn 42010:2011 edition or the unpublished replacement draft of 29148.

## 3. ISO/IEC/IEEE 29148:2018 — Requirements engineering

### 3.1 Applicability mapping

| Check ID | Selected guidance area | Alay-Aq application and evidence | Status / follow-up |
| --- | --- | --- | --- |
| RE-01 | Purpose, stakeholders and system scope | The [SRS](requirements.md#61-purpose-scope-and-conventions) defines the target users, five MVP pages, text/audio submission, risk feedback, education and safety guidance. Live interception, automatic blocking, accounts and persistent assessment history are excluded. | Addressed in the proposed baseline; confirm scope with team and supervisor. |
| RE-02 | Requirement identification and organization | The SRS retains 32 functional requirements (FR-01–FR-32) and 15 non-functional requirements (NFR-01–NFR-15), organized by function and quality attribute. | Addressed; preserve IDs when requirements are revised. |
| RE-03 | Clear and assessable requirements | FR-02 defines valid text as non-empty and no more than 5,000 characters. FR-09 specifies audio checks; FR-17 defines behavior for an invalid ML response. Acceptance criteria identify observable outcomes. | Addressed in SRS; verify configured boundaries and real-service behavior. |
| RE-04 | Measurable quality requirements | NFR-01 and NFR-02 identify p95 latency targets, request conditions and actual-model measurement. NFR-08 defines a planned usability assessment; NFR-11 requires automated API tests; NFR-14 requires language-specific evidence. | Partial: metrics are specified, but real latency, usability and ML-quality results are not yet established. |
| RE-05 | Prioritization and feasibility | [Prioritized product backlog](requirements.md#64-prioritized-product-backlog) applies Must/Should/Could/Won't (MVP). FR-13 is conditional; FR-23 and FR-26 are outside MVP. The architecture decisions compare alternatives and trade-offs. | Addressed in documentation; reconcile work packages with the actual YouTrack board and confirm release priorities. |
| RE-06 | Verification planning and traceability | Each SRS requirement has an acceptance criterion and verification method. Existing TC-xx cases and proposed PA2-AT-xx checks are linked to requirements; [verification plan](verification-plan.md) and the QA-owned traceability matrix supply further evidence. | Partial: proposed checks are not executed results. Complete the matrix with actual tests, implementation references and statuses. |
| RE-07 | Consistency with interfaces and design | FR-14–FR-17 and FR-27–FR-28 are reflected in the [API contract](architecture.md#76-api-contract), backend schemas, dependency timeout/error behavior and architecture views. | Partial: perform final document/code consistency review and test the real ML integration. |
| RE-08 | Requirements maintenance | NFR-15 requires traceability through requirement IDs, tests, Git and YouTrack. Proposed changes to scope, limits or interface contracts must be reflected across SRS, architecture, ADRs, backlog and verification plan. | Partial: retain evidence in the actual repository and task board; do not create artificial contribution records. |

### 3.2 Selected requirements: design and acceptance evidence

This table illustrates the relationship between a requirement, the design that addresses it, and how it can be checked. It supplements rather than replaces the team's complete traceability matrix.

| Requirement | Design response | Acceptance evidence / verification status |
| --- | --- | --- |
| FR-02, NFR-03 — Text validation | Zod request schema trims and limits text; server does not rely only on frontend validation. | TC-02–TC-04 and PA2-AT-01. The backend suite has passed locally; an explicit 5,000/5,001 boundary check at the intended configuration must be recorded. |
| FR-09, NFR-03 — Audio validation | Single-file upload; extension and size limits, actual audio content and duration validation. | TC-07–TC-10 and PA2-AT-08. Production-sized boundary and actual audio checks remain to be documented. |
| FR-10, FR-14 — Speech and analysis integration | Separate Python/FastAPI service transcribes audio and assesses recognized text through the internal contract. | TC-06 verifies the mock contract. PA2-AT-07 and PA2-AT-11 require the actual ML service. |
| FR-15–FR-17, NFR-07 — Dependency resilience | Configurable HTTP timeouts, validated ML responses and error mapping (502/503/504). | TC-14–TC-16, PA2-AT-12. Verify real-service recovery, separate audio timeout and database failure. |
| FR-24 — Persistent content | Four PostgreSQL content tables with foreign key and constraints; SQL migrations. | TC-17–TC-21, PA2-AT-14. Verify persistence after restart and content retrieval. |
| FR-25, FR-29, NFR-04 — Privacy and retention | Temporary upload and ML copy handling, generated filenames, cleanup, content-only database and privacy-oriented operational logging. | TC-12, TC-13, TC-23, PA2-AT-09. Inspect both services, logs, database and residual files after errors and interruption. |
| FR-05, FR-32, NFR-09, NFR-14 — Explainable localized results | Structured risk levels, indicators, explanation, recommendations, disclaimer and separate interface/input language fields. | PA2-AT-02–PA2-AT-06 and PA2-AT-15. Confirm real bilingual explanations, supported analysis languages, warnings and interpretation. |
| NFR-01, NFR-02 — Performance | Synchronous HTTP integration and configurable per-call timeouts; FR-13 allows conditional asynchronous jobs. | PA2-AT-16 and PA2-AT-17. No real-model latency conclusion from mock tests. |
| NFR-11, NFR-15 — Testability and traceability | Backend tests, named acceptance criteria, traceability IDs and planned Git/YouTrack evidence. | PA2-AT-22, PA2-AT-25. Recorded backend run at commit `3bb9371`: 29/29 tests passed across two files. This is not a complete system release result or a substitute for the QA matrix. |

## 4. ISO/IEC/IEEE 42010:2022 — Architecture description

### 4.1 Entity of interest and scope

The system being described is the Alay-Aq web application, not the wider telecommunications, banking or law-enforcement systems. Its runtime boundary includes the frontend, backend REST API, ML service and PostgreSQL database. The user submits text or prerecorded audio and receives indicative risk information and guidance. Existing text and speech models support internal analysis. Curated news sources and official channels are external contextual references; they are not claimed to be automatic live integrations.

The architecture description is maintained in [architecture.md](architecture.md), with editable Mermaid sources and PNG exports in [diagrams/](../diagrams/). Design rationale is maintained in [technology-comparison.md](technology-comparison.md).

### 4.2 Stakeholders and concerns

| Stakeholder | Relevant concerns | Project evidence |
| --- | --- | --- |
| End users in Kazakhstan | Ease of submission, understandable risk feedback, safety advice, language accessibility, privacy and avoidance of false certainty | Use case diagram; FR-01–FR-12, FR-31–FR-32; NFR-04, NFR-08, NFR-09, NFR-14 |
| Backend developer / architect | API contracts, modularity, validation, dependency failures and reproducible maintenance | Component diagram; Section 7.6 API contract; ADR-001, ADR-003; NFR-03, NFR-07, NFR-10, NFR-11 |
| Frontend and UX owner | Supported user flows, localized states, error feedback and integration | Use case diagram, component diagram, frontend prototype; FR-31, FR-32, NFR-08, NFR-13, NFR-14 |
| ML developer | Model independence, transcription and evaluation, language limitations, response schema and latency | Component and sequence diagrams; ADR-003; FR-10, FR-14–FR-17, NFR-01, NFR-02, NFR-14 |
| QA owner, supervisor and assessor | Traceability, consistency of diagrams, justified decisions, test evidence and realistic scope | SRS, ADRs, five diagrams, verification plan and project evidence; NFR-11, NFR-15 |
| University / future deployment operator | Data handling, deployment location, dependency availability, legal and security responsibilities | ER and audio sequence diagrams; ADR-002, ADR-004; NFR-04, NFR-05, NFR-07, NFR-12; Section 5 below |

### 4.3 Tailored viewpoints, views and model conventions

For this student project, each viewpoint specifies its purpose and model type; a view is the concrete diagram describing Alay-Aq from that perspective. The repository uses a lightweight set of Mermaid models. The notation is a project choice, not a diagram type mandated by 42010.

| Viewpoint / view | Model type and purpose | Concern, requirement and decision links | Editable source / export |
| --- | --- | --- | --- |
| System context | Directed context graph; identifies boundary, user, external reference sources and communication with the system | FR-01, FR-08, FR-21–FR-23; NFR-04; ADR-003 | [Source](../diagrams/system-context.mmd) · [PNG](../diagrams/system-context.png) |
| User interaction | Use-case-style graph; identifies the five principal user goals inside the system boundary | FR-01–FR-12, FR-18–FR-22, FR-31–FR-32; NFR-08, NFR-14 | [Source](../diagrams/use-case.mmd) · [PNG](../diagrams/use-case.png) |
| Logical components | Component flowchart; identifies frontend, API layers, ML client/service, temporary storage and database; explains communication and dependencies | FR-14–FR-17, FR-24, FR-27–FR-30; NFR-03, NFR-07, NFR-10; ADR-001–ADR-004 | [Source](../diagrams/component.mmd) · [PNG](../diagrams/component.png) |
| Persistent data | Entity-relationship diagram; describes content tables, keys and one-to-many scenario/step relationship | FR-18–FR-24, FR-26; NFR-04; ADR-002 | [Source](../diagrams/er-diagram.mmd) · [PNG](../diagrams/er-diagram.png) |
| Runtime behavior of audio analysis | Sequence diagram; illustrates validation, forwarding, transcription, assessment, alternative errors and cleanup | FR-08–FR-17, FR-25, FR-28; NFR-02–NFR-04, NFR-07; ADR-003, ADR-004 | [Source](../diagrams/audio-sequence.mmd) · [PNG](../diagrams/audio-sequence.png) |

The context, use case and component views cover the PA2 minimum. The ER and sequence views address project-specific data and privacy-critical audio behavior. A distinct deployment view may be added when actual deployment infrastructure, network boundaries and hosting decisions are agreed. No production environment, external storage or public deployment is assumed in this check.

### 4.4 Architecture description applicability and correspondence checks

| Check ID | Selected guidance area | Project evidence and consistency rule | Status |
| --- | --- | --- | --- |
| AD-01 | Entity and environment | Section 7.1 and system context describe one application; frontend, backend, ML and database remain inside the boundary. External news and official channels are contextual, not direct mandatory integrations. | Addressed in updated views; confirm the final copy has no obsolete automatic-feed description. |
| AD-02 | Stakeholders and concerns | Section 4.2 identifies user, development, integration, ML, verification and deployment concerns. Sections 4.3–4.4 relate them to views and requirements. | Addressed in this assessment; review with team. |
| AD-03 | Viewpoint and model selection | Five editable diagram sources describe complementary aspects; their purpose and modeling conventions are stated above. | Addressed; link the new ER/sequence diagrams from Section 7 and check matching exports. |
| AD-04 | Consistency of functional and logical views | Use-case goals map to SRS and the component/API responsibilities. Only the backend calls ML and database components. | Partial: final live frontend/backend demonstration and contract review remain. |
| AD-05 | Consistency of data and behavior views | ER diagram represents four content tables, while the sequence diagram handles submitted audio temporarily. Neither proposes a persistent user history in the current MVP. | Addressed at design level; test storage and cleanup behavior after failures and interruption. |
| AD-06 | Architecture rationale | ADR-001–ADR-004 describe context, alternatives, trade-offs, requirement links, evidence and conditions for reconsideration. | Addressed in [Technology Comparison and ADRs](technology-comparison.md); review with responsible owners. |
| AD-07 | Architecture limitations and evolution | Synchronous calls, model evaluation, bilingual consistency, privacy after interruption and deployment are explicit unresolved concerns. Optional job processing and automatic news retrieval are not implemented MVP integrations. | Partial: record measurements and review decisions rather than presenting unverified features as completed. |

## 5. Kazakhstan-specific requirements and applicability

This preliminary identification is based on the publicly available national legal texts [3], [4] and official government guidance [5]. It is intended to support a supervisor discussion, not to determine final compliance. English translations in Adilet can be unofficial; the university or appropriate legal/privacy specialist should confirm obligations against the current authoritative text before any public deployment or collection of identifiable real recordings.

### 5.1 Personal data protection

Uploaded calls, transcripts and messages can contain information about identifiable people, including third parties. Even short-lived processing can raise personal-data questions. Deleting temporary files and excluding persistent assessment history are useful controls but do not by themselves establish lawful collection, processing or compliance.

| ID | Applicable domestic concern | Current project treatment | Action / evidence required |
| --- | --- | --- | --- |
| KZ-PD-01 | Lawful processing and consent, including the personal-data law's provisions on consent (Arts. 7–8) | The MVP uses user-initiated submission; evaluation calls for synthetic or consented recordings. | Confirm the legal basis, consent/notice wording and handling of recordings involving third parties. Prefer synthetic or appropriately authorized data for project evaluation. Do not assume that uploading a file establishes all required permissions. |
| KZ-PD-02 | Data minimization, retention and deletion (Art. 12; related protection provisions) | FR-25, FR-26 and NFR-04; ADR-002 and ADR-004. No intended persistent content-database history of user submissions; temporary local audio in backend and ML paths. | PA2-AT-09: verify normal, rejected, failed, timed-out and interrupted processing; check logs, database, temporary folders and any backups; document residual-file policy. |
| KZ-PD-03 | Location of personal-data storage (Art. 12) and any external data transfer | Current documented architecture uses separate application services and local temporary files in development; production hosting is not established. | Confirm hosting/data-location obligations with supervisor and university before selecting public infrastructure. Document whether any external model API, provider logs, telemetry, storage or backup processes personal data. |
| KZ-PD-04 | Protection against unauthorized access and other applicable security obligations (Arts. 20–22) | NFR-03, NFR-04, NFR-05 and FR-29; runtime validation, generated filenames, environment-based configuration and privacy-oriented logging. | PA2-AT-08, PA2-AT-09 and PA2-AT-18; review access controls on hosts, transport security, secrets, logging, incidents and operational responsibilities. Do not claim verified encryption or incident readiness without evidence. |

### 5.2 Artificial intelligence and human oversight

The project is an AI-assisted decision-support prototype, not an automatic determination of criminal conduct or identity, and not a blocking or banking authorization system. Kazakhstan's AI law addresses, among other principles, fairness (Art. 6), transparency (Arts. 7, 21), human autonomy (Art. 9), privacy (Art. 10), safety (Art. 11), and system-risk classification (Art. 17) [4].

| ID | Applicable domestic concern | Current project treatment | Action / evidence required |
| --- | --- | --- | --- |
| KZ-AI-01 | Transparency about the use and limits of AI; understandable outputs | FR-03–FR-06, FR-32, NFR-09 and NFR-14 require indicative risk levels, reasons, safety recommendations and disclaimers. | Check that the interface explicitly communicates AI-assisted analysis and limitations. Verify explanations and disclaimers in Russian/Kazakh, including Low results; PA2-AT-02–PA2-AT-06 and PA2-AT-15. |
| KZ-AI-02 | Human autonomy and potentially harmful errors | FR-32 states that a result is not a guarantee. Guidance should support independent verification; no automatic blocking, identity verification or financial decisions are in scope. | Review false-negative and false-positive consequences with the ML/UX owners. Test that users understand results and appropriate next steps; PA2-AT-05, PA2-AT-20 and ML evaluation protocol. |
| KZ-AI-03 | Data legitimacy, representativeness, privacy and unequal quality across languages | Separate candidate analysis and UI languages; ML evaluation is planned. Dataset collection and licensing are addressed in the team ML documents, not assumed verified here. | Confirm dataset sources, permission/licensing, annotation procedure and per-language evaluation. PA2-AT-06 and PA2-AT-07. Do not infer Kazakh/Russian model quality from localized UI or mock responses. |
| KZ-AI-04 | Legal risk classification and accountable operation | Project-level risk register and verification plan are separate evidence. The application's Low/Medium/High *message assessment* is not the legal system-risk classification under Art. 17. | Supervisor/university to confirm the intended operating context, responsible owner/operator, statutory classification and applicable obligations (including AI disclosure and any other required notices). No classification or exemption is asserted here. |

Specific national standards, sectoral rules and university research-data policies should also be checked with the supervisor. No unverified ST RK designation or blanket exemption for an academic prototype is claimed.

### 5.3 Supervisor confirmation record (to be completed)

| Item for review | Proposed responsibility | Status |
| --- | --- | --- |
| Confirm the relevant editions of international standards and whether Kazakhstan-adopted versions are required by the university | Shinaray + supervisor | Pending discussion |
| Confirm personal-data scope, consent, third-party recordings, research-data handling and acceptable deployment/storage location | Shinaray + Shakhnaz + supervisor | Pending discussion |
| Confirm AI-system classification, disclosure, evaluation limits and operational responsibilities | Shakhnaz + Saltanat + supervisor | Pending discussion |
| Confirm whether a deployment diagram or additional domestic/sector-specific rules are needed for the intended project scope | Team + supervisor | Pending discussion |

Record the actual reviewer, meeting date, comments, decisions and linked evidence in the team's supervisor feedback record. Do not mark an item approved until approval is obtained. A supervisor's academic confirmation is not equivalent to a legal certification.

## 6. Priority findings and actions

| Finding | Project consequence | Next evidence / owner |
| --- | --- | --- |
| The SRS defines required limits and performance targets; current audio ML timeout defaults to 240 s per call. | The maximum recording target and real-model behavior must be reconciled; 240 s is not proof of meeting the end-to-end target. | Document actual latency and failures on evaluation hardware, including maximum-length recordings. Reconsider FR-13 only if measurements require it. Shinaray + Shakhnaz. |
| The mock-based backend suite passed but live system and ML quality are separate. | Backend test success must not be presented as model accuracy, STT quality or complete integration. | Run real-service tests and report per-language evaluation and observed latency. Shakhnaz + Shinaray. |
| Cleanup exists in normal/handled-failure paths. | Abrupt interruption, residual files, logs and deployment conditions remain privacy concerns. | PA2-AT-09 and supervisor review of data-handling policy. Shinaray + Shakhnaz. |
| Five updated architecture views and four ADRs are available. | Old provisional diagram captions may conflict with current representations. | Update links and captions in Section 7, review diagram correspondence and ensure the editable files/export pairs are committed. Shinaray. |
| Acceptance criteria exist, including planned checks. | The assessor must distinguish planned tests from executed evidence. | Complete the QA-owned requirements traceability matrix, verify status and connect it to actual commits/tests and YouTrack responsibilities. Saltanat + team. |
| Domestic legal applicability depends on actual use and deployment. | Privacy notices, data handling and AI classification cannot be marked approved solely from the design. | Document supervisor feedback and obtain further university/legal confirmation before public deployment or identifiable data collection. Team. |

## 7. Conclusion

The current requirements specification and architecture description are aligned at the project-documentation level with selected requirements-engineering and architecture-description principles. The SRS contains identifiable and prioritized requirements with acceptance criteria; the architecture uses complementary editable views and justified architectural decisions linked to those requirements.

Several areas remain partially verified: real ML and speech integration, language-specific quality, latency, privacy and cleanup after interruption, deployment, traceability completion and domestic legal applicability. These are concrete follow-up activities within the existing diploma plan and should not be treated as finished merely to satisfy the PA2 submission.

## References

[1] ISO/IEC/IEEE, *ISO/IEC/IEEE 29148:2018, Systems and software engineering — Life cycle processes — Requirements engineering*, 2nd ed., Nov. 2018. [Online]. Available: https://www.iso.org/standard/72089.html

[2] ISO/IEC/IEEE, *ISO/IEC/IEEE 42010:2022, Software, systems and enterprise — Architecture description*, 2nd ed., Nov. 2022. [Online]. Available: https://www.iso.org/standard/74393.html

[3] Republic of Kazakhstan, *Law On Personal Data and their Protection*, No. 94-V, May 21, 2013, as amended. Adilet legal information system. [Online]. Available: https://adilet.zan.kz/eng/docs/Z1300000094 (Russian text: https://adilet.zan.kz/rus/docs/Z1300000094).

[4] Republic of Kazakhstan, *Law On Artificial Intelligence*, No. 230-VIII, Nov. 17, 2025, as amended. Adilet legal information system. [Online]. Available: https://adilet.zan.kz/eng/docs/Z2500000230 (Russian text: https://adilet.zan.kz/rus/docs/Z2500000230).

[5] Government of the Republic of Kazakhstan, “How to protect personal data,” government information portal. [Online]. Available: https://www.gov.kz/situations/421/1787?lang=en

