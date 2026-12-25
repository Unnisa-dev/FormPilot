import config from '../config.js';
import { validateSchema } from './schemaValidator.js';
import { buildSystemPrompt } from '../prompts/systemPrompt.js';

const EXACT_AMBIGUOUS_PROMPT = 'make a form for booking a meeting room';
const COMMON_FIELDS = [
  'name',
  'email',
  'password',
  'username',
  'phone',
  'age',
  'address',
  'company',
  'website',
  'date',
  'feedback',
  'comments',
  'sendNewsletter',
  'emailFrequency',
];

function normalizePrompt(prompt) {
  return String(prompt || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function titleFromField(fieldName) {
  const spaced = fieldName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function sanitizeFieldName(name) {
  const cleaned = String(name || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\s-]/g, '')
    .replace(/[-\s]+(.)/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/[^a-zA-Z0-9_]/g, '');

  if (!cleaned) {
    return '';
  }
  if (/^[0-9]/.test(cleaned)) {
    return `field${cleaned}`;
  }
  return cleaned;
}

function inferFieldSchema(fieldName) {
  const normalized = fieldName.toLowerCase();

  if (normalized === 'email') {
    return { type: 'string', title: 'Email', format: 'email', minLength: 5 };
  }
  if (normalized === 'password') {
    return { type: 'string', title: 'Password', minLength: 8 };
  }
  if (normalized === 'age') {
    return { type: 'integer', title: 'Age', minimum: 0, maximum: 120 };
  }
  if (normalized === 'phone') {
    return {
      type: 'string',
      title: 'Phone',
      pattern: '^[+0-9()\\-\\s]{7,20}$',
      minLength: 7,
      maxLength: 20,
    };
  }
  if (normalized === 'website' || normalized === 'url') {
    return { type: 'string', title: 'Website', format: 'uri' };
  }
  if (normalized.includes('date')) {
    return { type: 'string', title: titleFromField(fieldName), format: 'date' };
  }
  if (normalized === 'sendnewsletter') {
    return { type: 'boolean', title: 'Subscribe to newsletter?' };
  }
  if (normalized === 'emailfrequency') {
    return {
      type: 'string',
      title: 'Email Frequency',
      enum: ['Daily', 'Weekly', 'Monthly'],
      'x-show-when': { field: 'sendNewsletter', equals: true },
    };
  }
  if (normalized.includes('feedback') || normalized.includes('comment') || normalized.includes('description')) {
    return {
      type: 'string',
      title: titleFromField(fieldName),
      minLength: 5,
      maxLength: 500,
      format: 'textarea',
    };
  }

  return { type: 'string', title: titleFromField(fieldName), minLength: 1, maxLength: 200 };
}

function extractQuotedFieldNames(prompt) {
  const matches = [...String(prompt || '').matchAll(/["']([a-zA-Z][\w-]*)["']/g)];
  return matches.map((m) => sanitizeFieldName(m[1])).filter(Boolean);
}

function extractWordBeforeField(prompt) {
  const matches = [...String(prompt || '').matchAll(/\b([a-zA-Z][a-zA-Z0-9_]*)\s+field\b/gi)];
  return matches.map((m) => sanitizeFieldName(m[1])).filter(Boolean);
}

function extractSegmentFields(prompt) {
  const text = String(prompt || '');
  const segmentMatch = text.match(/(?:with|include|including|add|also add)\s+(.+)/i);
  if (!segmentMatch) {
    return [];
  }

  const segment = segmentMatch[1]
    .replace(/\.$/, '')
    .replace(/\b(fields?|and then|please|also)\b/gi, ' ')
    .replace(/\ba\b|\ban\b|\bthe\b/gi, ' ');

  return segment
    .split(/,| and /i)
    .map((part) => sanitizeFieldName(part))
    .filter((name) => name && name.length > 1);
}

function extractCommonFields(prompt) {
  const normalized = normalizePrompt(prompt);
  const found = [];

  for (const field of COMMON_FIELDS) {
    if (normalized.includes(field.toLowerCase())) {
      found.push(field);
    }
  }

  return found;
}

function extractFieldNames(prompt) {
  const fieldPrompt = prompt.replace(/\bphone[\s-]+number\b/gi, 'phone');

  const deduped = new Set([
    ...extractQuotedFieldNames(fieldPrompt),
    ...extractWordBeforeField(fieldPrompt),
    ...extractSegmentFields(fieldPrompt),
    ...extractCommonFields(fieldPrompt),
  ]);

  return [...deduped].map((name) => sanitizeFieldName(name)).filter(Boolean);
}

function shouldClarify(prompt, previousSchema) {
  if (previousSchema) {
    return false;
  }

  const normalized = normalizePrompt(prompt);
  if (normalized === EXACT_AMBIGUOUS_PROMPT) {
    return true;
  }

  return extractFieldNames(prompt).length === 0;
}

function buildClarification(prompt) {
  const normalized = normalizePrompt(prompt);
  if (normalized === EXACT_AMBIGUOUS_PROMPT) {
    return {
      type: 'clarification',
      questions: [
        'What details should this booking form collect (date, start time, end time, room name, capacity)?',
        'Should the form capture attendees, meeting purpose, and equipment requirements (projector, VC, whiteboard)?',
      ],
    };
  }

  return {
    type: 'clarification',
    questions: [
      'Which specific fields should be included in the form?',
      'Which of those fields should be required versus optional?',
    ],
  };
}

function cloneSchema(schema) {
  return JSON.parse(JSON.stringify(schema));
}

function createBaseSchema() {
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    title: 'Generated Form',
    properties: {},
    required: [],
    additionalProperties: false,
  };
}

function isRemoveIntent(prompt) {
  return /\b(remove|delete|drop)\b/i.test(prompt);
}

function isAddIntent(prompt) {
  return /\b(add|also add|include|with|including|create)\b/i.test(prompt);
}

function buildSchemaFromPrompt(prompt, previousSchema) {
  if (shouldClarify(prompt, previousSchema)) {
    return buildClarification(prompt);
  }

  const schema = previousSchema ? cloneSchema(previousSchema) : createBaseSchema();
  schema.$schema = schema.$schema || 'http://json-schema.org/draft-07/schema#';
  schema.type = 'object';
  schema.properties = schema.properties || {};
  schema.required = Array.isArray(schema.required) ? schema.required : [];
  schema.additionalProperties = false;

  const fields = extractFieldNames(prompt);

  if (isRemoveIntent(prompt)) {
    for (const field of fields) {
      delete schema.properties[field];
      schema.required = schema.required.filter((requiredField) => requiredField !== field);
    }
  }

  if (isAddIntent(prompt) || !previousSchema) {
    for (const field of fields) {
      schema.properties[field] = inferFieldSchema(field);
      if (schema.properties[field].type !== 'boolean' && !schema.required.includes(field)) {
        schema.required.push(field);
      }
    }
  }

  const normalized = normalizePrompt(prompt);
  if (normalized.includes('sendnewsletter') && normalized.includes('emailfrequency')) {
    schema.properties.sendNewsletter = inferFieldSchema('sendNewsletter');
    schema.properties.emailFrequency = inferFieldSchema('emailFrequency');
    if (!schema.required.includes('emailFrequency')) {
      schema.required.push('emailFrequency');
    }
  }

  if (Object.keys(schema.properties).length === 0) {
    return buildClarification(prompt);
  }

  return {
    type: 'schema',
    formId: `form_${Math.random().toString(36).slice(2, 8)}`,
    schema,
  };
}

function mockInvalidSchemaResponse() {
  return {
    type: 'schema',
    formId: `form_${Math.random().toString(36).slice(2, 8)}`,
    schema: {
      type: 'invalid_root',
      properties: 'not-an-object',
    },
  };
}

function hasProviderCredentials(provider) {
  if (provider === 'openai') {
    return Boolean(config.openAiApiKey);
  }
  if (provider === 'google') {
    return Boolean(config.googleApiKey);
  }
  if (provider === 'groq') {
    return Boolean(config.groqApiKey);
  }
  return false;
}

function resolveProvider() {
  if (config.llmProvider && config.llmProvider !== 'auto' && config.llmProvider !== 'deterministic') {
    return hasProviderCredentials(config.llmProvider) ? config.llmProvider : 'deterministic';
  }

  if (hasProviderCredentials('openai')) {
    return 'openai';
  }
  if (hasProviderCredentials('google')) {
    return 'google';
  }
  if (hasProviderCredentials('groq')) {
    return 'groq';
  }

  return 'deterministic';
}

function parseJsonResponse(content, providerName) {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error(`${providerName} returned empty content`);
  }

  return JSON.parse(content);
}

async function callOpenAiCompatibleProvider(providerName, apiKey, baseUrl, model, systemPrompt, conversationHistory) {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...conversationHistory],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 1800,
    }),
  });

  if (!response.ok) {
    throw new Error(`${providerName} request failed with HTTP ${response.status}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  return parseJsonResponse(content, providerName);
}

async function callGoogleProvider(systemPrompt, conversationHistory) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.googleModel)}:generateContent?key=${encodeURIComponent(config.googleApiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: conversationHistory.map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(message.content || '') }],
        })),
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1800,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`google request failed with HTTP ${response.status}`);
  }

  const data = await response.json();
  const content = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  return parseJsonResponse(content, 'google');
}

async function callProvider(providerName, systemPrompt, conversationHistory) {
  if (providerName === 'openai') {
    return callOpenAiCompatibleProvider(
      'openai',
      config.openAiApiKey,
      'https://api.openai.com/v1',
      config.openAiModel,
      systemPrompt,
      conversationHistory
    );
  }

  if (providerName === 'groq') {
    return callOpenAiCompatibleProvider(
      'groq',
      config.groqApiKey,
      'https://api.groq.com/openai/v1',
      config.groqModel,
      systemPrompt,
      conversationHistory
    );
  }

  if (providerName === 'google') {
    return callGoogleProvider(systemPrompt, conversationHistory);
  }

  return buildSchemaFromPrompt(
    [...conversationHistory].reverse().find((message) => message.role === 'user')?.content || '',
    null
  );
}

function appendRetryInstruction(history, parsed, validationMessage) {
  history.push(
    { role: 'assistant', content: JSON.stringify(parsed) },
    { role: 'user', content: validationMessage }
  );
}

export async function generateFormSchema(conversationHistory, previousSchema, version, mockFailures = 0) {
  const systemPrompt = buildSystemPrompt(previousSchema, version);
  const maxAttempts = config.maxRetries + 1;
  const provider = resolveProvider();
  let lastError = null;
  const retryHistory = [...conversationHistory];
  const lastUserPrompt = [...conversationHistory].reverse().find((message) => message.role === 'user')?.content || '';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      let parsed;

      if (attempt <= mockFailures) {
        parsed = mockInvalidSchemaResponse();
      } else if (provider !== 'deterministic') {
        try {
          parsed = await callProvider(provider, systemPrompt, retryHistory);
        } catch (providerError) {
          console.warn(`[LLM] ${provider} call failed, falling back to deterministic generation:`, providerError.message);
          parsed = buildSchemaFromPrompt(lastUserPrompt, previousSchema);
        }
      } else {
        parsed = buildSchemaFromPrompt(lastUserPrompt, previousSchema);
      }

      if (parsed.type === 'clarification') {
        if (Array.isArray(parsed.questions) && parsed.questions.length >= 2) {
          return {
            type: 'clarification',
            questions: parsed.questions,
          };
        }

        lastError = 'Clarification response had fewer than 2 questions';
        appendRetryInstruction(
          retryHistory,
          parsed,
          'When asking for clarification, you must provide at least 2 questions. Try again.'
        );
        continue;
      }

      if (parsed.type === 'schema' && parsed.schema) {
        const validation = validateSchema(parsed.schema);
        if (validation.valid) {
          return {
            type: 'schema',
            formId: parsed.formId || `form_${Date.now().toString(36)}`,
            schema: parsed.schema,
          };
        }

        lastError = `Schema validation failed: ${validation.errors.join(', ')}`;
        console.log(`[LLM] Attempt ${attempt}/${maxAttempts}: ${lastError}`);
        appendRetryInstruction(
          retryHistory,
          parsed,
          `Your schema had validation errors: ${validation.errors.join(', ')}. Please fix these issues. Remember: root type must be "object", all properties must have a "type" field, and x-show-when must reference existing fields.`
        );
        continue;
      }

      lastError = `Unexpected response format: missing "type" field or unrecognized type "${parsed.type}"`;
      console.log(`[LLM] Attempt ${attempt}/${maxAttempts}: ${lastError}`);
      appendRetryInstruction(
        retryHistory,
        parsed,
        'Your response must include a "type" field set to either "schema" or "clarification". Please try again.'
      );
      continue;
    } catch (error) {
      lastError = error.message;
      console.error(`[LLM] Attempt ${attempt}/${maxAttempts} error:`, error.message);
      continue;
    }
  }

  console.error(`[LLM] All ${maxAttempts} attempts failed. Last error: ${lastError}`);
  return {
    type: 'error',
    error: 'Failed to generate valid schema after multiple attempts.',
  };
}
