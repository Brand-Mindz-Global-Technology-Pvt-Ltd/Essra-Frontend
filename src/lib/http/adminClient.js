import { ADMIN_API_BASE_URL } from './config.js';
import { adminAuthClient } from './adminAuthClient.js';

const resources = new Set([
  'dashboard',
  'customers',
  'categories',
  'products',
  'orders',
  'offers',
  'enquiries',
  'blogs',
  'settings',
  'payments',
]);

export class AdminClientError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function createAdminClient({
  baseUrl = ADMIN_API_BASE_URL,
  fetchImpl = (...args) => fetch(...args),
  getCsrfToken,
} = {}) {
  async function request(
    resource,
    {
      query = {},
      signal,
      method = 'GET',
      body,
      id,
      responseType = 'json',
      subresource,
      childId,
    } = {},
  ) {
    if (!resources.has(resource))
      throw new AdminClientError('Unknown admin resource.');
    const params = new URLSearchParams(
      Object.entries(query).filter(
        ([, value]) => value !== '' && value != null,
      ),
    );
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timeout = setTimeout(abort, responseType === 'blob' ? 120000 : 15000);
    try {
      const csrfToken = method !== 'GET' ? await getCsrfToken?.() : null;
      if (method !== 'GET' && !csrfToken)
        throw new AdminClientError('Sign in again before saving changes.', 401);
      const response = await fetchImpl(
        `${baseUrl.replace(/\/$/, '')}/${resource}${id != null ? `/${encodeURIComponent(id)}` : ''}${subresource ? `/${encodeURIComponent(subresource)}` : ''}${childId ? `/${encodeURIComponent(childId)}` : ''}${params.size ? `?${params}` : ''}`,
        {
          method,
          signal: controller.signal,
          credentials: 'include',
          headers: {
            ...(body !== undefined
              ? { 'Content-Type': 'application/json' }
              : {}),
            ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        },
      );
      if (response.status === 204) return null;
      if (response.ok && ['blob', 'attachment'].includes(responseType)) {
        const contentType = response.headers.get('Content-Type')?.toLowerCase() || '';
        if (responseType === 'blob' ? !contentType.startsWith('text/csv') : !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].some((type) => contentType.startsWith(type)))
          throw new AdminClientError(
            'The admin service returned an invalid file.',
            502,
          );
        return await response.blob();
      }
      let payload;
      try {
        payload = await response.json();
      } catch {
        /* A proxy can return HTML. */
      }
      if (!response.ok) {
        const message =
          response.status === 404
            ? payload?.error?.message === 'Endpoint not found.' &&
              resource === 'orders' &&
              id
              ? 'The order details endpoint is not available on the API yet. Deploy the latest Essra backend, then try again.'
              : payload?.error?.message ||
                'The requested admin endpoint or record was not found.'
            : response.status === 401
              ? 'Sign in to access admin data.'
              : response.status === 403
                ? 'Your account does not have permission to access this admin resource.'
                : payload?.error?.message ||
                  'The admin service is unavailable. Please try again.';
        throw new AdminClientError(
          message,
          response.status,
          payload?.error?.details || [],
        );
      }
      if (!payload || !Object.hasOwn(payload, 'data'))
        throw new AdminClientError(
          'The admin service returned an invalid response.',
          502,
        );
      return payload.data;
    } catch (error) {
      if (signal?.aborted)
        throw new DOMException('Request cancelled', 'AbortError');
      if (error.status === 401 && typeof window !== 'undefined')
        window.dispatchEvent(new window.Event('essra:admin-session-expired'));
      if (error instanceof AdminClientError) throw error;
      if (Number.isInteger(error.status) && error.status > 0)
        throw new AdminClientError(error.message, error.status, error.details);
      throw new AdminClientError(
        error.name === 'AbortError'
          ? 'The admin request timed out. Please try again.'
          : 'Unable to reach the admin service. Please try again.',
      );
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', abort);
    }
  }
  return {
    orderFinancials: (id, signal) =>
      request('orders', { id, subresource: 'financial-records', signal }),
    recordOrderFinancial: (id, body) =>
      request('orders', {
        id,
        subresource: 'financial-records',
        method: 'POST',
        body,
      }),
    updateOrderFinancial: (id, recordId, body) =>
      request('orders', {
        id,
        subresource: 'financial-records',
        childId: recordId,
        method: 'PATCH',
        body,
      }),
    reconcileOrderFinancial: (id, body) =>
      request('orders', {
        id,
        subresource: 'financial-reconciliation',
        method: 'PUT',
        body,
      }),
    customerSummary: (id, signal) =>
      request('customers', { id, subresource: 'summary', signal }),
    customerOrders: (id, query, signal) =>
      request('customers', { id, subresource: 'orders', query, signal }),
    customerOrder: (id, orderId, signal) =>
      request('customers', {
        id,
        subresource: 'orders',
        childId: orderId,
        signal,
      }),
    saveCustomerNotes: (id, notes, expectedRevision) =>
      request('customers', {
        id,
        subresource: 'notes',
        method: 'PATCH',
        body: { notes, expectedRevision },
      }),
    exportCustomers: (query, signal) =>
      request('customers', {
        query,
        signal,
        id: 'export',
        responseType: 'blob',
      }),
    productReviews: (id, query, signal) =>
      request('products', { id, subresource: 'reviews', query, signal }),
    moderateProductReview: (id, reviewId, body) =>
      request('products', {
        id,
        subresource: 'reviews',
        childId: reviewId,
        method: 'PATCH',
        body,
      }),
    paymentList: (query, signal) => request('payments', { query, signal }),
    paymentDetails: (id, signal) => request('payments', { id, signal }),
    recheckPayment: (id) => request('payments', { id, subresource: 'recheck', method: 'POST', body: {} }),
    reconcilePayments: (limit = 10) => request('payments', { subresource: 'reconcile', method: 'POST', body: { limit } }),
    sandboxPaymentConfig: (signal) => request('payments', { id: 'sandbox', subresource: 'config', signal }),
    sandboxPaymentList: (query, signal) => request('payments', { id: 'sandbox', query, signal }),
    createSandboxPayment: (requestId) => request('payments', { id: 'sandbox', subresource: 'create-order', method: 'POST', body: { requestId } }),
    retrySandboxPayment: (orderId, requestId) => request('payments', { id: 'sandbox', subresource: orderId, childId: 'retry', method: 'POST', body: { requestId } }),
    recheckSandboxPayment: (id) => request('payments', { id: 'sandbox', subresource: id, childId: 'recheck', method: 'POST', body: {} }),
    enquiryList: (query, signal) => request('enquiries', { query, signal }),
    enquiryDetails: (id, signal) => request('enquiries', { id, signal }),
    updateEnquiry: (id, body) => request('enquiries', { id, method: 'PATCH', body }),
    enquiryAttachment: (id, signal) => request('enquiries', { id, subresource: 'attachment', signal, responseType: 'attachment' }),
    enquiryDepartments: (signal) => request('enquiries', { subresource: 'departments', signal }),
    saveEnquiryDepartment: (body, id) => request('enquiries', { subresource: 'departments', childId: id, method: id ? 'PATCH' : 'POST', body }),
    get: (resource, options) => request(resource, options),
    save: (resource, body, id) =>
      request(resource, { method: id == null ? 'POST' : 'PATCH', body, id }),
    update: (resource, body) => request(resource, { method: 'PATCH', body }),
    remove: (resource, id) =>
      request(resource, { method: 'DELETE', body: {}, id }),
  };
}

export const adminClient = createAdminClient({
  baseUrl: ADMIN_API_BASE_URL,
  getCsrfToken: async () => (await adminAuthClient.me()).csrfToken,
});
