import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from './useDebounce';

type Value = string | number | boolean | null | undefined;

/**
 * Keeps list state (page, limit, search, filters) in the URL query string so links
 * like `/trips?user=<id>` work and the back button restores state.
 */
export function useUrlState(defaults: { limit?: number } = {}) {
  const [params, setSearchParams] = useSearchParams();

  const get = useCallback((key: string) => params.get(key) ?? undefined, [params]);

  const page = Math.max(1, Number(params.get('page')) || 1);
  const limit = Math.max(1, Number(params.get('limit')) || defaults.limit || 10);

  /** Merge updates into the URL. Filter changes reset `page` unless it's set explicitly. */
  const set = useCallback(
    (updates: Record<string, Value>, opts: { resetPage?: boolean; replace?: boolean } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(updates)) {
            if (v === undefined || v === null || v === '' || v === 'all') next.delete(k);
            else next.set(k, String(v));
          }
          const resetPage = opts.resetPage ?? !('page' in updates);
          if (resetPage) next.delete('page');
          return next;
        },
        { replace: opts.replace ?? false },
      );
    },
    [setSearchParams],
  );

  return { params, get, page, limit, set };
}

/** Local input state for the search box, debounced into the `searchTerm` URL param. */
export function useUrlSearch(urlState: ReturnType<typeof useUrlState>, key = 'searchTerm', delay = 400) {
  const urlValue = urlState.get(key) ?? '';
  const [value, setValue] = useState(urlValue);
  const debounced = useDebounce(value, delay);

  // Sync from URL (e.g. back button) when it changes externally.
  useEffect(() => {
    setValue((v) => (v.trim() === urlValue ? v : urlValue));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlValue]);

  useEffect(() => {
    const trimmed = debounced.trim();
    if (trimmed !== urlValue) urlState.set({ [key]: trimmed }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return useMemo(() => ({ value, setValue, term: urlValue }), [value, urlValue]);
}
