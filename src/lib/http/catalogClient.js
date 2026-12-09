import { API_BASE_URL } from '@/lib/http/config';
export const catalogClient = {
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
