import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config.js';
import healthRouter from './routes/health.js';
import formGenerateRouter from './routes/formGenerate.js';

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use('/', healthRouter);
app.use('/api/form', formGenerateRouter);

app.use((err, _req, res, _next) => {
  const statusCode = err?.statusCode || err?.status || 500;

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (statusCode >= 500) {
    console.error('[Server] Unhandled error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }

  return res.status(statusCode).json({ error: err?.message || 'Request error' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`[Server] Backend running on port ${config.port}`);
  console.log(`[Server] Health check: http://localhost:${config.port}/health`);
  console.log(`[Server] Environment: ${config.nodeEnv}`);
});

export default app;
