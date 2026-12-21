import { API_BASE_URL } from './config.js';

export async function sendContactMessage(values, { fetchImpl = fetch } = {}) {
  const body = {
    name: values.name,
    email: values.email,
    phone: values.phone,
    orderId: values.orderId || '',
    departmentId: values.departmentId,
    message: values.message,
    website: values.website || '',
    attachment: values.attachment ?? null,
  };
  if (typeof body.departmentId !== 'string' || !body.departmentId)
    throw new Error('Please choose an available enquiry department.');
  const response = await fetchImpl(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok && response.status === 429) {
    const retryAfter = Number(response.headers.get('Retry-After'));
    const waitMessage = Number.isFinite(retryAfter) && retryAfter > 0
      ? `Please try again in about ${Math.ceil(retryAfter / 60)} minute${Math.ceil(retryAfter / 60) === 1 ? '' : 's'}.`
      : 'Please wait a while before sending another enquiry.';
    throw new Error(payload?.error?.message || `We’ve received several enquiries from this connection. ${waitMessage}`);
  }
  if (!response.ok)
    throw new Error(
      payload?.error?.details?.[0]?.message || payload?.error?.message ||
        'Your message could not be sent. Please try again.',
    );
  if (payload?.data?.received !== true)
    throw new Error('The contact service returned an invalid response.');
  return payload.data;
}

export async function getContactOptions({ fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${API_BASE_URL}/contact/options`, {
    credentials: 'omit',
    signal: AbortSignal.timeout(12000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(payload?.data?.departments))
    throw new Error('Enquiry subjects are temporarily unavailable. Please try again.');
  return payload.data.departments;
}
