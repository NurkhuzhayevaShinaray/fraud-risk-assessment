import { analyzeAudioWithMl, analyzeTextWithMl } from '../clients/mlClient';
import { logger } from '../config/logger';
import { AudioRequest, Language, MAX_TEXT_LENGTH, MlAssessment, TextRequest } from '../schemas/analysis';
import { checkAudio } from './audioCheck';
import { buildRecommendations, DISCLAIMER } from './recommendations';

// The ML service explains the result in the language of the message. If the website uses
// another language, we ask for the explanation again in that language (FR-05).
async function explain(ml: MlAssessment, text: string, uiLanguage: Language) {
  if (uiLanguage === ml.language || text.length > MAX_TEXT_LENGTH) return ml;
  return analyzeTextWithMl(text, uiLanguage);
}


async function toAssessment(ml: MlAssessment, text: string, transcript: string | null, uiLanguage = ml.language) {
  const explained = await explain(ml, text, uiLanguage);
  return {
    risk_level: ml.risk_level,
    indicators: ml.indicators,
    explanation: explained.explanation,
    recommendations: buildRecommendations({ ...ml, language: uiLanguage }),
    transcript,
    language: ml.language, // the language of the message
    ui_language: explained.language, // the language of the explanation
    disclaimer: DISCLAIMER[uiLanguage],
  };
}

export async function assessText({ text, language, ui_language }: TextRequest) {
  const startedAt = Date.now();
  const ml = await analyzeTextWithMl(text, language);
  const assessment = await toAssessment(ml, text, null, ui_language);
  // Only the result is logged, never the text (FR-29).
  logger.info({ risk_level: ml.risk_level, language: ml.language, ms: Date.now() - startedAt }, 'Text assessed');
  return assessment;
}

export async function assessAudio(filePath: string, { language, ui_language }: AudioRequest) {
  const startedAt = Date.now();
  await checkAudio(filePath);
  const ml = await analyzeAudioWithMl(filePath, language);
  const assessment = await toAssessment(ml, ml.transcript, ml.transcript, ui_language);
  logger.info({ risk_level: ml.risk_level, language: ml.language, ms: Date.now() - startedAt }, 'Audio assessed');
  return assessment;
}