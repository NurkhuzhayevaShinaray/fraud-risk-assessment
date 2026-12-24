import { Router } from 'express';
import { listNews } from '../db/contentRepository';
import { languageQuerySchema } from '../schemas/content';

export const newsRouter = Router();

newsRouter.get('/', async (req, res) => {
  const { language } = languageQuerySchema.parse(req.query);
  res.json({ items: await listNews(language) });
});