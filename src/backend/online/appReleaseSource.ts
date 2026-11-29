import { AppUpdateFailure } from '../domain/updates/appUpdateFailure';

const RELEASE_ENDPOINT = 'https://api.github.com/repos/theyhatedxve/jw-timer/releases/latest';
const TIMEOUT_MS = 10_000;
const MAX_RESPONSE_LENGTH = 256_000;

export async function fetchLatestAppRelease(signal: AbortSignal): Promise<unknown> {
  const request = new AbortController();
  let timedOut = false;
  const abort = () => request.abort();
  if (signal.aborted) throw new AppUpdateFailure('cancelled');
  signal.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(() => { timedOut = true; request.abort(); }, TIMEOUT_MS);
  try {
    const response = await fetch(RELEASE_ENDPOINT, {
      signal: request.signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (signal.aborted) throw new AppUpdateFailure('cancelled');
    if (timedOut) throw new AppUpdateFailure('timeout');
    if (response.status === 404) return null;
    if (response.status === 429 ||
        (response.status === 403 && (response.headers.get('x-ratelimit-remaining') === '0' ||
          response.headers.has('retry-after')))) throw new AppUpdateFailure('rate-limit');
    if (!response.ok) throw new AppUpdateFailure('server');
    const body = await response.text();
    if (signal.aborted) throw new AppUpdateFailure('cancelled');
    if (timedOut) throw new AppUpdateFailure('timeout');
    if (body.length > MAX_RESPONSE_LENGTH) throw new AppUpdateFailure('metadata');
    try { return JSON.parse(body) as unknown; }
    catch { throw new AppUpdateFailure('metadata'); }
  } catch (error) {
    if (signal.aborted) throw new AppUpdateFailure('cancelled');
    if (timedOut) throw new AppUpdateFailure('timeout');
    if (error instanceof AppUpdateFailure) throw error;
    throw new AppUpdateFailure('network');
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}
