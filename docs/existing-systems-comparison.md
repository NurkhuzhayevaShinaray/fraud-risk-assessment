# 4. Existing System Comparison

*Source: Diploma Project.docx, Section 4. Transferred from the existing diploma draft; historical source access dates preserved. No new product testing or external source verification is claimed.*

## 4.1. Purpose and Evaluation Method

This section compares four existing consumer-facing fraud and scam protection solutions with the proposed Alay-Aq web application: Bitdefender Scamio, Norton Genie, Malwarebytes Scam Guard, and Google Messages. These systems were selected because they address suspicious digital communications using different interaction models: manual AI-assisted checking, security-assistant workflows, and automatic message protection. The comparison aims to identify relevant design practices and a realistic product positioning for Alay-Aq, rather than claim that existing tools are ineffective.

The evaluation is based on publicly available official product and help documentation accessed on 24 October 2026 [S1–S6]. It is a documentation-based feature comparison, not an independent performance benchmark or usability experiment. Eight consistent criteria are used: (C1) text/message assessment, (C2) user-submitted prerecorded audio assessment, (C3) access channel, (C4) explanations or warning feedback, (C5) actionable safety guidance, (C6) educational content, (C7) Kazakh/Russian language validation, and (C8) primary workflow. “Not confirmed” means the examined official documentation does not establish the feature; it must not be interpreted as proof of absence. Alay-Aq entries are project requirements or plans, not completed features.

## 4.2. Existing Solutions

Bitdefender Scamio. Scamio is an AI-powered assistant for checking suspicious text, links, emails, QR codes and images or screenshots. Bitdefender describes access through its website and several messaging platforms. It provides an assessment and suggestions about protective actions. Its official FAQ states that Scamio can understand multilingual input but responds in English [S1]. This makes Scamio particularly relevant to Alay-Aq’s planned text-checking and recommendation workflow. However, the reviewed Scamio description does not establish a workflow in which the user uploads a prerecorded voice call for transcription and fraud-risk analysis.

Norton Genie. Norton’s documentation describes a tool that accepts pasted messages and screenshots of text messages, social posts, emails and websites, identifies potential scam signals, explains suspected deception and provides follow-up tips [S2]. This demonstrates a user-facing pattern of moving from a suspicious message to a reasoned explanation. The reviewed documentation does not establish dedicated uploaded-call transcription for the use case targeted by Alay-Aq.

Malwarebytes Scam Guard. This AI-supported assistant lets users share suspicious emails, text messages, screenshots and links, analyzes submitted content against security information and recommends next actions [S3]. Official privacy documentation describes deletion of chat messages and screenshots from its servers within two hours, illustrating a concrete data-retention approach [S4]. The cited product workflow is focused on text and related security items rather than documented uploaded-call transcription.

Google Messages. Google’s message protection identifies spam and scam content within the messaging experience. Its official documentation describes on-device machine-learning detection and warning or filtering mechanisms, as well as supported additional protections [S5]. Unlike tools designed around manual submission, this solution is primarily embedded in a messaging application. It is a useful reference for early warnings, but it is not documented here as a standalone web interface for analyzing arbitrary uploaded voice recordings.

## 4.3. Comparative Analysis Matrix

Table 4.1 compares the four documented products with the planned Alay-Aq prototype. Terms are intentionally conservative because not all implementations, regions and versions were evaluated directly.

| Criterion | Scamio [S1] | Genie [S2] | Scam Guard [S3–S4] | Google Messages [S5] | Alay-Aq (proposal) |
| --- | --- | --- | --- | --- | --- |
| C1 Text/message assessment | Yes | Yes | Yes | Yes | Planned |
| C2 Uploaded prerecorded audio risk analysis | Not confirmed | Not confirmed | Not confirmed | Not confirmed | Planned (speech-to-text) |
| C3 Access channel | Web + messengers | Web/mobile app | Security product/account | Messaging app | Web app (planned) |
| C4 Reasons / warning feedback | Assessment + guidance | Explains suspected scam | Suspicious/threat feedback | Warnings / filtering | Risk level + indicators + explanation (planned) |
| C5 Safety recommendations | Yes | Yes | Yes | Protective actions | Yes (planned) |
| C6 Dedicated educational content | Advice in assistant | Tips in assistant | Safety tips | Not central to assessed workflow | Learn page (planned) |
| C7 Validated Kazakh/Russian detection | Not established | Not established | Not established | Not established | Feasibility/testing pending |
| C8 Main workflow | Manual check | Manual check | Assistant-based check | Automatic message protection | Manual text / audio submission |

Note. “Not confirmed” / “Not established” indicate limits of the reviewed public documentation, not definitive product limitations. The Alay-Aq column is derived from the team’s Project Proposal, Requirements Specification and UX plan (Sections 1, 6 and 8 of the diploma draft). “Not established” for language validation means that no comparative experimental evidence for the relevant Kazakh/Russian fraud-detection use case was found in the consulted product documents. This is not a claim about every possible language setting.

## 4.4. Discussion of Limitations and Design Implications

The comparison identifies three implications. First, several existing products already support analysis of suspicious text and provide recommendations [S1–S3]. Consequently, Alay-Aq must not present either capability as globally novel. Its potential contribution lies in implementing an integrated and testable workflow tailored to the diploma project’s defined requirements.

Second, the reviewed descriptions do not confirm support for Alay-Aq’s specific input pipeline: a user uploads a prerecorded voice recording, the recording is transcribed, and the transcript is assessed for linguistic fraud indicators. This is a potentially useful distinction within the limited product sample, but not evidence that no commercial product offers audio-based fraud detection. Alay-Aq will need to evaluate transcription errors and their influence on downstream classification.

Third, language support is an important feasibility and evaluation question. For example, Scamio documents multilingual comprehension with English-only responses [S1]. Such general product claims cannot substitute for measuring fraud-assessment performance on Kazakh or Russian messages or speech. Alay-Aq should report supported languages only after dataset and model testing, including language-specific quality measures.

Privacy also matters: user-submitted messages and recordings can contain personal or financial information. The proposed system specifies temporary audio storage and deletion after processing; actual compliance requires implementation and tests. Competitor retention procedures should not be assumed identical: Malwarebytes, for instance, provides its own documented retention approach [S4].

## 4.5. Positioning and Justification of Alay-Aq

Alay-Aq is proposed as an accessible web-based decision-support prototype for individuals in Kazakhstan who need help examining suspicious written or prerecorded spoken communication. Its planned workflow brings together text submission, audio upload and speech-to-text processing, indicative Low/Medium/High risk assessment, understandable warning indicators, recommendations, educational materials and a situation-based Safety Assistant. This is aligned with the team’s Project Proposal and Requirements Specification (Sections 1 and 6).

The comparison does not establish superior fraud-detection accuracy, unique audio capabilities across the whole market, or validated coverage of Kazakh and Russian. These are empirical questions to be addressed during development. The intended engineering contribution is the integration of selected NLP and speech-processing methods with a usable frontend and backend, accompanied by baseline comparisons, testing and explicit limits. This positioning justifies the proposed prototype without overstating what has already been demonstrated.

## Sources for Section 4

[S1] Bitdefender, “Meet Bitdefender Scamio: Your AI-powered scam detection tool,” official support. https://www.bitdefender.com/consumer/support/answer/97320/

[S2] Norton, “FAQ: Norton Genie,” official support. https://support.norton.com/sp/en/nz/home/current/solutions/v20230717145233467

[S3] Malwarebytes, “Detect threats with Scam Guard in your Malwarebytes account,” official help center. https://help.malwarebytes.com/hc/en-us/articles/50590805006875-Detect-threats-with-Scam-Guard-in-your-Malwarebytes-account

[S4] Malwarebytes, “How Scam Guard uses your chat information,” official help center. https://help.malwarebytes.com/hc/en-us/articles/43899417293083-How-Scam-Guard-uses-your-chat-information

[S5] Google, “How Google protects your privacy with spam and scam protection – Google Messages,” official help. https://support.google.com/messages/answer/9327903?hl=en

[S6] Norton, “Setting up Norton Scam Protection and Scam Protection Pro features,” official support. https://support.norton.com/sp/en/us/home/current/solutions/v20250828202647758

Accessed: 24 October 2026. When merging this section into the full diploma, convert [S1]–[S6] into the team’s final reference numbering and update any automatic table or section cross-references.
