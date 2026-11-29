export type UpdateFailureReason =
  | 'network' | 'timeout' | 'rate-limit' | 'server' | 'metadata'
  | 'storage' | 'configuration' | 'cancelled';

/** Carry a fixed category across layers, never a remote response or diagnostic string. */
export class AppUpdateFailure extends Error {
  constructor(readonly reason: UpdateFailureReason) {
    super(reason);
    this.name = 'AppUpdateFailure';
  }
}
