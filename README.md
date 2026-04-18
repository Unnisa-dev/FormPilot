# Conversational Form Engine

A full-stack application where a conversational AI generates and iteratively refines JSON Schema Draft 7 forms from natural language.

## Features

- Multi-turn conversational form generation via `POST /api/form/generate`
- Multi-provider LLM support for OpenAI, Google Gemini, and Groq
- Deterministic ambiguity handling for unclear requests
- Server-side Draft 7 schema validation with retry logic
- Split-pane React UI:
  - Left: chat interface
  - Right: live form renderer
- Custom conditional field visibility using `x-show-when`
- Schema diff panel for version-to-version changes
- Export tools for JSON, schema copy, and cURL copy
- One-command container startup with health-gated dependency ordering

## Project Structure

- `backend/`: Express API, conversation state, schema generation, validation
- `frontend/`: React SPA for chat and live form rendering
- `docker-compose.yml`: full-stack orchestration

## Requirements

- Docker + Docker Compose

## Environment Setup

1. Create backend env file:

```bash
cp backend/.env.example backend/.env
```

2. (Optional) Create frontend env file:

```bash
cp frontend/.env.example frontend/.env
```

### Backend `.env` variables

- `API_PORT` (default: `8080`)
- `LLM_PROVIDER` (`auto`, `openai`, `google`, `groq`, or `deterministic`)
- `LLM_API_KEY` legacy alias for OpenAI keys
- `OPENAI_API_KEY` / `OPENAI_MODEL`
- `GOOGLE_API_KEY` / `GOOGLE_MODEL`
- `GROQ_API_KEY` / `GROQ_MODEL`
- `CORS_ORIGIN` (default: `http://localhost:3000`)
- `MAX_RETRIES` (default: `2`)
- `NODE_ENV` (default: `development`)

## Run with Docker

```bash
docker-compose up --build
```

Services:

- Backend: `http://localhost:8080`
- Frontend: `http://localhost:3000`

Health check:

- `GET http://localhost:8080/health` returns:

```json
{ "status": "healthy" }
```

## API Contract

### `POST /api/form/generate`

Request body:

```json
{
  "prompt": "string",
  "conversationId": "string (optional)"
}
```

Success response:

```json
{
  "formId": "string",
  "version": 1,
  "conversationId": "string",
  "schema": { "type": "object", "properties": {} }
}
```

Clarification response:

```json
{
  "status": "clarification_needed",
  "conversationId": "string",
  "questions": ["string", "string"]
}
```

Notes:

- If prompt is exactly `Make a form for booking a meeting room`, backend always returns clarification.
- Conversation-aware refinement increments `version` and modifies prior schema.
- Every schema is validated against Draft 7 meta-schema server-side.
- Retry behavior supports `mock_llm_failure` query param for testing:
  - `?mock_llm_failure=1`: should recover and return a valid schema
  - `?mock_llm_failure=3`: should return `500` with retry failure message

## Frontend Test Hooks (`data-testid`)

- `chat-pane`
- `form-renderer-pane`
- `field-<fieldName>` for each rendered field
- `schema-diff-panel`
- `export-panel`
- `export-json-button`
- `copy-code-button`
- `copy-curl-button`

## Architecture Summary

Backend responsibilities:

- Manage in-memory conversation state keyed by `conversationId`
- Generate schema/clarification from user prompt
- Route requests to OpenAI, Google Gemini, or Groq when credentials are available
- Validate generated schemas before responding
- Retry generation failures up to configured maximum

Frontend responsibilities:

- Capture user prompts and display conversational history
- Render live form from latest schema
- Apply `x-show-when` conditional visibility
- Show schema diffs between versions
- Support export and copy actions

## Local Development (without Docker)

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Design Choices

- Deterministic fallback generator enables reliable behavior in environments without a live LLM key.
- Draft 7 validation and compile checks guard against invalid or malformed schemas.
- In-memory conversation management keeps implementation simple while preserving multi-turn behavior.
- Custom schema extension (`x-show-when`) is implemented in the renderer for conditional UI behavior.
