import { useState, useEffect } from 'react';

/**
 * Delays updating a value until `delay` ms have passed since the last change.
 * Useful for search inputs so you don't fire a request on every keystroke.
 *
 * Usage:
 *   const debouncedQuery = useDebounce(query, 400);
 *   useEffect(() => { fetchResults(debouncedQuery); }, [debouncedQuery]);
 */
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default useDebounce;
