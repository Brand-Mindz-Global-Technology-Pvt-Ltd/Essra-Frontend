import { useCallback, useEffect, useState } from 'react';
import { adminClient, AdminClientError } from '@/lib/http/adminClient';

export default function useAdminData(resource, query = {}) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: null });
  const queryString = new URLSearchParams(query).toString();
  const key = `${resource}?${queryString}#${revision}`;
  useEffect(() => {
    const controller = new AbortController();
    // Strict Mode cleans up its first effect before this microtask. Do not start
    // a network request for an effect that has already been disposed.
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Request cancelled', 'AbortError');
        return adminClient.get(resource, {
          query: Object.fromEntries(new URLSearchParams(queryString)),
          signal: controller.signal,
        });
      })
      .then((data) => {
        if (
          resource !== 'dashboard' &&
          resource !== 'profile' &&
          resource !== 'settings' &&
          (!Array.isArray(data?.items) ||
            data.items.some(
              (item) =>
                !item ||
                typeof item !== 'object' ||
                !['string', 'number'].includes(typeof item.id),
            ) ||
            new Set(data.items.map((item) => item.id)).size !==
              data.items.length ||
            !Number.isInteger(data.total) ||
            data.total < data.items.length)
        ) {
          throw new AdminClientError(
            'The admin service returned an invalid collection.',
            502,
          );
        }
        if (!data || typeof data !== 'object' || Array.isArray(data))
          throw new AdminClientError(
            'The admin service returned invalid data.',
            502,
          );
        if (
          data.fields != null &&
          (!Array.isArray(data.fields) ||
            data.fields.some(
              (field) =>
                !field ||
                typeof field.name !== 'string' ||
                typeof field.label !== 'string' ||
                (field.type === 'select' &&
                  (!Array.isArray(field.options) ||
                    field.options.some(
                      (option) =>
                        !option ||
                        !['string', 'number'].includes(typeof option.value) ||
                        typeof option.label !== 'string',
                    ))),
            ))
        ) {
          throw new AdminClientError(
            'The admin service returned invalid form fields.',
            502,
          );
        }
        if (
          data.statuses != null &&
          (!Array.isArray(data.statuses) ||
            data.statuses.some((status) => typeof status !== 'string'))
        ) {
          throw new AdminClientError(
            'The admin service returned invalid filters.',
            502,
          );
        }
        if (!controller.signal.aborted) setState({ key, data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ key, data: null, error });
      });
    return () => controller.abort();
  }, [key, queryString, resource]);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  return {
    data: state.key === key ? state.data : null,
    error: state.key === key ? state.error : null,
    loading: state.key !== key,
    reload,
  };
}
