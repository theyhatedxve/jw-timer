export const countdownColors = {
  normal: '#7DE36D',
  warning: '#FFE079',
  overtime: '#FF6B6B',
} as const;
export const timerColors = {
  background: '#151515',
  surface: '#202020',
  selected: '#30383B',
  border: '#505050',
  text: '#F5F5F5',
  muted: '#C8C8C8',
  firstSection: '#5FD7EC',
  secondSection: '#FFE079',
  thirdSection: '#FFAA91',
  start: '#176B42',
  danger: '#A82F35',
  warning: '#FFE079',
  onControl: '#FFFFFF',
} as const;

export const timerLayout = {
  contentWidth: 1200,
  tableBreakpoint: 700,
  valueColumnWidth: 100,
} as const;

export const timerPresentation = {
  sessionBackground: '#163F3B',
  sessionText: '#FFFFFF',
  sessionMuted: '#B8E8DE',
  sessionTrack: '#45656D',
  sessionOvertime: '#FFB4B8',
  sessionRadius: 20,
  sessionRestartBackground: '#B54D52',
  sessionControlHeight: 64,
  progressHeight: 10,
  minimumDigitScale: 0.3,
  minimumReadableDigitSize: 20,
  runningBackground: timerColors.start,
  runningText: timerColors.onControl,
  restartBackground: timerColors.danger,
  restartText: timerColors.onControl,
} as const;

export const fullscreenPresentation = {
  background: '#0D2B28',
  text: '#FFFFFF',
  muted: '#B8E8DE',
  overtime: '#FFB4B8',
  track: '#45656D',
  accent: '#00898B',
  remaining: '#7DE36D',
  panel: '#204B43',
  start: '#77E9C5',
  onStart: '#092522',
  restart: '#204B43',
  pausedBackground: '#514536',
  pausedText: '#FFD693',
  railWidth: 3,
  landscapeMinHeight: 300,
  portraitMinHeight: 600,
  portraitControlHeight: 56,
  portraitProgramHeight: 64,
} as const;
