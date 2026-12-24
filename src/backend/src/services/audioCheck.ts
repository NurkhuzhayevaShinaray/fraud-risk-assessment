import { parseFile } from 'music-metadata';
import { env } from '../config/env';
import { AppError } from '../middleware/errors';

// Reads the real content of the file, so a text file renamed to .mp3 is rejected.
export async function checkAudio(filePath: string): Promise<void> {
  let seconds: number | undefined;
  try {
    seconds = (await parseFile(filePath, { duration: true, skipCovers: true })).format.duration;
  } catch {
    seconds = undefined;
  }
  if (!seconds) {
    throw new AppError(422, 'UNPROCESSABLE_AUDIO', 'The file is damaged, empty or not a real audio recording.');
  }
  if (seconds > env.MAX_AUDIO_SECONDS) {
    throw new AppError(413, 'FILE_TOO_LARGE', `The recording is longer than ${env.MAX_AUDIO_SECONDS} seconds.`);
  }
}