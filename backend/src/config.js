import dotenv from 'dotenv';
dotenv.config();

function normalizeProvider(provider) {
  return String(provider || 'auto').trim().toLowerCase();
}

const config = {
  port: parseInt(process.env.API_PORT, 10) || 8080,
  llmProvider: normalizeProvider(process.env.LLM_PROVIDER),
  llmApiKey: process.env.LLM_API_KEY || '',
  openAiApiKey: process.env.OPENAI_API_KEY || process.env.LLM_API_KEY || '',
  googleApiKey: process.env.GOOGLE_API_KEY || '',
  groqApiKey: process.env.GROQ_API_KEY || '',
  openAiModel: process.env.OPENAI_MODEL || process.env.LLM_MODEL || 'gpt-4o-mini',
  googleModel: process.env.GOOGLE_MODEL || 'gemini-2.0-flash',
  groqModel: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile',
  corsOrigin: process.env.CORS_ORIGIN || ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  maxRetries: parseInt(process.env.MAX_RETRIES, 10) || 2,
  dbPath: process.env.DB_PATH || './data/conversations.json',
  maxConversationHistory: parseInt(process.env.MAX_CONVERSATION_HISTORY, 10) || 100,
  maxSchemaVersions: parseInt(process.env.MAX_SCHEMA_VERSIONS, 10) || 25,
  nodeEnv: process.env.NODE_ENV || 'development',
};

if (!config.openAiApiKey && !config.googleApiKey && !config.groqApiKey) {
  console.warn('WARNING: No LLM provider keys were provided. The backend will use deterministic local generation.');
}

export default config;
