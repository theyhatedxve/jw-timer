# Graph Report - JW-Timer  (2026-11-29)

## Corpus Check
- 322 files · ~177,057 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 1381 nodes · 3836 edges · 90 communities (66 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8053611f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- TimerSessionView.tsx
- profile.ts
- react-native-reanimated@4.7.1
- TimerSessionView.tsx
- meeting.types.ts
- Meeting Week Navigation
- useAppTheme
- Architecture Decisions and History
- backupRepository.ts
- meetingProgramsEn.ts
- useMeetingEditor.ts
- Product Contracts and Releases
- @react-navigation/native
- Runtime and Theme Dependencies
- syncCodec.ts
- WOL Website Import
- useLocalProfile
- react-native
- Runtime Package Dependencies
- meetingValidation.ts
- AppearanceContext.tsx
- App.tsx
- expo-sqlite
- react-native-worklets@0.13.0
- SQLite Schema and Migrations
- SettingsView.tsx
- Development Package Dependencies
- Release Lookup and Persistence
- Onboarding Screens and Artwork
- SettingsScreen.tsx
- Owner Diagnostics Screens
- Android Update Platform Imports
- useMeetingEditor.ts
- Android PDF Extraction
- Native APK Verification
- workbookTextService.ts
- sqliteDiagnostics.ts
- AppNavigator.tsx
- Android Schedule Picker
- Native Backup Cryptography
- Appearance Preferences and Storage
- MeetingDraft
- MeetingResult
- TypeScript Compiler Configuration
- Persona Walkthrough Methods
- App Reset Safety
- Reset and Download Cleanup
- Meeting Time Overlap
- AppearanceContextValue
- Expo Build Configuration
- onboardingService.ts
- Design Tokens and Accessibility
- getAppDatabase
- Native Updater Bridge
- Inclusive Image Prompting
- timerProgram.ts
- Project Command Scripts
- Updater Module Metadata
- Crypto Module Metadata
- Schedule Module Metadata
- PDF Module Metadata
- Current-Month WOL Import Implementation Plan
- Bilingual Midweek Fixtures
- Bilingual Weekend Fixtures
- Brand Identity Guidelines
- Empirical UX Research
- Visual Narrative Guidelines
- Accessible Interaction Delight
- Design System Handoff
- Graph Query Guidance
- Workbook Stopwatch App Icon
- expo-status-bar
- expo-document-picker
- useWorkbookFile.ts
- Meeting Hall Illustration
- expo-keep-awake
- Claude Skill Routing
- watchtowerParser.ts
- Expo File Storage
- External Link Dependency
- metro.config.js
- CSS Module Declarations
- @react-navigation/bottom-tabs

## God Nodes (most connected - your core abstractions)
1. `react-native` - 66 edges
2. `useAppTheme()` - 59 edges
3. `react` - 51 edges
4. `AppButton()` - 39 edges
5. `validateMeetingDraft()` - 33 edges
6. `useTimerSession()` - 32 edges
7. `AppIcon()` - 31 edges
8. `MeetingDraft` - 27 edges
9. `react-native-safe-area-context` - 27 edges
10. `meetingWeek()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `document()` --calls--> `emptySyncDocument()`  [EXTRACTED]
  tests/legacySyncFormat.test.ts → src/backend/domain/legacy/syncCodec.ts
- `parse()` --calls--> `buildWorkbookCandidates()`  [EXTRACTED]
  tests/workbookParser.test.ts → src/backend/domain/imports/workbookParser.ts
- `fixture()` --calls--> `createAppResetService()`  [EXTRACTED]
  tests/appReset.test.ts → src/backend/services/appResetService.ts
- `fixture()` --calls--> `createHomeService()`  [EXTRACTED]
  tests/home.test.ts → src/backend/services/homeService.ts
- `home()` --calls--> `createHomeService()`  [EXTRACTED]
  tests/homeService.test.ts → src/backend/services/homeService.ts

## Import Cycles
- None detected.

## Communities (90 total, 24 thin omitted)

### Community 0 - "TimerSessionView.tsx"
Cohesion: 0.15
Nodes (34): timerEn, timerPresentationEn, countdownColors, fullscreenPresentation, timerColors, timerLayout, timerPresentation, AppIcon() (+26 more)

### Community 1 - "profile.ts"
Cohesion: 0.05
Nodes (61): AppDatabaseError, assignIds(), claim(), corrupt(), decodeHeader(), MeetingRow, MeetingStorageError, newId() (+53 more)

### Community 3 - "TimerSessionView.tsx"
Cohesion: 0.07
Nodes (40): fullscreenTimerRepository, DEFAULT_FULLSCREEN_TIMER, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences() (+32 more)

### Community 4 - "meeting.types.ts"
Cohesion: 0.12
Nodes (34): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+26 more)

### Community 5 - "Meeting Week Navigation"
Cohesion: 0.13
Nodes (23): MeetingType, isCalendarDate(), meetingWeek(), HomeMeeting, findSavedProgram(), MeetingService, MeetingSummary, SavedMeeting (+15 more)

### Community 6 - "useAppTheme"
Cohesion: 0.15
Nodes (24): hero, homeTheme, diagnosticsEn, AppButton(), AppCard(), AppScreen(), AppToggleRow(), Props (+16 more)

### Community 7 - "Architecture Decisions and History"
Cohesion: 0.06
Nodes (25): ADR 0001: Accepted timer operation; hardware owner-reported, ADR 0002: Authorized local Phase 0 feasibility prototype, ADR 0003: React Navigation migration applied; runtime pending, ADR 0004: Historical read-only LAN copies, superseded by retirement, ADR 0005: Historical Phase 6 trusted publishing, superseded by retirement, ADR 0006: Retirement complete, owner verification reported 2026-11-26, Approved device-local System/Light/Dark appearance foundation, Design guidelines: proposed baseline with dated approved updates (+17 more)

### Community 8 - "backupRepository.ts"
Cohesion: 0.06
Nodes (49): checksum(), expectRejection(), requireCondition(), runBackupChecks(), backupRepository, checkMigrations(), createBackupRepository(), invalid() (+41 more)

### Community 9 - "meetingProgramsEn.ts"
Cohesion: 0.50
Nodes (6): homeEn, formatCalendarDate(), formatCompactMeetingWeek(), formatMeetingWeek(), formatPickerMeetingWeek(), formatProgramDuration()

### Community 10 - "useMeetingEditor.ts"
Cohesion: 0.16
Nodes (13): MeetingPartKind, MeetingValidationError, MEETING_LIMITS, MeetingTarget, MEETING_PLANNING_EN, LANGUAGES, MEETING_TYPES, PART_KINDS (+5 more)

### Community 11 - "Product Contracts and Releases"
Cohesion: 0.09
Nodes (31): App logo implementation context, App reset surface contract, Fullscreen Quiet Focus surface contract, Reference onboarding surface contract, Congregation profile surface contract, Quiet Focus design system, Quiet Focus reference-based visual identity, AI general communication reference (+23 more)

### Community 12 - "@react-navigation/native"
Cohesion: 0.21
Nodes (9): @react-navigation/native, localMeetingRepository, localProfileRepository, timerCheckpointRepository, homeService, meetingService, profileService, timerSessionService (+1 more)

### Community 13 - "Runtime and Theme Dependencies"
Cohesion: 0.13
Nodes (22): appearancePalettes, AppPalette, startupEn, colors, dimensions, spacing, typography, StartupLoadingScreen() (+14 more)

### Community 14 - "syncCodec.ts"
Cohesion: 0.06
Nodes (69): corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow, PublisherStorageError (+61 more)

### Community 15 - "WOL Website Import"
Cohesion: 0.13
Nodes (26): ArticleBlock, articleBlocks(), currentWolMonthWeeks(), currentWolWeek(), libraries, readWolProgram(), source(), wolArticleUrl() (+18 more)

### Community 16 - "useLocalProfile"
Cohesion: 0.26
Nodes (8): en, ProfileContext, useHomeDashboard(), useLocalProfile(), TABS, HomeScreen(), importProgram, MeetingsScreen()

### Community 17 - "react-native"
Cohesion: 0.18
Nodes (16): react, react-native, react-native-safe-area-context, meetingProgramsEn, Props, AppInput(), MeetingChoicesProps, MeetingField() (+8 more)

### Community 18 - "Runtime Package Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, expo-constants@~58.0.16, expo-dev-client@~58.0.21, expo-navigation-bar@~58.0.4, expo-system-ui@~58.0.7, @js-temporal/polyfill@0.5.1, react@19.3.0, react-dom@19.3.0 (+13 more)

### Community 19 - "meetingValidation.ts"
Cohesion: 0.33
Nodes (11): buildWeekendProgram(), readWorkbookSource(), failure(), isRecord(), validateDraftId(), validateMeetingDraft(), validatePart(), validateSection() (+3 more)

### Community 20 - "AppearanceContext.tsx"
Cohesion: 0.23
Nodes (10): names, palettes, SectionColors, sectionColors(), sectionTone(), Tone, tones, MeetingAgenda() (+2 more)

### Community 21 - "App.tsx"
Cohesion: 0.13
Nodes (9): App(), ThemedApplication(), AppearanceProvider(), AppResetProvider(), AppUpdateProvider(), FullscreenTimerProvider(), OnboardingProvider(), ProfileProvider() (+1 more)

### Community 24 - "SQLite Schema and Migrations"
Cohesion: 0.16
Nodes (10): MEETING_SQL, MIGRATIONS, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL, MEETING_END_TIME_SQL (+2 more)

### Community 25 - "SettingsView.tsx"
Cohesion: 0.24
Nodes (9): settingsEn, AppIconName, Action, groups, Props, rowIcons, SettingsGroup(), SettingsRow() (+1 more)

### Community 26 - "Development Package Dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 27 - "Release Lookup and Persistence"
Cohesion: 0.27
Nodes (8): AppUpdateFailure, UpdateFailureReason, fetchLatestAppRelease(), createAppUpdateService(), isNewerVersion(), releaseResult(), versionParts(), setup()

### Community 28 - "Onboarding Screens and Artwork"
Cohesion: 0.24
Nodes (12): onboardingTheme, onboardingEn, OnboardingMark(), OnboardingWaves(), ProgramPreview(), styles, TimerPreview(), useOnboarding() (+4 more)

### Community 29 - "SettingsScreen.tsx"
Cohesion: 0.15
Nodes (15): AppUpdateService, UpdateResult, appearanceEn, appResetEn, appUpdateEn, MainSection, nativewindPreviewEn, UpdateDownloadPhase (+7 more)

### Community 30 - "Owner Diagnostics Screens"
Cohesion: 0.26
Nodes (8): DiagnosticResult, RunBackupChecks, RunSqliteChecks, BackupChecksView(), useBackupChecks(), useSqliteChecks(), BackupChecksScreen(), DiagnosticsScreen()

### Community 32 - "useMeetingEditor.ts"
Cohesion: 0.19
Nodes (17): localDate(), moveItem(), toDraft(), toForm(), useMeetingEditor(), addPart(), addSection(), edit() (+9 more)

### Community 35 - "workbookTextService.ts"
Cohesion: 0.24
Nodes (5): WorkbookFile, WorkbookTextResult, WorkbookTextService, NativeExtractor, workbookTextService

### Community 36 - "sqliteDiagnostics.ts"
Cohesion: 0.38
Nodes (3): expectFailure(), requireCondition(), runSqliteDiagnostics()

### Community 37 - "AppNavigator.tsx"
Cohesion: 0.13
Nodes (17): @react-navigation/native-stack, backupChecksEn, MeetingChoices(), MeetingEditorView(), Root, linking, MainTabParamList, ReactNavigation (+9 more)

### Community 40 - "Appearance Preferences and Storage"
Cohesion: 0.21
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 41 - "MeetingDraft"
Cohesion: 0.19
Nodes (13): WorkbookSource, MeetingDutyKey, exact(), parseSharedSchedule(), record(), SHARED_SCHEDULE_LIMITS, SharedDuty, SharedMeeting (+5 more)

### Community 42 - "MeetingResult"
Cohesion: 0.47
Nodes (3): MeetingResult, createMeetingService(), MeetingRepository

### Community 43 - "TypeScript Compiler Configuration"
Cohesion: 0.18
Nodes (10): expo/tsconfig.base, compilerOptions, moduleResolution, noFallthroughCasesInSwitch, noUncheckedIndexedAccess, strict, types, exclude (+2 more)

### Community 44 - "Persona Walkthrough Methods"
Cohesion: 0.29
Nodes (10): Cialdini's seven persuasion principles, Persona Walkthrough Specialist skill definition, Five-Second Test, Fogg Behavior Model, LIFT model (Chris Goward), Product-specific design contract and PASS/HOLD finish gate, UI Finish-Gate Reviewer skill definition, Persona Walkthrough Specialist Claude agent definition (+2 more)

### Community 45 - "App Reset Safety"
Cohesion: 0.27
Nodes (4): AppResetService, AppResetStorage, createAppResetService(), fixture()

### Community 46 - "Reset and Download Cleanup"
Cohesion: 0.28
Nodes (6): deleteAppDatabase(), deleteTimerDatabase(), appUpdateDownloader, UpdateAsset, appResetService, marker()

### Community 47 - "Meeting Time Overlap"
Cohesion: 0.31
Nodes (7): @js-temporal/polyfill, checkMeetingOverlap(), interval(), MeetingSchedule, OverlapResult, first, second

### Community 48 - "AppearanceContextValue"
Cohesion: 0.50
Nodes (3): AppearancePreference, AppearanceContextValue, AppearanceState

### Community 49 - "Expo Build Configuration"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 50 - "onboardingService.ts"
Cohesion: 0.13
Nodes (8): onboardingRepository, createOnboardingService(), OnboardingRepository, OnboardingService, onboardingService, OnboardingContext, State, Value

### Community 51 - "Design Tokens and Accessibility"
Cohesion: 0.38
Nodes (7): Design token and component system, UI Designer skill definition, WCAG AA accessibility, UX Architect skill definition, ThemeManager example and light/dark/system theming, UI Designer Claude agent definition, UX Architect Claude agent definition

### Community 52 - "getAppDatabase"
Cohesion: 0.60
Nodes (4): getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt(), appUpdateService

### Community 54 - "Inclusive Image Prompting"
Cohesion: 0.33
Nodes (5): Image Prompt Engineer skill definition, Photography prompt structure framework, Inclusive Visuals Specialist skill definition, Image Prompt Engineer Claude agent definition, Inclusive Visuals Specialist Claude agent definition

### Community 55 - "timerProgram.ts"
Cohesion: 0.06
Nodes (71): checkpoint(), createTimer(), elapsed(), formatTime(), isCheckpoint(), MAX_TIMER_DURATION_MS, next(), PART_TITLES (+63 more)

### Community 56 - "Project Command Scripts"
Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 57 - "Updater Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 58 - "Crypto Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 59 - "Schedule Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 60 - "PDF Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 61 - "Current-Month WOL Import Implementation Plan"
Cohesion: 0.50
Nodes (3): Current-Month WOL Import Implementation Plan, Design and constraints, Tasks

### Community 62 - "Bilingual Midweek Fixtures"
Cohesion: 0.50
Nodes (4): English WOL Midweek HTML fixture, November 23-29, English Midweek program structure and durations fixture, Waray WOL Midweek HTML fixture, Nobyembre 23-29, Waray Midweek program structure and durations fixture

### Community 63 - "Bilingual Weekend Fixtures"
Cohesion: 0.50
Nodes (4): English WOL Weekend HTML fixture, November 23-29 2026, How the Priesthood Reveals Jehovah’s Love; Songs 107 and 16, Waray WOL Weekend HTML fixture, Nobyembre 23-29 2026, An Kahikayan han Pagkasaserdote Nagpapakita han Gugma ni Jehova; Karantahon 107 and 16

### Community 64 - "Brand Identity Guidelines"
Cohesion: 0.67
Nodes (3): Brand identity system, Brand Guardian skill definition, Brand Guardian Claude agent definition

### Community 65 - "Empirical UX Research"
Cohesion: 0.67
Nodes (3): UX Researcher skill definition, Empirical mixed-methods UX research, UX Researcher Claude agent definition

### Community 66 - "Visual Narrative Guidelines"
Cohesion: 0.67
Nodes (3): Visual Storyteller skill definition, Accessible cross-platform visual narrative, Visual Storyteller Claude agent definition

### Community 68 - "Design System Handoff"
Cohesion: 0.67
Nodes (3): Accessible design systems and component handoff, UI Designer skill template, GitHub UI Designer agent template

### Community 69 - "Graph Query Guidance"
Cohesion: 0.67
Nodes (3): Graphify repository agent guidance, Graphify query-first repository workflow, Graphify Claude repository guidance

### Community 70 - "Workbook Stopwatch App Icon"
Cohesion: 0.67
Nodes (3): Teal rounded-square icon with an open book and stopwatch, Open book with checklist-like rows, Analog stopwatch with highlighted sector

### Community 71 - "expo-status-bar"
Cohesion: 0.33
Nodes (4): expo-status-bar@~58.0.5, lucide-react-native@1.82.0, expo-status-bar, lucide-react-native

### Community 73 - "useWorkbookFile.ts"
Cohesion: 0.17
Nodes (13): MAX_WORKBOOK_BYTES, WorkbookFileResult, WorkbookFileService, workbookFileService, MonthlyWolImporter, importPdfPrograms(), PdfImportReport, workbookImportEn (+5 more)

### Community 74 - "Meeting Hall Illustration"
Cohesion: 0.67
Nodes (3): Central double-door entrance, large windows and pitched roof, Teal illustration of a single-story gabled building, Pale teal architecture, rounded shrubs and soft glow against dark background

### Community 78 - "watchtowerParser.ts"
Cohesion: 0.24
Nodes (10): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), WatchtowerCandidate (+2 more)

### Community 82 - "metro.config.js"
Cohesion: 0.33
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@4.2.7, nativewind

## Knowledge Gaps
- **43 isolated node(s):** `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement`, `Historical proposed 29-table relational catalog`, `App logo implementation context` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 351 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `react-native` to `TimerSessionView.tsx`, `profile.ts`, `TimerSessionView.tsx`, `Meeting Week Navigation`, `useAppTheme`, `AppNavigator.tsx`, `backupRepository.ts`, `useWorkbookFile.ts`, `useMeetingEditor.ts`, `Runtime and Theme Dependencies`, `Runtime Package Dependencies`, `AppearanceContext.tsx`, `timerProgram.ts`, `SettingsView.tsx`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `SettingsScreen.tsx`, `Owner Diagnostics Screens`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement` to the rest of the system?**
  _43 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `TimerSessionView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14708603145235893 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react-native` to `TimerSessionView.tsx`, `profile.ts`, `TimerSessionView.tsx`, `Meeting Week Navigation`, `useAppTheme`, `backupRepository.ts`, `useMeetingEditor.ts`, `@react-navigation/native`, `Runtime and Theme Dependencies`, `useLocalProfile`, `Runtime Package Dependencies`, `AppearanceContext.tsx`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `SettingsScreen.tsx`, `Owner Diagnostics Screens`, `AppNavigator.tsx`, `onboardingService.ts`, `timerProgram.ts`, `useWorkbookFile.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `profile.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051770451770451774 - nodes in this community are weakly interconnected._
- **Why does `MeetingDraft` connect `MeetingDraft` to `profile.ts`, `meeting.types.ts`, `Meeting Week Navigation`, `AppNavigator.tsx`, `MeetingResult`, `useMeetingEditor.ts`, `syncCodec.ts`, `WOL Website Import`, `meetingValidation.ts`, `timerProgram.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `TimerSessionView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07402031930333818 - nodes in this community are weakly interconnected._