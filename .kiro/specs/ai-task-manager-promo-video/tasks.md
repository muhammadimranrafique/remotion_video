# Implementation Plan: AI Task Manager Promo Video

## Overview

Convert the feature design into a series of prompts for a code-generation LLM that will implement each step with incremental progress. Make sure that each prompt builds on the previous prompts, and ends with wiring things together. There should be no hanging or orphaned code that isn't integrated into a previous step. Focus ONLY on tasks that involve writing, modifying, or testing code.

The plan scaffolds a Remotion 4.x TypeScript project, builds the branding and data foundations, implements pure animation helpers (each covered by a property-based test), then implements the six narrative scenes and wires them — together with voiceover and music tracks — into the horizontal `AiTaskManagerPromo` and vertical `AiTaskManagerPromoVertical` compositions. Property tests use `fast-check` and target the six correctness properties from the design. Integration tests invoke the real `remotion render` pipeline to validate codec, duration, and the missing-asset failure mode.

## Tasks

- [ ] 1. Scaffold the Remotion 4.x TypeScript project
  - [ ] 1.1 Initialize `package.json` with Remotion 4.x dependencies and npm scripts
    - Add `remotion@^4.0.0`, `@remotion/cli@^4.0.0`, `@remotion/google-fonts`, React, ReactDOM
    - Add devDependencies: `typescript`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `fast-check`, `@types/react`, `@types/react-dom`
    - Define scripts:
      - `dev`: `remotion studio`
      - `render`: `remotion render AiTaskManagerPromo out/ai-task-manager-promo.mp4 --codec=h264`
      - `render:vertical`: `remotion render AiTaskManagerPromoVertical out/ai-task-manager-promo-vertical.mp4 --codec=h264`
      - `render:gif`: `remotion render AiTaskManagerPromo out/ai-task-manager-promo.gif --codec=gif`
      - `typecheck`: `tsc --noEmit`
      - `test`: `vitest --run`
    - _Requirements: 1.4, 13.4, 13.5, 13.6, 14.1_

  - [ ] 1.2 Create `tsconfig.json` extending `@remotion/cli/tsconfig.json`
    - Extend `@remotion/cli/tsconfig.json`
    - Enable strict mode, `jsx: react-jsx`, `noEmit`, `moduleResolution: bundler`
    - Include `src/**/*.ts` and `src/**/*.tsx`
    - _Requirements: 14.4_

  - [ ] 1.3 Create project directory structure and static asset folders
    - Create empty directories `src/`, `src/scenes/`, `src/brand/`, `src/data/`, `src/animation/`
    - Create `public/`, `public/images/`, `public/audio/`, `public/fonts/`
    - Create `out/` directory and add it to `.gitignore`
    - Add a small placeholder `public/images/logo.svg` (e.g., a 256×256 SVG mark) so renders can run end-to-end
    - _Requirements: 11.4, 11.5, 14.3_

  - [ ] 1.4 Create `README.md` documenting scripts and asset locations
    - Document `dev`, `render`, `render:vertical`, `render:gif` scripts with example invocations
    - Document Brand_Tokens location (`src/brand/tokens.ts`), Sample_Task_Dataset location (`src/data/sampleTasks.ts`), and Static_Asset directories (`public/images`, `public/audio`, `public/fonts`)
    - _Requirements: 14.5_

- [ ] 2. Build branding, font loading, and the typed sample task dataset
  - [ ] 2.1 Implement Brand_Tokens module at `src/brand/tokens.ts`
    - Export `colors` with `background`, `surface`, `textPrimary`, `textSecondary`, `accent`, `priorityScale` (length-10 tuple of hex strings), and `priorityDefault` fallback color
    - Export `fonts` with `display`, `body`, and `mono` font-family stacks
    - Export `logoPath = 'images/logo.svg'` and `productName = 'TaskPilot'`
    - Export `BrandTokens` type and a combined `tokens: BrandTokens` constant
    - _Requirements: 11.1, 11.2_

  - [ ]* 2.2 Write unit test for Brand_Tokens shape
    - Assert all named exports exist (`colors`, `fonts`, `logoPath`, `productName`)
    - Assert `colors.priorityScale.length === 10` and each entry matches `/^#[0-9A-Fa-f]{6}$/`
    - Assert `colors.priorityDefault` matches the same hex pattern
    - _Requirements: 11.1, 11.2_

  - [ ] 2.3 Implement font loading at `src/brand/loadFonts.ts`
    - Use `@remotion/google-fonts/Inter` (or equivalent) to load display and body fonts
    - Invoke `loadFont()` at module evaluation so fonts register before frame 0
    - Re-export a no-op or font metadata so `Root.tsx` can import the module for side effects
    - _Requirements: 11.3_

  - [ ] 2.4 Implement Sample_Task_Dataset and `AiPriority` brand at `src/data/sampleTasks.ts`
    - Define `AiPriority = number & { readonly __brand: 'AiPriority' }`
    - Implement `toAiPriority(value: number): AiPriority` that throws `RangeError` for non-integer or out-of-range `[1, 10]` values
    - Define `Task` type with `id`, `title`, `dueDate` (ISO 8601), `aiPriority: AiPriority`, `estimatedMinutes`
    - Export `sampleTasks: readonly Task[]` with at least 12 entries spanning priority scores 1 through 10
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [ ]* 2.5 Write property test for `toAiPriority` factory
    - **Property 4: AiPriority factory validation round-trip**
    - **Validates: Requirements 12.3, 12.5**
    - Use `fast-check` with `fc.oneof(fc.integer(), fc.float(), fc.constantFrom(NaN, Infinity, -Infinity))` (≥100 runs)
    - For integer `n` in `[1, 10]`: assert `Number(toAiPriority(n)) === n`
    - For all other values: assert `toAiPriority(n)` throws `RangeError`
    - _Requirements: 12.3, 12.5_

- [ ] 3. Implement pure animation helpers
  - [ ] 3.1 Implement `computeTimeline` at `src/animation/timeline.ts`
    - Export `TimelineSlot = { from: number; durationInFrames: number }`
    - Implement `computeTimeline(scenes: readonly { durationInFrames: number }[], overlap: number): TimelineSlot[]`
    - First slot starts at frame 0; each non-final slot extends its duration by `overlap`; final slot keeps its raw duration
    - _Requirements: 2.3, 2.5_

  - [ ]* 3.2 Write property test for `computeTimeline`
    - **Property 1: Timeline correctness for any duration list and overlap**
    - **Validates: Requirements 2.3, 2.5**
    - Use `fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 1, maxLength: 20 })` × `fc.nat({ max: 100 })` (≥100 runs)
    - Assert `slots[0].from === 0`
    - Assert `slots[i].from === sum(durations[0..i-1])` for all `i > 0`
    - Assert `slots[i].durationInFrames === durations[i] + overlap` for all `i < n - 1`
    - Assert `slots[n-1].durationInFrames === durations[n-1]`
    - _Requirements: 2.3, 2.5_

  - [ ] 3.3 Implement `musicVolume` at `src/animation/audio.ts`
    - Implement `musicVolume(frame: number, totalFrames: number): number`
    - Return `0.25` when `frame <= totalFrames - 60`
    - Return `0` when `frame >= totalFrames`
    - Linearly interpolate from `0.25` to `0` between `totalFrames - 60` and `totalFrames`
    - _Requirements: 10.4, 10.5_

  - [ ]* 3.4 Write property test for `musicVolume`
    - **Property 2: Music volume piecewise behavior**
    - **Validates: Requirements 10.4, 10.5**
    - Use `fc.integer({ min: 0, max: 5000 })` × `fc.integer({ min: 60, max: 5000 })` (≥100 runs)
    - Assert piecewise values at the three regions
    - Assert monotonic non-increasing across two arbitrary frames
    - _Requirements: 10.4, 10.5_

  - [ ] 3.5 Implement `priorityToColor` at `src/animation/priorityColor.ts`
    - Implement `priorityToColor(score: number, tokens: BrandTokens): string`
    - For integer `score` in `[1, 10]` return `tokens.colors.priorityScale[score - 1]`
    - For all other inputs (non-integer, out of range, NaN, Infinity) return `tokens.colors.priorityDefault`
    - _Requirements: 7.3, 7.4_

  - [ ]* 3.6 Write property test for `priorityToColor`
    - **Property 3: Priority-to-color total mapping**
    - **Validates: Requirements 7.3, 7.4**
    - Use `fc.oneof(fc.integer(), fc.float(), fc.constantFrom(NaN, Infinity, -Infinity))` (≥100 runs)
    - Assert valid integer scores map to the corresponding `priorityScale` entry
    - Assert all other inputs map to `priorityDefault`
    - _Requirements: 7.3, 7.4_

  - [ ] 3.7 Implement `sortedDestinationIndex` at `src/animation/sortedDestination.ts`
    - Implement `sortedDestinationIndex(tasks: readonly Task[], i: number): number`
    - Returns the index of `tasks[i]` after a stable descending-by-`aiPriority` sort
    - Use original index as tie-break to keep the function deterministic
    - _Requirements: 6.2_

  - [ ]* 3.8 Write property test for `sortedDestinationIndex`
    - **Property 5: Reorder destination matches descending-priority sort**
    - **Validates: Requirements 6.2**
    - Generate arrays of `Task` records with distinct ids and `aiPriority` in `[1, 10]` (≥100 runs)
    - For each index `i`, build the descending sort manually and assert the destination index matches
    - Confirm tie-break preserves original order
    - _Requirements: 6.2_

  - [ ] 3.9 Implement `pulseBlur` at `src/animation/pulse.ts`
    - Implement `pulseBlur(frame: number): number`
    - For `frame < 60` return `16` (no pulse before activation)
    - For `frame >= 60` compute a 45-frame periodic value in `[16, 32]` (e.g., sine-driven over `(frame - 60) % 45`)
    - _Requirements: 8.4_

  - [ ]* 3.10 Write property test for `pulseBlur`
    - **Property 6: CTA pulse stays bounded and is 45-frame periodic**
    - **Validates: Requirements 8.4**
    - Use `fc.integer({ min: 60, max: 100000 })` (≥100 runs)
    - Assert `16 <= pulseBlur(f) <= 32`
    - Assert `pulseBlur(f) === pulseBlur(f + 45)` (within a tiny float epsilon)
    - _Requirements: 8.4_

- [ ] 4. Checkpoint - Foundations ready
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement scene components
  - [ ] 5.1 Implement `PromoPropsContext` at `src/PromoPropsContext.tsx`
    - Export `PromoProps = { productName: string; tagline: string; ctaUrl: string }`
    - Create a React context with a sensible default and a `usePromoProps()` hook
    - This context is consumed by scenes and provided by `PromoVideo` (broken out into its own module to prevent a circular import between scenes and `PromoVideo`)
    - _Requirements: 1.5, 5.2, 5.3, 8.2_

  - [ ] 5.2 Implement `HookScene` at `src/scenes/HookScene.tsx`
    - Render the hook text "Your to-do list runs you. Not the other way around." with `tokens.fonts.display`
    - Render the logo via `staticFile('images/logo.svg')` at top-left with margins `left: 64`, `top: 48`
    - Use `useCurrentFrame()` and `useVideoConfig()`; drive opacity (0→1) and translateY (40→0) via `spring({ frame, fps, config: { damping: 18, stiffness: 90 } })`
    - Spring naturally settles after frame 45, holding final values for the remaining duration
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 9.1, 9.2, 9.3_

  - [ ]* 5.3 Write unit tests for `HookScene`
    - Render at frames 0, 22, 45, 90 inside a Remotion `<Sequence>` test wrapper and assert opacity/translateY trajectory
    - Assert hook text content and font family
    - Assert logo position styles include `left: 64px` and `top: 48px`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 5.4 Implement `ProblemScene` at `src/scenes/ProblemScene.tsx`
    - Render at least 8 to-do row mockups from `sampleTasks.slice(0, 8)`
    - Animate each row's `translateX` from `-1920` to `0` using `interpolate(frame, [30 + i*4, 30 + i*4 + 90], [-1920, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`
    - For `frame >= 150` render the overlay "Which one matters most?" centered horizontally at `top: 60% * height`
    - _Requirements: 4.1, 4.2, 4.3, 9.1, 9.2, 9.3, 9.4_

  - [ ]* 5.5 Write unit tests for `ProblemScene`
    - Assert 8 rows render with content from `sampleTasks`
    - Assert row `translateX` values at representative frames (e.g., 30, 60, 120) reflect the staggered interpolation
    - Assert overlay text is absent at frame 149 and present at frame 150 with the correct vertical anchor
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ] 5.6 Implement `ProductRevealScene` at `src/scenes/ProductRevealScene.tsx`
    - Render the logo centered (flex centering inside `AbsoluteFill`)
    - Read `productName` and `tagline` from `usePromoProps()`; render product name `translateY: 120` below logo center, tagline `translateY: 64` below product name
    - Drive logo `scale` from `0.6` to `1.0` via `spring({ frame, fps, from: 0.6, to: 1.0, config: { damping: 12, stiffness: 120, mass: 0.8 }, durationInFrames: 30 })`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 9.1, 9.2, 9.3_

  - [ ]* 5.7 Write unit tests for `ProductRevealScene`
    - Assert logo is centered horizontally and vertically
    - Assert `productName` and `tagline` are rendered with the configured vertical offsets
    - Assert scale at frames 0, 15, 30, 60 follows the spring curve and holds at 1.0 after frame 30
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ] 5.8 Implement `AiPrioritizationScene` at `src/scenes/AiPrioritizationScene.tsx`
    - Render at least 8 rows with title, due date, AI score, and "AI" badge from `sampleTasks`
    - Use `sortedDestinationIndex` to compute each row's destination Y, then `interpolate(frame, [90, 240], [originalY, sortedY], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`
    - For `frame >= 90` render the "AI" badge using `tokens.colors.accent`
    - For `frame >= 300` render the "Auto-prioritized in 0.3s" callout anchored top-right with horizontal margin `80`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 9.1, 9.2, 9.3, 9.4_

  - [ ]* 5.9 Write unit tests for `AiPrioritizationScene`
    - Assert row content (title, due date, AI score) is present
    - Assert AI badges are absent at frame 89 and present at frame 90
    - Assert callout is absent at frame 299 and present at frame 300
    - Assert row destination Y at frame 240 matches descending sort by `aiPriority`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ] 5.10 Implement `SmartSchedulingScene` at `src/scenes/SmartSchedulingScene.tsx`
    - Render a 7-column × 12-row CSS grid with `tokens.colors.surface` cell backgrounds
    - Animate at least 6 task blocks sliding into slots via `interpolate(frame, [60 + i*12, 60 + i*12 + 30], [width, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`
    - Color each block via `priorityToColor(task.aiPriority, tokens)` (covers AC 7.4 fallback path automatically)
    - For `frame >= 300` render the "Smart Scheduling" label at the top with `tokens.fonts.display`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 9.1, 9.2, 9.3, 9.4_

  - [ ]* 5.11 Write unit tests for `SmartSchedulingScene`
    - Assert 7×12 (or larger) grid is rendered
    - Assert at least 6 task blocks animate with the configured 12-frame stagger
    - Assert each task block uses `priorityToColor` output as its fill color
    - Assert "Smart Scheduling" label is absent at frame 299 and present at frame 300
    - _Requirements: 7.1, 7.2, 7.3, 7.5_

  - [ ] 5.12 Implement `CallToActionScene` at `src/scenes/CallToActionScene.tsx`
    - Render the "Try it free" button centered horizontally at `top: 55% * height`
    - Read `ctaUrl` from `usePromoProps()`; render below the button with vertical offset `48`
    - Drive button `scale` from `0.8` to `1.0` via `spring({ frame, fps, from: 0.8, to: 1.0, config: { damping: 14, stiffness: 110 }, durationInFrames: 30 })`
    - For `frame >= 60` use `pulseBlur(frame)` to set `boxShadow` blur radius (16–32 px) with `tokens.colors.accent`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3_

  - [ ]* 5.13 Write unit tests for `CallToActionScene`
    - Assert "Try it free" button content and 55% vertical anchor
    - Assert `ctaUrl` is rendered below the button
    - Assert scale at frames 0, 15, 30 matches the spring curve
    - Assert `boxShadow` blur values at frames 60, 60+22, 60+45 derive from `pulseBlur`
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ] 6. Wire compositions, audio, and the registry
  - [ ] 6.1 Implement `PromoVideo` at `src/PromoVideo.tsx`
    - Read `productName`, `tagline`, `ctaUrl` from props and provide them via `PromoPropsContext`
    - Define the `SCENES` array (HookScene 150, ProblemScene 240, ProductRevealScene 240, AiPrioritizationScene 450, SmartSchedulingScene 420, CallToActionScene 300)
    - Use `computeTimeline(SCENES, 15)` to derive `<Sequence from durationInFrames>` props per scene
    - Mount `<Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />`
    - Mount `<Audio src={staticFile('audio/music.mp3')} volume={(f) => musicVolume(f, durationInFrames)} />` using `durationInFrames` from `useVideoConfig()`
    - Wrap everything in an `AbsoluteFill` styled with `tokens.colors.background`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ] 6.2 Implement `Root.tsx` registering both compositions
    - Import `loadFonts` for side effects so fonts register before any frame
    - Define `PROMO_DEFAULT_PROPS: PromoProps = { productName: 'TaskPilot', tagline: '…', ctaUrl: 'https://taskpilot.app' }`
    - Register `<Composition id="AiTaskManagerPromo" component={PromoVideo} width={1920} height={1080} fps={30} durationInFrames={1800} defaultProps={PROMO_DEFAULT_PROPS} />`
    - Register `<Composition id="AiTaskManagerPromoVertical" component={PromoVideo} width={1080} height={1920} fps={30} durationInFrames={1800} defaultProps={PROMO_DEFAULT_PROPS} />`
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 14.2_

  - [ ] 6.3 Implement bundler entry at `src/index.ts`
    - Single statement: `registerRoot(Root)` from Remotion, importing `Root` from `./Root`
    - _Requirements: 14.2_

  - [ ]* 6.4 Write unit tests for `PromoVideo` audio mounting
    - Render `<PromoVideo />` inside a Remotion test composition wrapper
    - Assert two `<Audio>` elements are mounted: voiceover at `volume={1.0}` and music with a frame-driven `volume` callback
    - Sample the music `volume` callback at frames 0, 1740, 1770, 1800 and compare to `musicVolume`
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 6.5 Write smoke test for composition registration
    - Import `Root.tsx` and inspect registered compositions
    - Assert `AiTaskManagerPromo` has `width=1920`, `height=1080`, `fps=30`, `durationInFrames=1800`, and typed `defaultProps`
    - Assert `AiTaskManagerPromoVertical` has `width=1080`, `height=1920`, `fps=30`, `durationInFrames=1800`
    - Assert sum of scene durations equals 1800
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 2.1, 2.2, 2.4, 14.2_

- [ ] 7. Integration and project-structure validation
  - [ ]* 7.1 Write integration render test for the horizontal composition
    - Programmatically run `remotion render AiTaskManagerPromo <tmp>.mp4 --codec=h264` (or use `renderMedia`)
    - Use `ffprobe` (from `ffmpeg-static` or system) to assert codec is `h264` and duration is `60s ± 1/30s`
    - Clean up the temp output file after the assertion
    - _Requirements: 13.1, 13.2, 13.7_

  - [ ]* 7.2 Write integration test for missing audio asset failure mode
    - Temporarily move `public/audio/voiceover.mp3` aside (or render to a fixture project missing the file)
    - Invoke the render command; assert it exits non-zero and stderr/error contains the missing asset path
    - Restore the asset on completion
    - _Requirements: 10.6_

  - [ ]* 7.3 Write static smoke test for `package.json` scripts and project structure
    - Read `package.json` and assert `dev`, `render`, `render:vertical`, `render:gif` scripts contain the exact expected commands
    - Assert `dependencies.remotion` matches `^4.0.0`
    - Assert directories exist: `public/images`, `public/audio`, `public/fonts`, and `src/scenes/<SceneName>.tsx` for all six scenes
    - Assert `tsc --noEmit` exits clean (spawn child process)
    - _Requirements: 1.4, 11.5, 13.4, 13.5, 13.6, 14.1, 14.3, 14.4, 14.5_

- [ ] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP build, but are recommended for a production-quality deliverable.
- Property tests target the six correctness properties from the design and use `fast-check` with at least 100 runs each. Each property test is annotated with its property number and the requirement clauses it validates.
- Scene unit tests are example-based because the scene rendering logic is tested through Remotion's `<Sequence>` frame-driven API rather than universal properties.
- Integration render tests (7.1, 7.2) actually invoke the Remotion render pipeline and `ffprobe`, so they require `ffmpeg`/`ffprobe` to be available locally. They are intentionally optional so the core suite stays fast.
- All scenes use `useCurrentFrame()` and `useVideoConfig()` per AC 9.1–9.4; the timeline overlap of 15 frames is computed from a single source of truth in `computeTimeline`.
- The branded `AiPriority` type plus the `toAiPriority` factory enforces validity at both compile time (AC 12.5) and runtime, and is the only legal way to construct a `Task`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4"] },
    { "id": 1, "tasks": ["2.1", "2.4"] },
    { "id": 2, "tasks": ["2.3", "3.1", "3.3", "3.5", "3.7", "3.9", "5.1"] },
    { "id": 3, "tasks": ["2.2", "2.5", "3.2", "3.4", "3.6", "3.8", "3.10"] },
    { "id": 4, "tasks": ["5.2", "5.4", "5.6", "5.8", "5.10", "5.12"] },
    { "id": 5, "tasks": ["5.3", "5.5", "5.7", "5.9", "5.11", "5.13", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.4"] },
    { "id": 7, "tasks": ["6.3", "6.5"] },
    { "id": 8, "tasks": ["7.1", "7.2", "7.3"] }
  ]
}
```
