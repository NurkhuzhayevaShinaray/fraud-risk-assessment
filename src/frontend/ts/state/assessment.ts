import type { AssessmentResult, AssessmentState, Draft, Locale } from '../types.js';
let result: AssessmentState | null = null;
export function saveAssessment(data: AssessmentResult, locale: Locale): void { result = { data, locale }; }
export function getAssessment(): AssessmentState | null { return result; }
export function clearAssessment(): void { result = null; }
export function createDraft(locale: Locale): Draft { return {mode:'text',text:'',file:null,textLanguage:locale,audioLanguage:locale}; }
