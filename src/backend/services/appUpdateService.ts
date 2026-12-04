import { AppUpdateFailure, type UpdateFailureReason } from '../domain/updates/appUpdateFailure';

const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const DOWNLOAD_ROOT = 'https://github.com/theyhatedxve/jw-timer/releases/download/';

export interface UpdateAsset {
  readonly url: string;
  readonly size: number;
  readonly sha256: string;
}

export type UpdateResult =
  | { readonly status: 'available'; readonly version: string; readonly asset: UpdateAsset; readonly notes?: string }
  | { readonly status: 'current' | 'none' | 'skipped' | 'busy' }
  | { readonly status: 'unavailable'; readonly reason: UpdateFailureReason };

function versionParts(value: string): readonly number[] | null {
  if (!/^v?(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(value)) return null;
  return value.replace(/^v/, '').split('.').map(Number);
}

export function isNewerVersion(candidate: string, installed: string): boolean {
  const next = versionParts(candidate);
  const current = versionParts(installed);
  if (!next || !current) return false;
  for (let index = 0; index < 3; index += 1) {
    const difference = (next[index] ?? 0) - (current[index] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

function releaseResult(value: unknown, installed: string): UpdateResult {
  if (value === null) return { status: 'none' };
  if (!value || typeof value !== 'object') return { status: 'unavailable', reason: 'metadata' };
  const release = value as Record<string, unknown>;
  if (release.draft !== false || release.prerelease !== false ||
      typeof release.tag_name !== 'string' || !versionParts(release.tag_name) ||
      !Array.isArray(release.assets)) return { status: 'unavailable', reason: 'metadata' };
  const apks = release.assets.filter((asset: unknown) => {
    if (!asset || typeof asset !== 'object') return false;
    const record = asset as Record<string, unknown>;
    return typeof record.name === 'string' && /\.apk$/i.test(record.name) && record.state === 'uploaded';
  });
  // Publish one universal APK; ambiguous architecture variants must not be guessed.
  if (apks.length !== 1) return { status: 'unavailable', reason: 'metadata' };
  const apk = apks[0] as Record<string, unknown>;
  if (typeof apk.name !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}\.apk$/i.test(apk.name) ||
      typeof apk.size !== 'number' || !Number.isSafeInteger(apk.size) || apk.size < 1 ||
      apk.size > 512 * 1024 * 1024 || typeof apk.digest !== 'string' ||
      !/^sha256:[a-fA-F0-9]{64}$/.test(apk.digest)) return { status: 'unavailable', reason: 'metadata' };
  if (!isNewerVersion(release.tag_name, installed)) return { status: 'current' };
  const rawNotes = typeof release.body === 'string'
    ? release.body.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim()
    : '';
  const notes = rawNotes ? rawNotes.slice(0, 4000) : undefined;
  return {
    status: 'available',
    version: release.tag_name.replace(/^v/, ''),
    ...(notes ? { notes } : {}),
    // Never download a URL supplied by a remote payload.
    asset: {
      url: DOWNLOAD_ROOT + encodeURIComponent(release.tag_name) + '/' + encodeURIComponent(apk.name),
      size: apk.size,
      sha256: apk.digest.slice(7).toLowerCase(),
    },
  };
}
export function createAppUpdateService(dependencies: {
  readonly installedVersion: string;
  readonly readLastAttempt: () => number | null;
  readonly writeLastAttempt: (timestamp: number) => void;
  readonly fetchLatest: (signal: AbortSignal) => Promise<unknown>;
  readonly now?: () => number;
}) {
  let checking = false;
  return {
    async check(manual: boolean, signal: AbortSignal): Promise<UpdateResult> {
      if (checking) return { status: 'busy' };
      checking = true;
      let failureReason: UpdateFailureReason = 'storage';
      try {
        if (signal.aborted) return { status: 'unavailable', reason: 'cancelled' };
        if (!versionParts(dependencies.installedVersion)) return { status: 'unavailable', reason: 'configuration' };
        const now = (dependencies.now ?? Date.now)();
        const last = dependencies.readLastAttempt();
        if (!manual && last !== null && now >= last && now - last < CHECK_INTERVAL_MS) {
          return { status: 'skipped' };
        }
        // Limit automatic attempts, including offline and rate-limited failures.
        // Persist before awaiting network work so app reset cannot receive a late write.
        dependencies.writeLastAttempt(now);
        failureReason = 'network';
        const latest = await dependencies.fetchLatest(signal);
        if (signal.aborted) return { status: 'unavailable', reason: 'cancelled' };
        failureReason = 'metadata';
        return releaseResult(latest, dependencies.installedVersion);
      } catch (error) {
        return { status: 'unavailable', reason: signal.aborted ? 'cancelled'
          : error instanceof AppUpdateFailure ? error.reason : failureReason };
      } finally {
        checking = false;
      }
    },
  };
}

export type AppUpdateService = ReturnType<typeof createAppUpdateService>;
