export type Locale = 'ru' | 'kk';
export type InputLanguage = Locale | 'mixed';
export type Mode = 'text' | 'audio';
export type RiskLevel = 'low' | 'medium' | 'high';
export type Translator = (key: string) => string;
export interface AssessmentResult {
  risk_level: RiskLevel; indicators: string[]; explanation: string;
  recommendations: string[]; transcript?: string | null; language: string;
  ui_language?: string; disclaimer: string;
}
export interface AssessmentState { data: AssessmentResult; locale: Locale }
export interface Draft { mode: Mode; text: string; file: File | null; textLanguage: InputLanguage; audioLanguage: Locale }
export type AssessmentRequest = { mode: 'text'; text: string; language: InputLanguage; locale: Locale; signal?: AbortSignal } | { mode: 'audio'; file: File; language: Locale; locale: Locale; signal?: AbortSignal };
export interface RequestOptions { method?: string; body?: unknown; signal?: AbortSignal; timeoutMs?: number }
export interface PageContext { t: Translator; locale: Locale }
export interface NewsItem { id: number; title: string; source_name: string; url: string; published_at: string; language: Locale }
export interface LearnItem { id: number; category: 'messages'|'calls'|'online'|'relationships'; title: string; summary: string; language: Locale }
export interface LearnDetail extends LearnItem { warning_signs: string[] | string; prevention: string[] | string }
export interface Scenario { code: string; title: string; description: string; language: Locale }
export interface Guidance extends Scenario { steps: { step_order: number; text: string; official_channel?: string | null }[] }
