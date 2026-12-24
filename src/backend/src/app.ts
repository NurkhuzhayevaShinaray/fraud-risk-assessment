import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { analyzeRouter } from './routes/analyze';
import { healthRouter } from './routes/health';
import { learnRouter } from './routes/learn';
import { safetyAssistantRouter } from './routes/safetyAssistant';
import { notFound, errorHandler } from './middleware/errors';
import { newsRouter } from './routes/news';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/learn', learnRouter);
app.use('/api/news', newsRouter);
app.use('/api/safety-assistant', safetyAssistantRouter);

app.use(notFound);
app.use(errorHandler);