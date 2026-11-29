import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import type { ProfileService } from './profileService';
import type { MeetingService } from './meetingService';
import { meetingWeek } from '../domain/meetings/meetingWeek';
import { planMeetingReminders } from '../domain/meetings/meetingReminders';

interface Notifications {
  permission(request?: boolean): Promise<boolean>;
  list(): Promise<readonly { readonly identifier: string; readonly content: { readonly data?: Record<string, unknown> | null } }[]>;
  cancel(id: string): Promise<void>;
  schedule(id: string, at: number, title: string, body: string, data: Record<string, string>): Promise<string>;
}
export interface ReminderState {
  readonly enabled: boolean;
  readonly permission: boolean;
  readonly count: number;
  readonly through: number | null;
  readonly issue: 'permission' | 'profile' | 'schedule' | null;
}
export function createMeetingReminderService(deps: {
  readonly preference: { read(): boolean; write(value: boolean): void };
  readonly notifications: Notifications;
  readonly profile: ProfileService;
  readonly meetings: Pick<MeetingService, 'list' | 'get'>;
  readonly now?: () => number;
}) {
  let queue: Promise<unknown> = Promise.resolve();
  function serial<T>(work: () => Promise<T>): Promise<T> {
    const task = queue.then(work, work);
    queue = task.catch(() => undefined);
    return task;
  }
  async function cancelAll() {
    for (const request of await deps.notifications.list()) await deps.notifications.cancel(request.identifier);
  }
  async function refresh(): Promise<ReminderState> {
    let enabled: boolean;
    try { enabled = deps.preference.read(); } catch (error) { await cancelAll(); throw error; }
    const base = { enabled, permission: false, count: 0, through: null };
    if (!enabled) { await cancelAll(); return { ...base, issue: null }; }
    if (!await deps.notifications.permission()) { await cancelAll(); return { ...base, issue: 'permission' }; }
    const loaded = deps.profile.load();
    if (!loaded.ok) throw new Error('Could not read the meeting profile.');
    if (!loaded.value) { await cancelAll(); return { ...base, permission: true, issue: 'profile' }; }
    const profile = loaded.value;
    const now = (deps.now ?? Date.now)();
    const plans = planMeetingReminders(profile, now);
    const listed = deps.meetings.list();
    if (!listed.ok) throw new Error('Could not read saved programs.');
    const saved = new Set<string>();
    for (const summary of listed.value) {
      const item = deps.meetings.get(summary.id);
      if (!item.ok) throw new Error('Could not read a saved program.');
      if (item.value?.draft.programLanguage === profile.programLanguage) saved.add(summary.meetingType + ':' + meetingWeek(summary.meetingDate));
    }
    const desired = plans.map(plan => {
      const exists = saved.has(plan.meetingType + ':' + meetingWeek(plan.meetingDate));
      const title = text.notificationTitle(plan.meetingType, plan.kind === 'before');
      const body = text.notificationBody(exists, plan.meetingTime, profile.timezone);
      const signature = JSON.stringify([plan.at, title, body]);
      return { ...plan, title, body, data: {
        kind: 'meeting-reminder', meetingDate: plan.meetingDate, meetingType: plan.meetingType, signature,
      } };
    });
    const pending = await deps.notifications.list();
    const expected = new Map(desired.map(plan => [plan.id, plan]));
    // Remove stale dates and content first, so a failed replacement cannot leave
    // a reminder for the old schedule or an already-imported program behind.
    for (const item of pending) {
      const plan = expected.get(item.identifier);
      if (!plan || item.content.data?.signature !== plan.data.signature) await deps.notifications.cancel(item.identifier);
    }
    for (const plan of desired) {
      if (pending.find(item => item.identifier === plan.id)?.content.data?.signature !== plan.data.signature) {
        await deps.notifications.schedule(plan.id, plan.at, plan.title, plan.body, plan.data);
      }
    }
    return { enabled, permission: true, count: plans.length, through: plans.at(-1)?.at ?? null,
      issue: plans.length ? null : 'schedule' };
  }
  return {
    refresh: () => serial(refresh),
    setEnabled: (enabled: boolean) => serial(async () => {
      if (enabled && !await deps.notifications.permission(true)) {
        deps.preference.write(false);
        await cancelAll();
        return { enabled: false, permission: false, count: 0, through: null, issue: 'permission' } satisfies ReminderState;
      }
      deps.preference.write(enabled);
      return refresh();
    }),
    clear: () => serial(cancelAll),
  };
}
