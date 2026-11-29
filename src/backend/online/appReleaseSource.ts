const RELEASE_ENDPOINT = 'https://api.github.com/repos/theyhatedxve/jw-timer/releases/latest';
const TIMEOUT_MS = 10_000;
const MAX_RESPONSE_LENGTH = 256_000;

export async function fetchLatestAppRelease(signal: AbortSignal): Promise<unknown> {
  const request = new AbortController();
  const abort = () => request.abort();
  if (signal.aborted) throw new Error('Update check cancelled');
  signal.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, TIMEOUT_MS);
  try {
    const response = await fetch(RELEASE_ENDPOINT, {
      signal: request.signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Release lookup failed');
    const body = await response.text();
    if (body.length > MAX_RESPONSE_LENGTH) throw new Error('Release response too large');
    return JSON.parse(body) as unknown;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}
