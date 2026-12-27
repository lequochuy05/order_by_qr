const CHUNK_RELOAD_STORAGE_KEY = 'qros:chunk-reload-ts';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

export const handleChunkPreloadError = (
  event,
  {
    storage = typeof window !== 'undefined' ? window.sessionStorage : null,
    reload = typeof window !== 'undefined' ? () => window.location.reload() : () => {},
    now = () => Date.now(),
  } = {},
) => {
  const currentTime = now();
  try {
    if (storage) {
      const lastAttempt = Number(storage.getItem(CHUNK_RELOAD_STORAGE_KEY) || 0);
      if (Number.isFinite(lastAttempt) && lastAttempt > 0 && currentTime - lastAttempt < CHUNK_RELOAD_COOLDOWN_MS) {
        return false;
      }
      storage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(currentTime));
    } else {
      return false;
    }
  } catch {
    return false;
  }

  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  reload();
  return true;
};

export const registerChunkLoadRecovery = (targetWindow = typeof window !== 'undefined' ? window : null) => {
  if (!targetWindow || typeof targetWindow.addEventListener !== 'function') {
    return () => {};
  }
  const listener = (event) => handleChunkPreloadError(event);
  targetWindow.addEventListener('vite:preloadError', listener);
  return () => targetWindow.removeEventListener('vite:preloadError', listener);
};

export { CHUNK_RELOAD_COOLDOWN_MS, CHUNK_RELOAD_STORAGE_KEY };
