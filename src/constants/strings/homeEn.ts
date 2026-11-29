import {
  formatMeetingWeek,
  formatProgramDuration,
} from './programFormatting';

export const homeEn = {
  title: 'JW Meeting Timer',
  welcome: 'Welcome back',
  overview: 'Ready for the meeting',
  profile: 'Congregation profile',
  offline: 'Offline ready',
  storedLocally: 'Saved on this device',
  upNext: 'UP NEXT',
  midweek: 'Midweek meeting',
  weekend: 'Weekend meeting',
  tools: 'Your meeting tools',
  recentSession: 'Recent session',
  noRecentSession: 'No recent session yet.',
  partsCount: (count: number) => count + (count === 1 ? ' part' : ' parts'),
  sessionState: (status: 'ready' | 'running' | 'paused' | 'completed', digits: string) =>
    status === 'completed' ? 'Completed' :
      (status === 'paused' ? 'Paused at ' : status === 'ready' ? 'Ready at ' : 'Saved at ') + digits,
  nextMidweek: 'Next Midweek meeting',
  nextWeekend: 'Next Weekend meeting',
  play: '▶',
  parts: 'Program parts',
  duration: 'Timed duration',
  quickActions: 'Quick access',
  programs: 'Programs',
  yourSetup: 'Your setup',
  profileSummary: (language: 'war' | 'en', timezone: string): string =>
    (language === 'war' ? 'Waray-Waray' : 'English') + ' | ' + timezone,
  openProgram: 'View meeting program',
  meetings: 'Meetings',
  timer: 'Timer',
  timerDescription: 'Control your session',
  meetingsDescription: 'Browse and edit',
  loading: 'Loading your next meeting…',
  empty: 'No current-week or upcoming programs are saved.',
  error: 'Your meeting summary could not be loaded. Try again.',
  retry: 'Try again',
  chevron: '›',

  week: formatMeetingWeek,
  time: formatProgramDuration,
} as const;
