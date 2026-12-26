import { useEffect, useRef } from 'react';

// Calls `callback` immediately and then every `intervalMs`.
// Skips while the tab is hidden and refreshes as soon as the tab is visible again.
export const usePolling = (callback, intervalMs) => {
  const latestCallback = useRef(callback);

  useEffect(() => {
    latestCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const run = () => {
      if (!document.hidden) latestCallback.current();
    };

    run();
    const timer = setInterval(run, intervalMs);
    document.addEventListener('visibilitychange', run);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', run);
    };
  }, [intervalMs]);
};