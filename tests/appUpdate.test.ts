import assert from 'node:assert/strict';
import test from 'node:test';
import { AppUpdateFailure } from '../src/backend/domain/updates/appUpdateFailure';
import { fetchLatestAppRelease } from '../src/backend/online/appReleaseSource';

import { createAppUpdateService, isNewerVersion } from '../src/backend/services/appUpdateService';

const release = (tag = 'v0.0.4') => ({
  tag_name: tag, draft: false, prerelease: false,
  assets: [{ name: 'JWTimer.apk', state: 'uploaded', size: 1024, digest: 'sha256:' + 'a'.repeat(64) }],
});
const signal = () => new AbortController().signal;

test('versions compare numeric components and reject prerelease or malformed tags', () => {
  assert.equal(isNewerVersion('v0.0.10', '0.0.3'), true);
  assert.equal(isNewerVersion('1.0.0', '0.99.99'), true);
  for (const version of ['v0.0.3', 'v0.0.2', 'v0.0.4-beta', 'v00.0.4', '../evil']) {
    assert.equal(isNewerVersion(version, '0.0.3'), false);
  }
});

function setup(fetchLatest: (signal: AbortSignal) => Promise<unknown> = async () => release()) {
  let last: number | null = null;
  let now = 100_000_000;
  const service = createAppUpdateService({
    installedVersion: '0.0.3', readLastAttempt: () => last,
    writeLastAttempt: value => { last = value; },
    fetchLatest, now: () => now,
  });
  return { service, advance: (milliseconds: number) => { now += milliseconds; }, last: () => last };
}

test('automatic checks persist a 24-hour limit; manual checks bypass it', async () => {
  let calls = 0;
  const { service, advance } = setup(async () => { calls += 1; return release(); });
  assert.equal((await service.check(false, signal())).status, 'available');
  assert.equal((await service.check(false, signal())).status, 'skipped');
  assert.equal((await service.check(true, signal())).status, 'available');
  advance(24 * 60 * 60 * 1000);
  assert.equal((await service.check(false, signal())).status, 'available');
  assert.equal(calls, 3);
});

test('only a stable published release with an APK can trigger an update', async () => {
  for (const payload of [
    {}, '<html>', { ...release(), draft: true }, { ...release(), prerelease: true },
    { ...release(), assets: [] }, release('v0.0.4-beta'), { ...release(), tag_name: '../../evil' },
  ]) {
    assert.equal((await setup(async () => payload).service.check(true, signal())).status, 'unavailable');
  }
  assert.equal((await setup(async () => null).service.check(true, signal())).status, 'none');
  assert.equal((await setup(async () => release('v0.0.3')).service.check(true, signal())).status, 'current');
  assert.equal((await setup(async () => release('v0.0.2')).service.check(true, signal())).status, 'current');
});

test('APK URL is constructed from the fixed repository, never the payload URL', async () => {
  const result = await setup(async () => ({ ...release(), html_url: 'https://evil.invalid' }))
    .service.check(true, signal());
  assert.deepEqual(result, {
    status: 'available', version: '0.0.4',
    asset: {
      url: 'https://github.com/theyhatedxve/jw-timer/releases/download/v0.0.4/JWTimer.apk',
      size: 1024, sha256: 'a'.repeat(64),
    },
  });
});

test('offline failures do not throw and automatic retries wait until the next interval', async () => {
  const { service } = setup(async () => { throw new Error('offline'); });
  assert.equal((await service.check(false, signal())).status, 'unavailable');
  assert.equal((await service.check(false, signal())).status, 'skipped');
  assert.equal((await service.check(true, signal())).status, 'unavailable');
});

test('overlapping checks are suppressed and cancellation ignores a late result', async () => {
  let finish!: (value: unknown) => void;
  const { service } = setup(() => new Promise(resolve => { finish = resolve; }));
  const controller = new AbortController();
  const pending = service.check(false, controller.signal);
  assert.equal((await service.check(true, signal())).status, 'busy');
  controller.abort();
  finish(release());
  assert.deepEqual(await pending, { status: 'unavailable', reason: 'cancelled' });
});

test('clock rollback permits a new check, and preference deletion restores first-use behavior', async () => {
  const { service, advance } = setup();
  await service.check(false, signal());
  advance(-1000);
  assert.equal((await service.check(false, signal())).status, 'available');
  assert.equal((await setup().service.check(false, signal())).status, 'available');
});

test('GitHub source distinguishes no release, HTTP errors, and malformed JSON', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
  assert.equal(await fetchLatestAppRelease(signal()), null);
  request.mock.mockImplementation(async () => new Response('', { status: 403 }));
  await assert.rejects(fetchLatestAppRelease(signal()));
  request.mock.mockImplementation(async () => new Response('<html>', { status: 200 }));
  await assert.rejects(fetchLatestAppRelease(signal()));
  request.mock.mockImplementation(async () => new Response('x'.repeat(256_001)));
  await assert.rejects(fetchLatestAppRelease(signal()));
});

test('GitHub source sends only the public lookup and rejects pre-cancelled checks', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(release())));
  assert.deepEqual(await fetchLatestAppRelease(signal()), release());
  const call = request.mock.calls[0];
  assert.equal(call?.arguments[0], 'https://api.github.com/repos/theyhatedxve/jw-timer/releases/latest');
  assert.equal(call?.arguments[1]?.body, undefined);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(fetchLatestAppRelease(controller.signal));
  assert.equal(request.mock.callCount(), 1);
});

test('GitHub source aborts requests after ten seconds', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', async (_url: Parameters<typeof fetch>[0], options?: Parameters<typeof fetch>[1]) => new Promise<Response>((_resolve, reject) => {
    options?.signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
  }));
  const result = fetchLatestAppRelease(signal());
  const rejected = assert.rejects(result, (error: unknown) => error instanceof AppUpdateFailure && error.reason === 'timeout');
  t.mock.timers.tick(10_000);
  await rejected;
});

test('pre-cancelled checks and storage failures do not request a release', async () => {
  let requests = 0;
  const { service, last } = setup(async () => { requests += 1; return release(); });
  const controller = new AbortController();
  controller.abort();
  assert.equal((await service.check(false, controller.signal)).status, 'unavailable');
  assert.equal(requests, 0);
  assert.equal(last(), null);

  const failing = createAppUpdateService({
    installedVersion: '0.0.3',
    readLastAttempt: () => { throw new Error('locked'); },
    writeLastAttempt: () => { throw new Error('locked'); },
    fetchLatest: async () => { requests += 1; return release(); },
  });
  assert.equal((await failing.check(true, signal())).status, 'unavailable');
  assert.equal(requests, 0);
});

test('APK assets require bounded size, safe filenames, and a SHA-256 digest', async () => {
  const valid = release().assets[0];
  for (const fields of [
    { size: 0 }, { size: -1 }, { size: 1.5 }, { size: 512 * 1024 * 1024 + 1 },
    { digest: null }, { digest: 'sha256:bad' }, { digest: 'md5:' + 'a'.repeat(64) },
    { name: '../app.apk' }, { name: 'app%2f.apk' }, { name: 'app.apk?download=1' },
    { state: 'new' },
  ]) {
    const candidate = { ...release(), assets: [{ ...valid, ...fields }] };
    assert.equal((await setup(async () => candidate).service.check(true, signal())).status, 'unavailable');
  }
});

test('multiple APK variants are rejected instead of guessing device compatibility', async () => {
  const candidate = { ...release(), assets: [
    { ...release().assets[0], name: 'arm64.apk' },
    { ...release().assets[0], name: 'x86.apk' },
  ] };
  assert.equal((await setup(async () => candidate).service.check(true, signal())).status, 'unavailable');
});

test('asset download URLs from the server cannot redirect the initial request to another host', async () => {
  const candidate = { ...release(), assets: [
    { ...release().assets[0], browser_download_url: 'http://evil.invalid/app.apk' },
  ] };
  const result = await setup(async () => candidate).service.check(true, signal());
  assert.equal(result.status, 'available');
  if (result.status === 'available') {
    assert.equal(result.asset.url, 'https://github.com/theyhatedxve/jw-timer/releases/download/v0.0.4/JWTimer.apk');
  }
});

test('typed lookup failures keep sanitized reasons and a manual retry can succeed', async () => {
  for (const reason of ['network', 'timeout', 'rate-limit', 'server', 'metadata'] as const) {
    let calls = 0;
    const { service } = setup(async () => {
      if (++calls === 1) throw new AppUpdateFailure(reason);
      return release();
    });
    assert.deepEqual(await service.check(false, signal()), { status: 'unavailable', reason });
    assert.equal((await service.check(false, signal())).status, 'skipped');
    assert.equal((await service.check(true, signal())).status, 'available');
  }
});

test('GitHub HTTP failures distinguish rate limits from server/access errors', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 429 }));
  await assert.rejects(fetchLatestAppRelease(signal()), (error: unknown) =>
    error instanceof AppUpdateFailure && error.reason === 'rate-limit');
  request.mock.mockImplementation(async () => new Response('', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }));
  await assert.rejects(fetchLatestAppRelease(signal()), (error: unknown) =>
    error instanceof AppUpdateFailure && error.reason === 'rate-limit');
  for (const status of [403, 500, 503]) {
    request.mock.mockImplementation(async () => new Response('', { status }));
    await assert.rejects(fetchLatestAppRelease(signal()), (error: unknown) =>
      error instanceof AppUpdateFailure && error.reason === 'server');
  }
});

test('source network and malformed payload failures expose only fixed categories', async t => {
  const request = t.mock.method(globalThis, 'fetch', async (): Promise<Response> => { throw new Error('private diagnostic'); });
  await assert.rejects(fetchLatestAppRelease(signal()), (error: unknown) =>
    error instanceof AppUpdateFailure && error.reason === 'network' && !error.message.includes('private'));
  request.mock.mockImplementation(async () => new Response('<html>'));
  await assert.rejects(fetchLatestAppRelease(signal()), (error: unknown) =>
    error instanceof AppUpdateFailure && error.reason === 'metadata');
});

test('cancellation stays distinct from errors, and storage is not called a network failure', async () => {
  const controller = new AbortController();
  controller.abort();
  assert.deepEqual(await setup().service.check(true, controller.signal), { status: 'unavailable', reason: 'cancelled' });
  const service = createAppUpdateService({
    installedVersion: '0.0.3',
    readLastAttempt: () => { throw new Error('locked'); },
    writeLastAttempt: () => {},
    fetchLatest: async () => release(),
  });
  assert.deepEqual(await service.check(true, signal()), { status: 'unavailable', reason: 'storage' });
  assert.deepEqual(await setup(async () => ({})).service.check(true, signal()), { status: 'unavailable', reason: 'metadata' });
});
