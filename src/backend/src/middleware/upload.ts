import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env';
import { AppError } from './errors';

const EXTENSIONS = ['.wav', '.mp3', '.m4a', '.ogg', '.flac', '.webm'];
const extensionOf = (fileName: string) => path.extname(fileName).toLowerCase();

mkdirSync(env.TEMP_UPLOAD_DIR, { recursive: true });

export const uploadAudio = multer({
  storage: multer.diskStorage({
    destination: env.TEMP_UPLOAD_DIR,
    // A random name: the user's file name is never used as a path.
    filename: (_req, file, done) => done(null, randomUUID() + extensionOf(file.originalname)),
  }),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => {
    if (EXTENSIONS.includes(extensionOf(file.originalname))) return done(null, true);
    done(new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Supported formats: WAV, MP3, M4A, OGG, FLAC, WebM.'));
  },
}).single('file');