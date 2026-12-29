type Entry<T> = { value: T; loadedAt: number };

type Options = {
  /** How long a value is served without asking again */
  ttlMs: number;
  /** How long an old value may still be served when loading fails */
  maxStaleMs: number;
  maxEntries: number;
  now?: () => number;
};

/**
 * Keeps results in memory for a short time. Calls for the same key share one load,
 * and a failed load falls back to the last good value.
 */
export function createTtlCache<T>(load: (key: string) => Promise<T>, options: Options) {
  const { ttlMs, maxStaleMs, maxEntries, now = Date.now } = options;
  const entries = new Map<string, Entry<T>>();
  const pending = new Map<string, Promise<T>>();

  const reload = async (key: string): Promise<T> => {
    try {
      const value = await load(key);
      entries.delete(key);
      entries.set(key, { value, loadedAt: now() });
      if (entries.size > maxEntries) entries.delete(entries.keys().next().value as string);
      return value;
    } catch (error) {
      const old = entries.get(key);
      if (!old || now() - old.loadedAt > maxStaleMs) throw error;
      console.error(`Could not refresh ${key}, showing the last copy:`, error);
      return old.value;
    } finally {
      pending.delete(key);
    }
  };

  return (key: string): Promise<T> => {
    const entry = entries.get(key);
    if (entry && now() - entry.loadedAt < ttlMs) return Promise.resolve(entry.value);
    const running = pending.get(key) ?? reload(key);
    pending.set(key, running);
    return running;
  };
}
