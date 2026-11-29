const listeners = new Set<() => void>();
export function notifyMeetingChange(): void {
  for (const listener of listeners) { try { listener(); } catch { /* A reminder refresh cannot invalidate a committed program. */ } }
}
export function subscribeMeetingChanges(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
