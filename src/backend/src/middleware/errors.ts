import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { logger } from '../config/logger';

export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: unknown[] = [],
  ) {
    super(message);
  }
}

export function notFound(_req: Request, _res: Response, next: NextFunction) 
{
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
  }
    if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
    const message = details[0]?.message ?? 'Invalid request';
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message, details } });
  }
  if ((err as { type?: string })?.type === 'entity.too.large') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Text is too long.', details: [] } });
  }
  if ((err as { type?: string })?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid JSON body', details: [] } });
  }
    if (err instanceof MulterError) {
    const tooLarge = err.code === 'LIMIT_FILE_SIZE';
    const code = tooLarge ? 'FILE_TOO_LARGE' : 'VALIDATION_ERROR';
    const message = tooLarge
      ? `The file is larger than ${env.MAX_UPLOAD_MB} MB.`
      : 'Send one audio file in the "file" field.';
    return res.status(tooLarge ? 413 : 400).json({ error: { code, message, details: [] } });
  }
  logger.error({ err }, 'Unhandled error');
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error', details: [] } });
}