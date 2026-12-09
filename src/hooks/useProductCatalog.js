import { useCallback, useEffect, useState } from 'react';
import { catalogClient } from '@/lib/http/catalogClient';
const emptyProducts = [];
export default function useProductCatalog(
  api = catalogClient,
  { enabled = true } = {},
) {
  const [state, setState] = useState({
    products: [],
    loading: true,
    error: '',
  });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Request cancelled', 'AbortError');
        return api.products(controller.signal);
      })
      .then((products) => {
        if (!controller.signal.aborted)
          setState({ products, loading: false, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ products: [], loading: false, error: error.message });
      });
    return () => controller.abort();
  }, [api, revision, enabled]);
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => reload();
    window.addEventListener('focus', refresh);
    window.addEventListener('essra:catalog-updated', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('essra:catalog-updated', refresh);
    };
  }, [reload, enabled]);
  return {
    ...(enabled
      ? state
      : { products: emptyProducts, loading: false, error: '' }),
    reload,
  };
}
