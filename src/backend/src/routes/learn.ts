import { Router } from 'express';
import { findTechnique, listTechniques } from '../db/contentRepository';
import { AppError } from '../middleware/errors';
import { learnQuerySchema, techniqueIdSchema } from '../schemas/content';

export const learnRouter = Router();

learnRouter.get('/', async (req, res) => {
  const { language, category } = learnQuerySchema.parse(req.query);
  res.json({ items: await listTechniques(language, category) });
});

learnRouter.get('/:id', async (req, res) => {
  const { id } = techniqueIdSchema.parse(req.params);
  const technique = await findTechnique(id);
  if (!technique) throw new AppError(404, 'NOT_FOUND', 'This article does not exist.');
  res.json(technique);
});