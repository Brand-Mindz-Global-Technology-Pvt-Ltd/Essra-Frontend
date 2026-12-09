import { useCallback, useEffect, useState } from 'react';
import { catalogClient } from '@/lib/http/catalogClient';
export default function useProductCatalog(api = catalogClient) {
  const [state, setState] = useState({
    products: [],
    loading: true,
    error: '',
  });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    api
      .products(controller.signal)
      .then((products) => {
        if (!controller.signal.aborted)
          setState({ products, loading: false, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ products: [], loading: false, error: error.message });
      });
    return () => controller.abort();
  }, [api, revision]);
  useEffect(() => {
    const refresh = () => reload();
    window.addEventListener('focus', refresh);
    window.addEventListener('essra:catalog-updated', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('essra:catalog-updated', refresh);
    };
  }, [reload]);
  return { ...state, reload };
}
