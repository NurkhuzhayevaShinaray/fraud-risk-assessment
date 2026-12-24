import { z } from 'zod';

export const MAX_TEXT_LENGTH = 5000;

// What the frontend sends to POST /api/analyze/text
export const textRequestSchema = z.object(
  {
    text: z
      .string({ error: 'Text is required.' })
      .trim()
      .min(1, 'Text must not be empty.')
      .max(MAX_TEXT_LENGTH, `Text must not be longer than ${MAX_TEXT_LENGTH} characters.`),
    // The language of the message. If it is missing, the ML service detects it.
    language: z.enum(['ru', 'kk', 'en'], { error: 'Supported languages: ru, kk, en.' }).optional(),
    // The language of the website: the explanation and advice are returned in it.
    ui_language: z.enum(['ru', 'kk', 'en'], { error: 'Supported languages: ru, kk, en.' }).optional(),
  },
  { error: 'Send a JSON body with a text field.' },
);

// The form fields sent together with the file to POST /api/analyze/audio
export const audioRequestSchema = z.object({
  language: textRequestSchema.shape.language,
  ui_language: textRequestSchema.shape.ui_language,
});

// What the ML service answers (docs/architecture.md section 7.6)
export const mlAssessmentSchema = z.object({
  risk_level: z.enum(['low', 'medium', 'high']),
  indicators: z.array(z.string()),
  explanation: z.string().min(1),
  language: z.enum(['ru', 'kk', 'en']),
});

// For audio, the ML service also returns the recognized text.
export const mlAudioAssessmentSchema = mlAssessmentSchema.extend({ transcript: z.string().min(1) });

export type TextRequest = z.infer<typeof textRequestSchema>;
export type AudioRequest = z.infer<typeof audioRequestSchema>;
export type MlAssessment = z.infer<typeof mlAssessmentSchema>;
export type MlAudioAssessment = z.infer<typeof mlAudioAssessmentSchema>;
export type Language = MlAssessment['language'];