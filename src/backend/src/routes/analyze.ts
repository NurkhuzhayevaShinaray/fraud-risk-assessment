import { rm } from 'node:fs/promises';
import { Router } from 'express';
import { AppError } from '../middleware/errors';
import { uploadAudio } from '../middleware/upload';
import { audioRequestSchema, textRequestSchema } from '../schemas/analysis';
import { assessAudio, assessText } from '../services/analysisService';

export const analyzeRouter = Router();

// Express 5 passes errors from async handlers to errorHandler by itself.
analyzeRouter.post('/text', async (req, res) => {
  const request = textRequestSchema.parse(req.body);
  res.json(await assessText(request));
});

analyzeRouter.post('/audio', uploadAudio, async (req, res) => {
  if (!req.file) throw new AppError(400, 'VALIDATION_ERROR', 'Send one audio file in the "file" field.');
  let assessment;
  try {
    const { language } = audioRequestSchema.parse(req.body);
    assessment = await assessAudio(req.file.path, audioRequestSchema.parse(req.body));
  } finally {
    await rm(req.file.path, { force: true }); // always delete the recording (FR-25)
  }
  res.json(assessment); // sent only after the file is deleted
});