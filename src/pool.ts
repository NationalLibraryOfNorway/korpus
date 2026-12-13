/** How many expressions of one search are sent at once: fast for a handful, gentle on the server for many. */
export const QUERY_CONCURRENCY = 4;

/**
 * Runs `task` for every item with at most `limit` running at a time, in input order as slots free up.
 * Each task reports its own result (so the caller can show results as they come); a failure rejects
 * the whole run once the tasks already started have settled.
 */
export async function runPooled<T>(items: T[], limit: number, task: (item: T, index: number) => Promise<void>): Promise<void> {
  let next = 0;
  let firstError: unknown = null;
  const worker = async () => {
    while (next < items.length && firstError === null) {
      const i = next++;
      try {
        await task(items[i], i);
      } catch (err) {
        if (firstError === null) firstError = err;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  if (firstError !== null) throw firstError;
}
