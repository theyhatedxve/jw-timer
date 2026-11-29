# Graph Report - JW-Timer  (2026-11-29)

## Corpus Check
- 324 files · ~181,275 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 2461 nodes · 4917 edges · 161 communities (129 shown, 32 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 75 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5093b151`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- timerProgram.ts
- JW Meeting Timer — Screen Flows and Navigation Specification
- react
- backupFormat.ts
- JW Meeting Timer — Technical Implementation Plan
- workbookParser.ts
- useAppTheme
- JW Meeting Timer — API and Integration Contract
- JW Meeting Timer — CI/CD and Release Roadmap
- AppNavigator.tsx
- wolProgram.ts
- Image Prompt Engineer Agent
- Image Prompt Engineer Agent
- Persona Walkthrough Specialist
- Persona Walkthrough Specialist
- useWorkbookFile.ts
- react-native
- syncTypes.ts
- legacyStoredRecords.ts
- SettingsScreen.tsx
- ArchitectUX Agent Personality
- ArchitectUX Agent Personality
- Android release builds
- FullscreenTimerSettingsScreen.tsx
- useMeetings.ts
- FullscreenTimerView.tsx
- Brand Guardian Agent Personality
- UX Researcher Agent Personality
- Whimsy Injector Agent Personality
- Brand Guardian Agent Personality
- UX Researcher Agent Personality
- Whimsy Injector Agent Personality
- syncCodec.ts
- UI Designer Agent Personality
- UI Designer Agent Personality
- UI Designer Agent Personality
- UI Designer Agent Personality
- meetingRepository.ts
- Visual Storyteller Agent
- Visual Storyteller Agent
- JW Meeting Timer — Design Guidelines
- JW Timer UI/UX Refinement Implementation Plan
- UI Finish-Gate Reviewer Agent Personality
- UI Finish-Gate Reviewer Agent Personality
- MeetingEditorView.tsx
- App.tsx
- JW Meeting Timer — Coding Principles and Engineering Standards
- dependencies
- TimerSessionView.tsx
- OnboardingContext.tsx
- ColorPickerField.tsx
- package.json
- backupRepository.ts
- appDatabase.ts
- meetingValidation.ts
- meeting.types.ts
- LocalProfile
- BackupChecksView.tsx
- useMeetingEditor
- useBackups.ts
- AppUpdaterModule.kt
- watchtowerParser.ts
- appUpdateService.ts
- WorkbookPdfModule.kt
- AppUpdaterModule
- MeetingSchedulePickerModule.kt
- BackupCryptoModule.kt
- 4. Detailed end-to-end workflows
- JW Meeting Timer — System Design Specification
- appearanceService.ts
- 📸 Inclusive Visuals Specialist
- 📸 Inclusive Visuals Specialist
- Quiet Focus design system
- Product
- compilerOptions
- profile.ts
- timerContrast.ts
- Phase 0 Readiness Implementation Plan
- profileRepository.ts
- appResetService.ts
- SettingsView.tsx
- Calm Console / Dark Console Implementation Plan
- 6.5 Trust, leadership, journal, sync
- appResetDependencies.ts
- expo
- ADR 0002: Local Phase 0 prototype
- 2. Visual foundation
- JW-Timer source layout and naming
- 3. Screen-level specification
- meetingProgramTheme.ts
- ADR 0004: Read-only LAN schedule copies
- 4. Reusable component library and contracts
- Fullscreen timer
- getAppDatabase
- sqliteDiagnostics.ts
- NativeAppUpdater
- programFormatting.ts
- ADR 0003: React Navigation and source organization
- ADR 0005: Trusted publishing and Phase 6 preservation
- ADR 0006: Retire assignments and device sharing
- 6. Visual examples / screen blueprints
- React Navigation and source organization implementation plan
- 6.3 People and assignments
- 6. Complete database schema and relational constraints
- 6.6 Timer and local configuration
- 3. Real-world business workflows versus digitized workflows
- Reference-based onboarding
- Congregation profile
- metro.config.js
- ADR 0001: Timer operation and primary test device
- AI-General-Instructions.md
- 3. Layout architecture
- 7. Accessibility checklists
- Phase 6 owner verification
- 6. Navigation, accessibility, security and error standards
- Phase 0 Native Prototype Implementation Plan
- Phase 0 SQLite native checks
- Phase 6 completion implementation plan
- 6.1 Organization and templates
- 6.2 Meetings and agenda
- 8. Security and consistency mapping (ACID + PoLP)
- scripts
- AppearanceContextValue
- 4. TypeScript and React Native conventions
- 2. Information architecture
- 5. Interaction contracts and consistency rules
- 8. Screen and flow testing plan
- Current-Month WOL Import Implementation Plan
- 7. Core domain invariants and business rules
- app-updater/package.json
- backup-crypto/package.json
- meeting-schedule-picker/package.json
- workbook-pdf/package.json
- expo-navigation-bar
- 8. Offline import and external data boundaries
- NativeSchedulePicker
- CLAUDE.md
- Providing-Codes-Instructions.md
- Specific-Chat-Step-Instructions-Only.md
- 2026-11-20-phase-0-prototype-progress.md
- 2026-11-21-navigation-migration-progress.md
- 2026-11-21-phase-6-completion-progress.md
- 2026-11-29-complete-workbook-import.md
- app-icon.md
- app-reset.md
- expo-constants
- expo-document-picker
- expo-keep-awake
- expo-linking@~58.0.17
- react-dom@19.3.0
- react-native-screens@~4.30.1
- react-native-svg
- src/nativewind-env.d.ts

## God Nodes (most connected - your core abstractions)
1. `JW Meeting Timer — Screen Flows and Navigation Specification` - 73 edges
2. `react-native` - 66 edges
3. `useAppTheme()` - 61 edges
4. `react` - 52 edges
5. `AppButton()` - 42 edges
6. `AppIcon()` - 40 edges
7. `validateMeetingDraft()` - 33 edges
8. `useTimerSession()` - 32 edges
9. `react-native-safe-area-context` - 27 edges
10. `MeetingDraft` - 27 edges

## Surprising Connections (you probably didn't know these)
- `29. `schema_migrations` (local only)` --references--> `checksum()`  [INFERRED]
  docs/SYSTEM_DESIGN.md → src/backend/database/appDatabase.ts
- `5. Shared component API guidance (specification, not implementation)` --references--> `TimerControls()`  [INFERRED]
  docs/design_guidelines.md → src/frontend/components/timer/TimerControls.tsx
- `5. In-process application API (no HTTP)` --references--> `Result`  [INFERRED]
  docs/API.md → src/backend/services/fullscreenTimerService.ts
- `ThemedApplication()` --calls--> `useAppTheme()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppearanceContext.tsx
- `ThemedApplication()` --calls--> `AppNavigator()`  [EXTRACTED]
  App.tsx → src/frontend/navigation/AppNavigator.tsx

## Import Cycles
- None detected.

## Communities (161 total, 32 thin omitted)

### Community 0 - "timerProgram.ts"
Cohesion: 0.05
Nodes (81): localMeetingRepository, timerCheckpointRepository, MeetingSchedule, checkpoint(), createTimer(), elapsed(), formatTime(), isCheckpoint() (+73 more)

### Community 1 - "JW Meeting Timer — Screen Flows and Navigation Specification"
Cohesion: 0.03
Nodes (67): 10. Acceptance checklist for SCREEN_FLOWS.md, 1. Purpose, scope, and conventions, 7. Phase-to-screen delivery map, 9. Unresolved UX/domain decisions, Agenda: reset all timers - 2026-11-27, App interruption and one-hour recovery - 0.0.3, App logo update, Assignment and device-sharing retirement: batch 1 (+59 more)

### Community 2 - "react"
Cohesion: 0.12
Nodes (28): react, homeTheme, diagnosticsEn, meetingProgramsEn, AppButton(), Props, AppCard(), AppScreen() (+20 more)

### Community 3 - "backupFormat.ts"
Cohesion: 0.08
Nodes (26): checksum(), expectRejection(), requireCondition(), runBackupChecks(), backupRepository, createBackupRepository(), BACKUP_TABLES, BackupArchive (+18 more)

### Community 4 - "JW Meeting Timer — Technical Implementation Plan"
Cohesion: 0.05
Nodes (44): 10. Sequenced implementation backlog, 11. Testing strategy, 12. Deployment and packaging, 13. Assumptions, constraints, deferred and out of scope, 14. Open decisions and change control, 15. Definition of done, 16. Reference materials for validation, 1. Executive architecture decision (+36 more)

### Community 5 - "workbookParser.ts"
Cohesion: 0.11
Nodes (35): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+27 more)

### Community 6 - "useAppTheme"
Cohesion: 0.13
Nodes (31): onboardingTheme, onboardingEn, PROFILE_TEXT, AppIcon(), icons, AppInput(), OnboardingMark(), OnboardingWaves() (+23 more)

### Community 7 - "JW Meeting Timer — API and Integration Contract"
Cohesion: 0.05
Nodes (43): 10. Authorization matrix and privacy boundary, 11. Known issues, decisions and maintenance rules, 12. Verification matrix and release acceptance, 1. Scope and architectural boundaries, 2. Naming, versioning and common conventions, 3. Environment and build-time configuration, 4. Source file mapping and module contracts, 5. In-process application API (no HTTP) (+35 more)

### Community 8 - "JW Meeting Timer — CI/CD and Release Roadmap"
Cohesion: 0.05
Nodes (42): 10. SQLite migration and client-data safety choreography, 11. Verification matrix and quality gates, 12.1 Normal release, 12.2 Failed Android release / rollback, 12. Release choreography (Android primary), 13.1 Preconditions, 13.2 Pull-over-SSH release (optional approved service), 13.3 VPS staging vs production (+34 more)

### Community 9 - "AppNavigator.tsx"
Cohesion: 0.10
Nodes (26): @react-navigation/native, @react-navigation/native-stack, appearanceEn, en, MainSection, homeEn, nativewindPreviewEn, ProfileSetupPrompt() (+18 more)

### Community 10 - "wolProgram.ts"
Cohesion: 0.11
Nodes (32): @js-temporal/polyfill, ArticleBlock, articleBlocks(), currentWolMonthWeeks(), currentWolWeek(), libraries, readWolWorkbookIssueWeeks(), wolArticleUrl() (+24 more)

### Community 11 - "Image Prompt Engineer Agent"
Cohesion: 0.05
Nodes (36): Advanced Capabilities, Advanced Prompt Patterns, Cinematic Portrait, Critical Rules You Must Follow, Environment & Setting Layer, Environmental Portrait, Example Prompt Templates, Fashion Photography (+28 more)

### Community 12 - "Image Prompt Engineer Agent"
Cohesion: 0.05
Nodes (36): Advanced Capabilities, Advanced Prompt Patterns, Cinematic Portrait, Critical Rules You Must Follow, Environment & Setting Layer, Environmental Portrait, Example Prompt Templates, Fashion Photography (+28 more)

### Community 13 - "Persona Walkthrough Specialist"
Cohesion: 0.06
Nodes (35): 🚀 Advanced Capabilities, Analyst Assessment Template (per fold), Cialdini's 7 Principles, 💭 Communication Style, Competitive Walkthrough, 🎯 Core Mission, 🚨 Critical Rules, Cross-Cultural Adaptation (+27 more)

### Community 14 - "Persona Walkthrough Specialist"
Cohesion: 0.06
Nodes (35): 🚀 Advanced Capabilities, Analyst Assessment Template (per fold), Cialdini's 7 Principles, 💭 Communication Style, Competitive Walkthrough, 🎯 Core Mission, 🚨 Critical Rules, Cross-Cultural Adaptation (+27 more)

### Community 15 - "useWorkbookFile.ts"
Cohesion: 0.12
Nodes (20): MAX_WORKBOOK_BYTES, WorkbookFile, WorkbookFileResult, WorkbookFileService, WorkbookTextResult, WorkbookTextService, workbookFileService, NativeExtractor (+12 more)

### Community 16 - "react-native"
Cohesion: 0.19
Nodes (16): react-native, react-native-safe-area-context, appearancePalettes, AppPalette, startupEn, colors, dimensions, spacing (+8 more)

### Community 17 - "syncTypes.ts"
Cohesion: 0.08
Nodes (26): isMeetingDutyKey(), MeetingDutyKey, exact(), parseSharedSchedule(), record(), SHARED_SCHEDULE_LIMITS, SharedDuty, SharedMeeting (+18 more)

### Community 18 - "legacyStoredRecords.ts"
Cohesion: 0.11
Nodes (25): validateData(), corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow (+17 more)

### Community 19 - "SettingsScreen.tsx"
Cohesion: 0.12
Nodes (21): AppUpdateService, UpdateResult, appResetEn, appUpdateEn, StartupLoadingScreen(), AppUpdateDialog(), UpdateDownloadPhase, AppResetContext (+13 more)

### Community 20 - "ArchitectUX Agent Personality"
Cohesion: 0.07
Nodes (29): 🚀 Advanced Capabilities, ArchitectUX Agent Personality, Bridge PM and Development, Create Developer-Ready Foundations, 🚨 Critical Rules You Must Follow, CSS Architecture Mastery, CSS Design System Foundation, Developer Experience (+21 more)

### Community 21 - "ArchitectUX Agent Personality"
Cohesion: 0.07
Nodes (29): 🚀 Advanced Capabilities, ArchitectUX Agent Personality, Bridge PM and Development, Create Developer-Ready Foundations, 🚨 Critical Rules You Must Follow, CSS Architecture Mastery, CSS Design System Foundation, Developer Experience (+21 more)

### Community 22 - "Android release builds"
Cohesion: 0.07
Nodes (27): 1. Link the Expo project, 2. Prepare private signing credentials, 3. Check and build, Android release builds, Build requirement: congregation meeting schedule pickers, Local Gradle fallback, Owner verification before building 0.0.3, Publish and update (+19 more)

### Community 23 - "FullscreenTimerSettingsScreen.tsx"
Cohesion: 0.14
Nodes (21): fullscreenTimerRepository, DEFAULT_FULLSCREEN_TIMER, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences() (+13 more)

### Community 24 - "useMeetings.ts"
Cohesion: 0.17
Nodes (19): MeetingType, isCalendarDate(), meetingWeek(), MeetingSummary, SavedMeeting, Selection, State, useMeetings() (+11 more)

### Community 25 - "FullscreenTimerView.tsx"
Cohesion: 0.20
Nodes (22): countdownColors, fullscreenPresentation, timerColors, timerLayout, timerPresentation, FullscreenTimerFace(), FullscreenTimerStatus(), FullscreenTimerView() (+14 more)

### Community 26 - "Brand Guardian Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Brand-First Approach, Brand Foundation Framework, Brand Guardian Agent Personality, Brand Protection Expertise, Brand Strategy Mastery, Brand Voice and Messaging, Create Comprehensive Brand Foundations (+19 more)

### Community 27 - "UX Researcher Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Behavioral Analysis Mastery, 🚨 Critical Rules You Must Follow, Ethical Research Practices, Insight Communication, 🔄 Learning & Memory, Pattern Recognition, Provide Actionable Insights (+19 more)

### Community 28 - "Whimsy Injector Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Balance Delight with Usability, Brand Personality Framework, Brand Personality Integration, Create Memorable Experiences, 🚨 Critical Rules You Must Follow, Gamification Mastery, Gamification System Design (+19 more)

### Community 29 - "Brand Guardian Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Brand-First Approach, Brand Foundation Framework, Brand Guardian Agent Personality, Brand Protection Expertise, Brand Strategy Mastery, Brand Voice and Messaging, Create Comprehensive Brand Foundations (+19 more)

### Community 30 - "UX Researcher Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Behavioral Analysis Mastery, 🚨 Critical Rules You Must Follow, Ethical Research Practices, Insight Communication, 🔄 Learning & Memory, Pattern Recognition, Provide Actionable Insights (+19 more)

### Community 31 - "Whimsy Injector Agent Personality"
Cohesion: 0.07
Nodes (27): 🚀 Advanced Capabilities, Balance Delight with Usability, Brand Personality Framework, Brand Personality Integration, Create Memorable Experiences, 🚨 Critical Rules You Must Follow, Gamification Mastery, Gamification System Design (+19 more)

### Community 32 - "syncCodec.ts"
Cohesion: 0.23
Nodes (24): isDeviceFingerprint(), checkMeetingOverlap(), canonicalSync(), emptySyncDocument(), exact(), integer(), isSyncId(), parseSyncDataset() (+16 more)

### Community 33 - "UI Designer Agent Personality"
Cohesion: 0.07
Nodes (26): 🚀 Advanced Capabilities, Component Library Architecture, Craft Pixel-Perfect Interfaces, Create Comprehensive Design Systems, 🚨 Critical Rules You Must Follow, Design System First Approach, Design System Mastery, Developer Collaboration (+18 more)

### Community 34 - "UI Designer Agent Personality"
Cohesion: 0.07
Nodes (26): 🚀 Advanced Capabilities, Component Library Architecture, Craft Pixel-Perfect Interfaces, Create Comprehensive Design Systems, 🚨 Critical Rules You Must Follow, Design System First Approach, Design System Mastery, Developer Collaboration (+18 more)

### Community 35 - "UI Designer Agent Personality"
Cohesion: 0.07
Nodes (26): 🚀 Advanced Capabilities, Component Library Architecture, Craft Pixel-Perfect Interfaces, Create Comprehensive Design Systems, 🚨 Critical Rules You Must Follow, Design System First Approach, Design System Mastery, Developer Collaboration (+18 more)

### Community 36 - "UI Designer Agent Personality"
Cohesion: 0.07
Nodes (26): 🚀 Advanced Capabilities, Component Library Architecture, Craft Pixel-Perfect Interfaces, Create Comprehensive Design Systems, 🚨 Critical Rules You Must Follow, Design System First Approach, Design System Mastery, Developer Collaboration (+18 more)

### Community 37 - "meetingRepository.ts"
Cohesion: 0.14
Nodes (21): assignIds(), claim(), corrupt(), createMeetingRepository(), decodeHeader(), MeetingRow, MeetingStorageError, newId() (+13 more)

### Community 38 - "Visual Storyteller Agent"
Cohesion: 0.08
Nodes (24): 🚀 Advanced Capabilities, 🚨 Critical Rules You Must Follow, Cross-Platform Adaptation, Cross-Platform Visual Strategy, Information Design & Data Visualization, Multimedia Content Creation, Multimedia Design Excellence, Step 1: Story Strategy Development (+16 more)

### Community 39 - "Visual Storyteller Agent"
Cohesion: 0.08
Nodes (24): 🚀 Advanced Capabilities, 🚨 Critical Rules You Must Follow, Cross-Platform Adaptation, Cross-Platform Visual Strategy, Information Design & Data Visualization, Multimedia Content Creation, Multimedia Design Excellence, Step 1: Story Strategy Development (+16 more)

### Community 40 - "JW Meeting Timer — Design Guidelines"
Cohesion: 0.09
Nodes (22): 10. Verification and acceptance gates, 11. Assumptions, unresolved design decisions, out of scope, 12. Design definition of done, 1. Scope and governing rules, 5. Shared component API guidance (specification, not implementation), 8. Secure-by-default and data-consistency UI rules, 9. Design-system ownership and implementation conventions, Appearance foundation update — 2026-11-22 (+14 more)

### Community 41 - "JW Timer UI/UX Refinement Implementation Plan"
Cohesion: 0.09
Nodes (22): Agent Availability and Contributions, Conflict Prevention, Deferred Work, Final source and release gate (2026-11-29), Global Constraints, JW Timer UI/UX Refinement Implementation Plan, Owner verification follow-up, Planning snapshot (before implementation) (+14 more)

### Community 42 - "UI Finish-Gate Reviewer Agent Personality"
Cohesion: 0.09
Nodes (21): 💭 Communication Style, 📋 Concrete Deliverables, Create a Design Contract, 🚨 Critical Rules You Must Follow, Evidence Before Opinion, Example: Generic Analytics Dashboard, Example: Mobile Operations Screen, Example: SaaS Setup Flow (+13 more)

### Community 43 - "UI Finish-Gate Reviewer Agent Personality"
Cohesion: 0.09
Nodes (21): 💭 Communication Style, 📋 Concrete Deliverables, Create a Design Contract, 🚨 Critical Rules You Must Follow, Evidence Before Opinion, Example: Generic Analytics Dashboard, Example: Mobile Operations Screen, Example: SaaS Setup Flow (+13 more)

### Community 44 - "MeetingEditorView.tsx"
Cohesion: 0.14
Nodes (16): MEETING_PLANNING_EN, AppToggleRow(), Props, MeetingChoices(), MeetingChoicesProps, MeetingFieldProps, LANGUAGES, MEETING_TYPES (+8 more)

### Community 45 - "App.tsx"
Cohesion: 0.13
Nodes (8): App(), ThemedApplication(), appUpdateService, AppearanceProvider(), AppUpdateProvider(), FullscreenTimerProvider(), OnboardingProvider(), ProfileProvider()

### Community 46 - "JW Meeting Timer — Coding Principles and Engineering Standards"
Cohesion: 0.10
Nodes (21): 10.1 Authorization test matrix (minimum), 10. Security and privacy standards (PoLP), 11. Accessibility and design-system standards, 12. Error handling, observability, and resilience, 13. Testing obligations, 14. CI, source control, and change management, 15. Code review checklist, 16. Merge blockers and exception process (+13 more)

### Community 47 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, expo-dev-client@~58.0.21, expo-file-system@~58.0.14, expo-status-bar@~58.0.5, expo-system-ui@~58.0.7, @js-temporal/polyfill@0.5.1, lucide-react-native@1.82.0, react@19.3.0 (+13 more)

### Community 48 - "TimerSessionView.tsx"
Cohesion: 0.22
Nodes (14): timerEn, timerPresentationEn, TimerAgendaCard(), Model, TimerSessionMessages(), AwakeWhilePresented(), Model, TimerSessionView() (+6 more)

### Community 49 - "OnboardingContext.tsx"
Cohesion: 0.13
Nodes (8): onboardingRepository, createOnboardingService(), OnboardingRepository, OnboardingService, onboardingService, OnboardingContext, State, Value

### Community 50 - "ColorPickerField.tsx"
Cohesion: 0.20
Nodes (14): fullscreenTimerEn, ColorPickerField(), choose(), chooseHue(), chooseShade(), swatches, AnalogTimerFace(), DialText() (+6 more)

### Community 51 - "package.json"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 52 - "backupRepository.ts"
Cohesion: 0.24
Nodes (15): expo-sqlite@~58.0.18, expo-sqlite, checkMigrations(), invalid(), migrationRows(), quote(), readTables(), replaceRows() (+7 more)

### Community 53 - "appDatabase.ts"
Cohesion: 0.16
Nodes (10): MEETING_SQL, MIGRATIONS, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL, MEETING_END_TIME_SQL (+2 more)

### Community 54 - "meetingValidation.ts"
Cohesion: 0.27
Nodes (14): buildWeekendProgram(), readWorkbookSource(), interval(), OverlapResult, failure(), isRecord(), isTimezone(), MEETING_LIMITS (+6 more)

### Community 55 - "meeting.types.ts"
Cohesion: 0.20
Nodes (12): WorkbookSource, MeetingDraft, MeetingPartKind, MeetingResult, MeetingValidationError, MeetingRepository, MeetingTarget, EditorForm (+4 more)

### Community 56 - "LocalProfile"
Cohesion: 0.22
Nodes (11): LocalProfile, ProfileDraft, ProfileResult, validateProfile(), createProfileService(), ProfileRepository, ProfileService, ProfileContext (+3 more)

### Community 57 - "BackupChecksView.tsx"
Cohesion: 0.24
Nodes (9): DiagnosticResult, RunBackupChecks, RunSqliteChecks, backupChecksEn, BackupChecksView(), useBackupChecks(), useSqliteChecks(), BackupChecksScreen() (+1 more)

### Community 58 - "useMeetingEditor"
Cohesion: 0.19
Nodes (17): localDate(), moveItem(), toDraft(), toForm(), useMeetingEditor(), addPart(), addSection(), edit() (+9 more)

### Community 59 - "useBackups.ts"
Cohesion: 0.23
Nodes (12): BackupService, backupService, backupEn, BackupsView(), Props, useBackups(), exportBackup(), perform() (+4 more)

### Community 61 - "watchtowerParser.ts"
Cohesion: 0.23
Nodes (11): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), WatchtowerCandidate (+3 more)

### Community 62 - "appUpdateService.ts"
Cohesion: 0.27
Nodes (8): AppUpdateFailure, UpdateFailureReason, fetchLatestAppRelease(), createAppUpdateService(), isNewerVersion(), releaseResult(), versionParts(), setup()

### Community 67 - "4. Detailed end-to-end workflows"
Cohesion: 0.15
Nodes (13): 4. Detailed end-to-end workflows, F01 — First-run offline onboarding, F02 — Create a Midweek or Weekend meeting manually, F03 — Assign microphone, timer, sound, and other duties, F04 — Start and operate a meeting timer, F05 — Import a downloaded meeting workbook PDF, F06 — Retrieve a supported online meeting program, F07 — Pair two devices and give schedule-reading access (+5 more)

### Community 68 - "JW Meeting Timer — System Design Specification"
Cohesion: 0.15
Nodes (13): 10. API, protocol and state contracts (design level), 11. Testing and approval matrix, 12. Unresolved business/domain questions, 13. Decisions, exclusions, and acceptance gates, 1. Purpose and boundaries, 2.1 Data classification, 2. Actors, assets, and responsibilities, 4. Technology and runtime topology (+5 more)

### Community 69 - "appearanceService.ts"
Cohesion: 0.21
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 70 - "📸 Inclusive Visuals Specialist"
Cohesion: 0.17
Nodes (11): 🚀 Advanced Capabilities, 🚨 Critical Rules You Must Follow, Example Code: The Dignified Video Prompt, 📸 Inclusive Visuals Specialist, 🔄 Learning & Memory, 💭 Your Communication Style, 🎯 Your Core Mission, 🧠 Your Identity & Memory (+3 more)

### Community 71 - "📸 Inclusive Visuals Specialist"
Cohesion: 0.17
Nodes (11): 🚀 Advanced Capabilities, 🚨 Critical Rules You Must Follow, Example Code: The Dignified Video Prompt, 📸 Inclusive Visuals Specialist, 🔄 Learning & Memory, 💭 Your Communication Style, 🎯 Your Core Mission, 🧠 Your Identity & Memory (+3 more)

### Community 72 - "Quiet Focus design system"
Cohesion: 0.17
Nodes (11): Approved countdown readability refinement (2026-11-29), Brand logo, Calm Console / Dark Console design system, Congregation profile reference, Fullscreen display, Onboarding reference, Previous Quiet Focus records, Quiet Focus design system (+3 more)

### Community 73 - "Product"
Cohesion: 0.17
Nodes (11): Accessibility and Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, First-use flow, Platform, Product, Product Purpose (+3 more)

### Community 75 - "compilerOptions"
Cohesion: 0.18
Nodes (10): expo/tsconfig.base, compilerOptions, moduleResolution, noFallthroughCasesInSwitch, noUncheckedIndexedAccess, strict, types, exclude (+2 more)

### Community 76 - "profile.ts"
Cohesion: 0.25
Nodes (8): isWeeklyMeetingSchedule(), MeetingSchedule, PROFILE_LIMITS, ProgramLanguage, WeeklyMeetingSchedule, profileErrorMessage(), ProfileFailure, draft

### Community 77 - "timerContrast.ts"
Cohesion: 0.38
Nodes (9): adjustedColor(), channels(), compositeColor(), contrastRatio(), dialSectorOpacity(), hexColor(), luminance(), readableCountdownColor() (+1 more)

### Community 78 - "Phase 0 Readiness Implementation Plan"
Cohesion: 0.20
Nodes (9): Global constraints, Observed on this PC, Owner device check, Phase 0 Readiness Implementation Plan, Remaining Phase 0 gates, Review focus, Task 1: Record confirmed decisions and inspect readiness, Task 2: Select a reproducible development build (+1 more)

### Community 79 - "profileRepository.ts"
Cohesion: 0.29
Nodes (6): localProfileRepository, newCongregationId(), ProfileRepositoryError, readProfile(), ProfileErrorCode, profileService

### Community 80 - "appResetService.ts"
Cohesion: 0.27
Nodes (4): AppResetService, AppResetStorage, createAppResetService(), fixture()

### Community 81 - "SettingsView.tsx"
Cohesion: 0.24
Nodes (8): settingsEn, AppIconName, Action, groups, Props, rowIcons, SettingsGroup(), SettingsView()

### Community 82 - "Calm Console / Dark Console Implementation Plan"
Cohesion: 0.22
Nodes (8): Calm Console / Dark Console Implementation Plan, Foundation file ownership, Home batch execution, Meetings batch execution, Owner acceptance for foundation, Preservation contract, Sequence and exclusive ownership, Timer and agenda batch execution

### Community 83 - "6.5 Trust, leadership, journal, sync"
Cohesion: 0.22
Nodes (9): 17. `devices` (local trusted-device registry), 18. `device_grants` (replicated authority), 19. `leadership_terms` (replicated authority), 20. `schedule_revisions` (replicated immutable publication), 21. `change_records` (transactional journal/outbox), 22. `sync_peers` (local only), 23. `sync_conflicts` (local quarantine), 24. `sync_sessions` (local diagnostics) (+1 more)

### Community 84 - "appResetDependencies.ts"
Cohesion: 0.28
Nodes (6): deleteAppDatabase(), deleteTimerDatabase(), appUpdateDownloader, UpdateAsset, appResetService, marker()

### Community 85 - "expo"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 86 - "ADR 0002: Local Phase 0 prototype"
Cohesion: 0.25
Nodes (7): ADR 0002: Local Phase 0 prototype, Boundaries, Confirmed evidence, Local Windows toolchain update, Prototype decisions, not owner requirements, Scope and approach, Sources consulted

### Community 87 - "2. Visual foundation"
Cohesion: 0.25
Nodes (8): 2.1 Design intent, 2.2 Semantic colors, light theme, 2.3 Semantic colors, dark theme, 2.4 Timer-specific palette and states, 2.5 CSS design-token reference (documentation only), 2.6 Typography, 2.7 Spacing, radii, elevation, icons, motion, 2. Visual foundation

### Community 88 - "JW-Timer source layout and naming"
Cohesion: 0.25
Nodes (8): Congregation meeting schedules, Dependency rules, In-app updates - version 0.0.3, JW-Timer source layout and naming, Naming, Preservation boundary, Responsibilities, Structure

### Community 89 - "3. Screen-level specification"
Cohesion: 0.25
Nodes (8): 3.1 Bootstrap and onboarding, 3.2 Home and meetings, 3.3 People and assignments, 3.4 Timer, 3.5 Import wizard, 3.6 Devices, synchronization, and leadership, 3.7 Settings and backup, 3. Screen-level specification

### Community 90 - "meetingProgramTheme.ts"
Cohesion: 0.29
Nodes (7): names, palettes, SectionColors, sectionColors(), sectionTone(), Tone, tones

### Community 91 - "ADR 0004: Read-only LAN schedule copies"
Cohesion: 0.29
Nodes (6): ADR 0004: Read-only LAN schedule copies, Decision, Received data, Revocation, Rollback, Verification

### Community 92 - "4. Reusable component library and contracts"
Cohesion: 0.29
Nodes (7): 4.1 Buttons, 4.2 Cards, 4.3 Data tables and scheduling grids, 4.4 Badges, chips, and status indicators, 4.5 Forms and controls, 4.6 Dialogs, sheets, feedback, and empty states, 4. Reusable component library and contracts

### Community 93 - "Fullscreen timer"
Cohesion: 0.29
Nodes (6): Acceptance, Direction, Fullscreen timer, Pending owner checks, States and constraints, Task

### Community 94 - "getAppDatabase"
Cohesion: 0.48
Nodes (4): AppDatabaseError, getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt()

### Community 95 - "sqliteDiagnostics.ts"
Cohesion: 0.38
Nodes (3): expectFailure(), requireCondition(), runSqliteDiagnostics()

### Community 97 - "programFormatting.ts"
Cohesion: 0.57
Nodes (5): formatCalendarDate(), formatCompactMeetingWeek(), formatMeetingWeek(), formatPickerMeetingWeek(), formatProgramDuration()

### Community 98 - "ADR 0003: React Navigation and source organization"
Cohesion: 0.33
Nodes (6): ADR 0003: React Navigation and source organization, Compatibility boundary, Decision, Forward path and rollback, Ownership, Verification status

### Community 99 - "ADR 0005: Trusted publishing and Phase 6 preservation"
Cohesion: 0.33
Nodes (6): ADR 0005: Trusted publishing and Phase 6 preservation, Approved policy, Content backup compatibility, Delivery and recovery, Storage and contract, Verification and rollback

### Community 100 - "ADR 0006: Retire assignments and device sharing"
Cohesion: 0.33
Nodes (5): ADR 0006: Retire assignments and device sharing, Data compatibility, Decision, Staging, Verification

### Community 101 - "6. Visual examples / screen blueprints"
Cohesion: 0.33
Nodes (6): 6.1 Home, 6.2 Meeting editor, 6.3 Timer, 6.4 Assignments, 6.5 Import and sync safety views, 6. Visual examples / screen blueprints

### Community 102 - "React Navigation and source organization implementation plan"
Cohesion: 0.33
Nodes (5): Constraints and rulings, Owner verification, deferred, React Navigation and source organization implementation plan, Review focus, Tasks

### Community 103 - "6.3 People and assignments"
Cohesion: 0.33
Nodes (6): 09. `people` (synchronized, private), 10. `responsibility_types` (synchronized), 11. `person_eligibilities` (synchronized), 12. `person_unavailability` (synchronized; optional feature), 13. `assignments` (synchronized, private), 6.3 People and assignments

### Community 104 - "6. Complete database schema and relational constraints"
Cohesion: 0.33
Nodes (6): 14. `import_jobs` (local only), 15. `import_candidates` (local only), 16. `source_links` (synchronized metadata), 6.4 Import and provenance, 6.7 Schema reconciliation with `TECHNICAL_PLAN.md`, 6. Complete database schema and relational constraints

### Community 105 - "6.6 Timer and local configuration"
Cohesion: 0.33
Nodes (6): 25. `timer_presets` (local only), 26. `timer_sessions` (local only, never synchronized), 27. `app_preferences` (local only), 28. `backup_manifests` (local only), 29. `schema_migrations` (local only), 6.6 Timer and local configuration

### Community 106 - "3. Real-world business workflows versus digitized workflows"
Cohesion: 0.33
Nodes (6): 3.1 Meeting program preparation, 3.2 Scheduling responsibilities, 3.3 Operating the meeting timer, 3.4 Synchronizing assignments without cloud, 3.5 Backup, loss, and recovery, 3. Real-world business workflows versus digitized workflows

### Community 107 - "Reference-based onboarding"
Cohesion: 0.33
Nodes (5): Accessibility and verification, Behavior, Button styling compatibility, Composition, Reference-based onboarding

### Community 108 - "Congregation profile"
Cohesion: 0.33
Nodes (5): Behavior, Congregation profile, Design, NativeWind rendering correction, Verification

### Community 109 - "metro.config.js"
Cohesion: 0.33
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@4.2.7, nativewind

### Community 110 - "ADR 0001: Timer operation and primary test device"
Cohesion: 0.40
Nodes (5): ADR 0001: Timer operation and primary test device, Consequences, Context, Decisions, Owner acceptance checks for the later prototype

### Community 111 - "AI-General-Instructions.md"
Cohesion: 0.40
Nodes (4): AI MASTER INSTRUCTIONS, General Response Instructions, Instruction Management, PURPOSE

### Community 112 - "3. Layout architecture"
Cohesion: 0.40
Nodes (5): 3.1 Mobile-first adaptive widths, 3.2 Screen chrome and structural regions, 3.3 Layout by major route, 3.4 Fullscreen timer invariants, 3. Layout architecture

### Community 113 - "7. Accessibility checklists"
Cohesion: 0.40
Nodes (5): 7.1 Per-component checklist, 7.2 Per-screen checklist, 7.3 Flow-level checklist, 7.4 Interaction checklist, 7. Accessibility checklists

### Community 114 - "Phase 6 owner verification"
Cohesion: 0.40
Nodes (5): Boundary, Commands, Negative and recovery checks, Phase 6 owner verification, Two-phone flow

### Community 115 - "6. Navigation, accessibility, security and error standards"
Cohesion: 0.40
Nodes (5): 6.1 Mobile-first visual hierarchy, 6.2 Accessibility acceptance gates, 6.3 Least-privilege and privacy UX, 6.4 Failure states and recovery, 6. Navigation, accessibility, security and error standards

### Community 116 - "Phase 0 Native Prototype Implementation Plan"
Cohesion: 0.40
Nodes (4): Acceptance, Files and interfaces, Phase 0 Native Prototype Implementation Plan, Tasks

### Community 117 - "Phase 0 SQLite native checks"
Cohesion: 0.40
Nodes (4): Design and implementation, Owner acceptance, Phase 0 SQLite native checks, Scope

### Community 118 - "Phase 6 completion implementation plan"
Cohesion: 0.40
Nodes (4): Acceptance work retained by owner, Constraints, Phase 6 completion implementation plan, Work units

### Community 119 - "6.1 Organization and templates"
Cohesion: 0.40
Nodes (5): 01. `congregations` (synchronized), 02. `congregation_settings` (synchronized), 03. `meeting_templates` (local catalog), 04. `meeting_template_parts` (local catalog), 6.1 Organization and templates

### Community 120 - "6.2 Meetings and agenda"
Cohesion: 0.40
Nodes (5): 05. `meetings` (synchronized), 06. `meeting_sections` (synchronized), 07. `meeting_parts` (synchronized), 08. `program_references` (synced where needed), 6.2 Meetings and agenda

### Community 121 - "8. Security and consistency mapping (ACID + PoLP)"
Cohesion: 0.40
Nodes (5): 8.1 ACID transaction map, 8.2 Device permission matrix, 8.3 Threat → control → verification, 8.4 Data privacy and retention, 8. Security and consistency mapping (ACID + PoLP)

### Community 122 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 123 - "AppearanceContextValue"
Cohesion: 0.50
Nodes (3): AppearancePreference, AppearanceContextValue, AppearanceState

### Community 124 - "4. TypeScript and React Native conventions"
Cohesion: 0.50
Nodes (4): 4.1 Type safety, 4.2 Naming and file scope, 4.3 React composition, 4. TypeScript and React Native conventions

### Community 125 - "2. Information architecture"
Cohesion: 0.50
Nodes (4): 2.1 Primary route map, 2.2 Grouped Expo Router file layout (proposed extension), 2.3 Navigation rules, 2. Information architecture

### Community 126 - "5. Interaction contracts and consistency rules"
Cohesion: 0.50
Nodes (4): 5.1 Write path and authoritative sources, 5.2 Domain invariants reflected in screens, 5.3 Status vocabulary (consistent across screens), 5. Interaction contracts and consistency rules

### Community 127 - "8. Screen and flow testing plan"
Cohesion: 0.50
Nodes (4): 8.1 Unit / domain tests, 8.2 Integration tests, 8.3 Android end-to-end journeys, 8. Screen and flow testing plan

### Community 128 - "Current-Month WOL Import Implementation Plan"
Cohesion: 0.50
Nodes (3): Current-Month WOL Import Implementation Plan, Design and constraints, Tasks

### Community 129 - "7. Core domain invariants and business rules"
Cohesion: 0.50
Nodes (4): 7.1 Schedule states, 7.2 Timer invariants, 7.3 Assignment time semantics, 7. Core domain invariants and business rules

### Community 130 - "app-updater/package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 131 - "backup-crypto/package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 132 - "meeting-schedule-picker/package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 133 - "workbook-pdf/package.json"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 134 - "expo-navigation-bar"
Cohesion: 0.33
Nodes (4): expo-navigation-bar@~58.0.4, react-native-reanimated@4.7.1, expo-navigation-bar, react-native-reanimated

### Community 135 - "8. Offline import and external data boundaries"
Cohesion: 0.67
Nodes (3): 8.1 PDF workbook imports, 8.2 Online public sources, 8. Offline import and external data boundaries

## Knowledge Gaps
- **1 isolated node(s):** `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1257 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `JW Meeting Timer — API and Integration Contract` connect `JW Meeting Timer — API and Integration Contract` to `0003-react-navigation-and-source-layout.md`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `timerProgram.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05022488755622189 - nodes in this community are weakly interconnected._
- **Why does `Result` connect `JW Meeting Timer — API and Integration Contract` to `FullscreenTimerSettingsScreen.tsx`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `JW Meeting Timer — Screen Flows and Navigation Specification` be split into smaller, more focused modules?**
  _Cohesion score 0.029850746268656716 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.12395929694727105 - nodes in this community are weakly interconnected._
- **Should `backupFormat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07922705314009662 - nodes in this community are weakly interconnected._