import { z } from 'zod';

const language = z.enum(['ru', 'kk', 'en'], { error: 'Supported languages: ru, kk, en.' }).default('ru');

export const languageQuerySchema = z.object({ language });

export const learnQuerySchema = z.object({
  language,
  category: z
    .enum(['messages', 'calls', 'online', 'relationships'], {
      error: 'Categories: messages, calls, online, relationships.',
    })
    .optional(),
});

export const techniqueIdSchema = z.object({
  id: z.coerce.number({ error: 'The id must be a number.' }).int().positive().max(2147483647),
});

export const guidanceRequestSchema = z.object(
  { scenario: z.string({ error: 'Choose a situation.' }).min(1, 'Choose a situation.'), language },
  { error: 'Send a JSON body with a scenario field.' },
);