import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { MainTabParamList } from '../navigation/types';

export interface TapLesson { readonly target: string; readonly screen: keyof MainTabParamList; readonly title: string; readonly body: string; }
const lessons: readonly TapLesson[] = [
  { target: 'home-overview', screen: 'Home', title: 'Your Home screen', body: 'Home brings together your next meeting, quick Programs and Timer shortcuts, recent session and congregation setup. These reflect your saved data.' },
  { target: 'home-programs', screen: 'Home', title: 'Open Programs', body: 'Tap Programs to open Meetings and browse or import programs. After looking, choose Next hint to return Home for the Timer shortcut.' },
  { target: 'home-timer', screen: 'Home', title: 'Open Timer', body: 'Tap Timer to return to your timer session. A meeting must be opened from Meetings before its parts can be timed. Next hint takes you to Meetings.' },
  { target: 'meetings-overview', screen: 'Meetings', title: 'Your Meetings screen', body: 'Choose a meeting type and week, then view its locally saved program and parts. Add or import supplies programs; Open in timer loads the selected meeting.' },
  { target: 'meeting-types', screen: 'Meetings', title: 'Midweek or Weekend', body: 'Tap Midweek for Meeting Workbook parts. Tap Weekend for the public talk and Watchtower study. The selected tab has a check mark.' },
  { target: 'meeting-import', screen: 'Meetings', title: 'Add or import', body: 'Tap the top-right plus. Online Library imports the current workbook issue or Weekend month. Local PDF reads a supported file. Add timer adds a part to a saved program. Close the popup to continue.' },
  { target: 'meeting-week', screen: 'Meetings', title: 'Choose the meeting week', body: 'Tap the date to open the calendar. Previous week and Next week browse available saved weeks. Close the calendar to continue.' },
  { target: 'meeting-local', screen: 'Meetings', title: 'Programs stored locally', body: 'This area lists programs saved for the selected type and week, including their source. They remain after closing the app and work offline. If empty, import first. Open a saved program in Timer when ready.' },
  { target: 'timer-agenda', screen: 'Timer', title: 'Your Timer and agenda', body: 'Timer shows the current part, countdown, progress, controls, next part and Estimated Finish. Tap the top-right list button for Program agenda. It is unavailable until a program is ready.' },
  { target: 'timer-start', screen: 'Timer', title: 'Start, pause and resume', body: 'With a program loaded, tap Start. Pause stops active timing; Resume continues. Restart resets the current part after confirmation. Zero becomes overtime; parts never advance automatically. The tour never starts a timer for you.' },
  { target: 'timer-choose', screen: 'Timer', title: 'Choose a program timer', body: 'Pause first, then tap Choose timer and select a part. Each part retains its elapsed time. This control stays locked while running or without a program.' },
  { target: 'timer-duration', screen: 'Timer', title: 'Edit a duration', body: 'While paused, expand Choose timer and tap the pencil beside a part. You can also use Edit duration in its agenda actions. Saving changes this session only; remaining durations update Estimated Finish.' },
  { target: 'timer-fullscreen', screen: 'Timer', title: 'Enter fullscreen', body: 'Tap Enter fullscreen for a focused display. Close or Android Back returns here. Keep-awake prevents sleep while presenting; the landscape eye button hides or restores details. Next hint takes you to Settings.' },
  { target: 'settings-overview', screen: 'SettingsTab', title: 'Settings at a glance', body: 'Edit your congregation, change appearance and fullscreen display, manage encrypted backups, check updates or read About. Replay this tour here. Reset app erases local data only after confirmation.' },
];
interface TutorialValue {
  readonly active: boolean;
  readonly index: number;
  readonly lessons: readonly TapLesson[];
  readonly failed: boolean;
  start(): void;
  move(index: number): void;
  finish(): void;
  later(): void;
}
const TutorialContext = createContext<TutorialValue | null>(null);
export function TutorialProvider({ active, hasProfile, onStart, onFinish, onLater, onNavigate, children }: {
  readonly active: boolean;
  readonly hasProfile: boolean;
  readonly onStart: () => void;
  readonly onFinish: () => boolean;
  readonly onLater: () => void;
  readonly onNavigate: (screen: keyof MainTabParamList) => void;
  readonly children: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => { if (!active) { setIndex(0); setFailed(false); } }, [active]);
  const move = useCallback((value: number) => {
    const next = Math.max(0, Math.min(lessons.length - 1, value));
    setFailed(false); setIndex(next); onNavigate(lessons[next]!.screen);
  }, [onNavigate]);
  return <TutorialContext.Provider value={{ active: active && hasProfile, index, lessons, failed,
    start: () => { if (hasProfile) { setIndex(0); setFailed(false); onStart(); onNavigate('Home'); } },
    move, finish: () => setFailed(!onFinish()), later: onLater,
  }}>{children}</TutorialContext.Provider>;
}
export function useTutorial() {
  const value = useContext(TutorialContext);
  if (!value) throw new Error('TutorialProvider is required.');
  return value;
}
