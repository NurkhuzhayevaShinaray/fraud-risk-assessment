import { Router } from 'express';
import { findGuidance, listScenarios } from '../db/contentRepository';
import { AppError } from '../middleware/errors';
import { guidanceRequestSchema, languageQuerySchema } from '../schemas/content';

export const safetyAssistantRouter = Router();

safetyAssistantRouter.get('/scenarios', async (req, res) => {
  const { language } = languageQuerySchema.parse(req.query);
  res.json({ items: await listScenarios(language) });
});

safetyAssistantRouter.post('/', async (req, res) => {
  const { scenario, language } = guidanceRequestSchema.parse(req.body);
  const guidance = await findGuidance(scenario, language);
  if (!guidance) throw new AppError(400, 'VALIDATION_ERROR', 'There is no guidance for this situation and language.');
  res.json(guidance);
});