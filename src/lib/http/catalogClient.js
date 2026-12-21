import { API_BASE_URL } from '@/lib/http/config';
export const catalogClient = {
  async blogs(signal) {
    const items = [];
    for (let page = 1; ; page++) {
      const response = await fetch(`${API_BASE_URL}/blogs?page=${page}&pageSize=100`, { signal, cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok || !Array.isArray(payload.data?.items) || !Number.isInteger(payload.data.total)) throw new Error(payload.error?.message || 'Articles could not be loaded.');
      items.push(...payload.data.items);
      if (items.length >= payload.data.total) return items;
      if (!payload.data.items.length) throw new Error('Incomplete article response.');
    }
  },
  async blog(slug, signal) {
    const response = await fetch(`${API_BASE_URL}/blogs/${encodeURIComponent(slug)}`, { signal, cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok) throw Object.assign(new Error(payload.error?.message || 'Article could not be loaded.'), { status: response.status });
    if (!payload.data?.slug || !payload.data?.content) throw new Error('Invalid article response.');
    return payload.data;
  },
  async categories(signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15000);
    try {
      const items = [];
      for (let page = 1; ; page++) {
        const response = await fetch(`${API_BASE_URL}/catalog/categories?page=${page}&pageSize=100`, { signal: controller.signal, cache: 'no-store' });
        const payload = await response.json();
        if (!response.ok || !Array.isArray(payload.data?.items) || !Number.isInteger(payload.data.total)) throw new Error('Invalid category response');
        items.push(...payload.data.items);
        if (items.length >= payload.data.total) return items;
        if (!payload.data.items.length) throw new Error('Incomplete category response');
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error('Categories could not be loaded. Please try again.');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  },
  async reviews(id, page = 1, signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15000);
    try {
      const response = await fetch(
        `${API_BASE_URL}/catalog/products/${encodeURIComponent(id)}/reviews?page=${page}&pageSize=10`,
        { signal: controller.signal, cache: 'no-store' },
      );
      const payload = await response.json();
      if (
        !response.ok ||
        !Array.isArray(payload.data?.items) ||
        !payload.data?.summary
      )
        throw new Error(
          payload.error?.message ||
            'Reviews could not be loaded. Please try again.',
        );
      return payload.data;
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error(
        error.name === 'AbortError'
          ? 'Reviews timed out. Please try again.'
          : 'Reviews could not be loaded. Please try again.',
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  },
  async product(slug, signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15000);
    try {
      const response = await fetch(
        `${API_BASE_URL}/catalog/products/${encodeURIComponent(slug)}`,
        { signal: controller.signal },
      );
      const payload = await response.json();
      if (!response.ok)
        throw Object.assign(
          new Error(
            payload?.error?.message || 'Product details could not be loaded.',
          ),
          { status: response.status },
        );
      if (!payload.data?.id || !Array.isArray(payload.data.gallery))
        throw new Error('The product response was invalid.');
      return payload.data;
    } catch (error) {
      if (signal?.aborted) throw error;
      if (error.name === 'AbortError')
        throw new Error('Product details timed out. Please try again.');
      throw error;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  },
  async products(signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 30000);
    try {
      const items = [];
      for (let page = 1; ; page++) {
        const response = await fetch(
          `${API_BASE_URL}/catalog/products?page=${page}&pageSize=100`,
          { signal: controller.signal },
        );
        const payload = await response.json();
        if (
          !response.ok ||
          !Array.isArray(payload?.data?.items) ||
          !Number.isInteger(payload.data.total)
        )
          throw new Error('Invalid catalogue response');
        items.push(...payload.data.items);
        if (items.length >= payload.data.total) return items;
        if (!payload.data.items.length)
          throw new Error('Incomplete catalogue response');
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error('Products could not be loaded. Please try again.');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  },
};
