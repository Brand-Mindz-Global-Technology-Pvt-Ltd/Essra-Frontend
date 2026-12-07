import { API_BASE_URL } from './config.js';

export async function sendContactMessage(values, { fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(30000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      payload?.error?.details?.[0]?.message || payload?.error?.message ||
        'Your message could not be sent. Please try again.',
    );
  if (payload?.data?.sent !== true)
    throw new Error('The contact service returned an invalid response.');
}
