const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function generateForm(prompt, conversationId = null) {
  const body = { prompt };
  if (conversationId) {
    body.conversationId = conversationId;
  }

  const response = await fetch(`${API_URL}/api/form/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok && !data.status) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }

  return data;
}

export async function checkHealth() {
  const response = await fetch(`${API_URL}/health`);
  return response.json();
}

export function getApiUrl() {
  return API_URL;
}
