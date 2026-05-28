# Requirements Document

## Introduction

This feature delivers a programmatic marketing/demo video for an AI-powered task manager product (referred to as "the Product") built with Remotion 4.x. The video showcases the Product's core capabilities: AI auto-prioritization of to-dos, smart scheduling, and the task management user experience. The video is rendered as a self-contained MP4 file suitable for use on a marketing landing page, social media platforms, and product launch communications.

The deliverable is a Remotion project (React-based) that defines compositions, scenes, animations, audio, and a render configuration. The output is produced via Remotion's CLI/render API and the project must be reproducible from source so that copy, branding, and timing can be revised without re-authoring scenes from scratch.

## Glossary

- **Remotion_Project**: The React/TypeScript codebase containing the Remotion `Composition` registry, scene components, assets, and render configuration that produces the video.
- **Composition**: A Remotion `<Composition>` registration that declares an `id`, component, `durationInFrames`, `fps`, `width`, and `height`.
- **Promo_Composition**: The primary `<Composition>` registered with id `AiTaskManagerPromo` that renders the full marketing video.
- **Scene**: A discrete narrative segment of the Promo_Composition implemented as a React component and mounted via a Remotion `<Sequence>` with a defined `from` (start frame) and `durationInFrames`.
- **Scene_Timeline**: The ordered set of Scenes mounted inside the Promo_Composition via `<Sequence>` components, defining when each Scene appears and for how long.
- **Animation_System**: The set of Remotion primitives (`useCurrentFrame`, `useVideoConfig`, `spring`, `interpolate`) used to drive per-frame animation values inside Scenes.
- **Voiceover_Track**: A single narrated audio file mounted via Remotion's `<Audio>` component, aligned to the Scene_Timeline.
- **Music_Track**: A background music audio file mounted via Remotion's `<Audio>` component with reduced volume relative to the Voiceover_Track.
- **Static_Asset**: Any image, font, audio, or icon file served from Remotion's `public/` directory and referenced through `staticFile()`.
- **Brand_Tokens**: A centralized TypeScript module exporting the color palette, typography, logo path, and product name used by all Scenes.
- **Sample_Task_Dataset**: A static, in-repo TypeScript dataset of representative to-do items (title, due date, priority, AI-assigned priority score) used to populate UI mockup Scenes.
- **Renderer**: The Remotion render pipeline invoked via `npx remotion render` or the programmatic `renderMedia` API.
- **Render_Output**: The final encoded video file produced by the Renderer.

## Requirements

### Requirement 1: Video Format and Composition Configuration

**User Story:** As a marketing lead, I want the promo video to be produced at standard marketing-quality format settings, so that it can be uploaded to a landing page and major social platforms without re-encoding.

#### Acceptance Criteria

1. THE Promo_Composition SHALL be registered with id `AiTaskManagerPromo`, width `1920`, height `1080`, and fps `30`.
2. THE Promo_Composition SHALL have a `durationInFrames` value equivalent to 60 seconds at 30 fps (i.e., `1800` frames).
3. THE Remotion_Project SHALL register an additional vertical Composition with id `AiTaskManagerPromoVertical`, width `1080`, height `1920`, fps `30`, and the same `durationInFrames` as the Promo_Composition, reusing the same Scene components.
4. THE Remotion_Project SHALL declare the Remotion version as `^4.0.0` in `package.json`.
5. WHERE the developer overrides composition props via Remotion's input props mechanism, THE Promo_Composition SHALL accept a typed `defaultProps` object containing at minimum `productName: string` and `tagline: string`.

### Requirement 2: Scene Timeline Structure

**User Story:** As a viewer, I want the video to walk me through a clear narrative from problem to product reveal to call-to-action, so that I understand what the Product does and why I should try it.

#### Acceptance Criteria

1. THE Scene_Timeline SHALL contain exactly six Scenes mounted in the following order: `HookScene`, `ProblemScene`, `ProductRevealScene`, `AiPrioritizationScene`, `SmartSchedulingScene`, and `CallToActionScene`.
2. THE Scene_Timeline SHALL allocate the following durations in frames at 30 fps: `HookScene` 150, `ProblemScene` 240, `ProductRevealScene` 240, `AiPrioritizationScene` 450, `SmartSchedulingScene` 420, `CallToActionScene` 300.
3. THE Scene_Timeline SHALL mount each Scene inside a `<Sequence>` whose `from` value equals the cumulative sum of the `durationInFrames` of all preceding Scenes, starting at frame `0` for `HookScene`.
4. THE sum of all Scene durations in the Scene_Timeline SHALL equal the `durationInFrames` of the Promo_Composition.
5. THE Scene_Timeline SHALL apply a cross-scene transition of `15` frames between adjacent Scenes by overlapping each Scene's `<Sequence>` with the next via Remotion's `<Sequence>` `from` and `durationInFrames` props.

### Requirement 3: Hook Scene Content

**User Story:** As a viewer, I want the opening seconds to grab my attention with a clear hook, so that I keep watching past the first three seconds.

#### Acceptance Criteria

1. THE HookScene SHALL display the text "Your to-do list runs you. Not the other way around." rendered using the Brand_Tokens display font.
2. WHEN the HookScene local frame is between `0` and `45`, THE HookScene SHALL animate the hook text's opacity from `0` to `1` and `translateY` from `40` to `0` using `spring()` from `@remotion/spring` with `fps` from `useVideoConfig()`.
3. WHILE the HookScene local frame is greater than `45`, THE HookScene SHALL hold the hook text at its final animated values of opacity `1` and `translateY` `0`.
4. THE HookScene SHALL render the Product logo Static_Asset in the top-left corner with a horizontal margin of `64` pixels and a vertical margin of `48` pixels.

### Requirement 4: Problem Scene Content

**User Story:** As a viewer, I want to see the problem the Product solves before I see the Product, so that I understand the value proposition.

#### Acceptance Criteria

1. THE ProblemScene SHALL display a stack of at least eight rendered to-do row mockups populated from the Sample_Task_Dataset.
2. WHEN the ProblemScene local frame is between `30` and `120`, THE ProblemScene SHALL animate each to-do row's `translateX` from `-1920` to `0` using `interpolate` with `extrapolateRight: 'clamp'`, staggered by `4` frames per row.
3. WHILE the ProblemScene local frame is greater than or equal to `150`, THE ProblemScene SHALL render an overlay text reading "Which one matters most?" centered horizontally at `60%` of the composition height.

### Requirement 5: Product Reveal Scene Content

**User Story:** As a viewer, I want to see the Product's name and brand identity clearly, so that I can recognize and remember it.

#### Acceptance Criteria

1. THE ProductRevealScene SHALL render the Product logo Static_Asset centered horizontally and vertically.
2. THE ProductRevealScene SHALL render the `productName` prop from the Promo_Composition input props as text below the logo with a vertical offset of `120` pixels.
3. THE ProductRevealScene SHALL render the `tagline` prop from the Promo_Composition input props as text below the product name with a vertical offset of `64` pixels from the product name.
4. WHEN the ProductRevealScene local frame is between `0` and `30`, THE ProductRevealScene SHALL animate the logo `scale` from `0.6` to `1.0` using `spring()` with config `{ damping: 12, stiffness: 120, mass: 0.8 }`.
5. WHILE the ProductRevealScene local frame is greater than `30`, THE ProductRevealScene SHALL hold the logo `scale` at `1.0`.

### Requirement 6: AI Prioritization Scene Content

**User Story:** As a viewer, I want to see the AI auto-prioritization feature in action, so that I understand the Product's primary differentiator.

#### Acceptance Criteria

1. THE AiPrioritizationScene SHALL render at least eight to-do rows from the Sample_Task_Dataset, each displaying a title, due date, and a numeric AI priority score from `1` to `10`.
2. WHEN the AiPrioritizationScene local frame is between `90` and `240`, THE AiPrioritizationScene SHALL animate the to-do rows reordering from their original Sample_Task_Dataset order to descending order by AI priority score using `interpolate` on each row's vertical position.
3. WHILE the AiPrioritizationScene local frame is greater than or equal to `90`, THE AiPrioritizationScene SHALL render a visible "AI" badge adjacent to each priority score.
4. WHEN the AiPrioritizationScene local frame equals `300`, THE AiPrioritizationScene SHALL display a callout label reading "Auto-prioritized in 0.3s" anchored to the top-right of the to-do list with a horizontal margin of `80` pixels.

### Requirement 7: Smart Scheduling Scene Content

**User Story:** As a viewer, I want to see how the Product schedules my tasks across my calendar, so that I understand the smart scheduling capability.

#### Acceptance Criteria

1. THE SmartSchedulingScene SHALL render a weekly calendar grid with `7` columns representing days and at least `12` rows representing hours.
2. WHEN the SmartSchedulingScene local frame is between `60` and `240`, THE SmartSchedulingScene SHALL animate at least six task blocks from the Sample_Task_Dataset sliding into calendar slots, staggered by `12` frames per task block.
3. THE SmartSchedulingScene SHALL render each task block colored according to its AI priority score using a Brand_Tokens priority-to-color mapping defined for scores `1` through `10`.
4. IF a task block's AI priority score is outside the range `1` to `10`, THEN THE SmartSchedulingScene SHALL render the task block using the Brand_Tokens `colors.priorityScale` default fallback color exported as `colors.priorityDefault`.
5. WHILE the SmartSchedulingScene local frame is greater than or equal to `300`, THE SmartSchedulingScene SHALL render a label reading "Smart Scheduling" with the Brand_Tokens display font at the top of the composition.

### Requirement 8: Call To Action Scene Content

**User Story:** As a viewer, I want a clear next step at the end of the video, so that I know how to try the Product.

#### Acceptance Criteria

1. THE CallToActionScene SHALL render the text "Try it free" as a primary call-to-action button centered horizontally at `55%` of the composition height.
2. THE CallToActionScene SHALL render a URL string supplied via a `ctaUrl` input prop on the Promo_Composition below the call-to-action button with a vertical offset of `48` pixels.
3. WHEN the CallToActionScene local frame is between `0` and `30`, THE CallToActionScene SHALL animate the call-to-action button's `scale` from `0.8` to `1.0` using `spring()`.
4. WHILE the CallToActionScene local frame is greater than or equal to `60`, THE CallToActionScene SHALL animate a continuous pulsing glow on the call-to-action button by interpolating `boxShadow` blur radius between `16` and `32` pixels over a `45`-frame cycle.

### Requirement 9: Animation System Usage

**User Story:** As a developer maintaining the video, I want all animations to use Remotion's frame-driven primitives, so that the video renders deterministically and remains editable.

#### Acceptance Criteria

1. THE Animation_System SHALL drive every animated value from the current frame obtained via `useCurrentFrame()`.
2. THE Animation_System SHALL obtain `fps`, `width`, `height`, and `durationInFrames` via `useVideoConfig()` rather than hardcoded literals inside Scene components.
3. THE Animation_System SHALL use `spring()` for entrance and emphasis animations and `interpolate()` for linear or eased value transitions.
4. IF an animation requires a value outside its defined input range, THEN THE Animation_System SHALL specify `extrapolateLeft: 'clamp'` and `extrapolateRight: 'clamp'` on the corresponding `interpolate()` call.

### Requirement 10: Audio Integration

**User Story:** As a viewer, I want the video to have professional voiceover and music, so that it feels polished and holds my attention.

#### Acceptance Criteria

1. THE Promo_Composition SHALL mount a Voiceover_Track via `<Audio>` referencing a Static_Asset at `public/audio/voiceover.mp3`.
2. THE Promo_Composition SHALL mount a Music_Track via `<Audio>` referencing a Static_Asset at `public/audio/music.mp3` with `volume` set to `0.25`.
3. THE Voiceover_Track SHALL be mounted with `volume` set to `1.0`.
4. WHEN the Promo_Composition local frame is between `1740` and `1800`, THE Music_Track SHALL fade its `volume` from `0.25` to `0` using a `volume` callback that reads the current frame.
5. WHILE the Promo_Composition local frame is greater than `1800`, THE Music_Track SHALL hold its `volume` at `0`.
6. IF any required audio Static_Asset (Voiceover_Track or Music_Track) file is missing at render time, THEN THE Remotion_Project SHALL fail the render with an explicit error message naming the missing asset path.

### Requirement 11: Static Assets and Branding

**User Story:** As a brand owner, I want all branding elements centralized, so that I can update colors, fonts, and the logo in one place.

#### Acceptance Criteria

1. THE Brand_Tokens module SHALL export `colors`, `fonts`, `logoPath`, and `productName` constants as named exports from `src/brand/tokens.ts`.
2. THE Brand_Tokens `colors` export SHALL include named entries for `background`, `surface`, `textPrimary`, `textSecondary`, `accent`, and `priorityScale` (an array of 10 hex color strings indexed by priority score from 1 to 10).
3. THE Remotion_Project SHALL load all custom fonts via `@remotion/google-fonts` or `loadFont()` from `@remotion/fonts` and SHALL load fonts before the first frame is rendered.
4. THE Remotion_Project SHALL reference the Product logo via `staticFile('images/logo.svg')` in all Scenes that display the logo.
5. THE Remotion_Project SHALL store all Static_Asset files under the `public/` directory in subfolders `public/images`, `public/audio`, and `public/fonts`.

### Requirement 12: Sample Task Dataset

**User Story:** As a developer, I want the sample task data centralized and typed, so that I can adjust the demo content without modifying Scene components.

#### Acceptance Criteria

1. THE Sample_Task_Dataset SHALL be exported from `src/data/sampleTasks.ts` as a named const `sampleTasks` typed as `readonly Task[]`.
2. THE `Task` type SHALL define fields `id: string`, `title: string`, `dueDate: string` (ISO 8601 date), `aiPriority: AiPriority`, and `estimatedMinutes: number`.
3. THE `AiPriority` type SHALL be a TypeScript branded type defined as `number & { readonly __brand: 'AiPriority' }` constructable only via a `toAiPriority(value: number): AiPriority` factory that constrains values to integers `1` through `10`.
4. THE Sample_Task_Dataset SHALL contain at least `12` task entries.
5. IF a Task entry is constructed with an `aiPriority` value outside the integer range `1` to `10`, THEN THE Remotion_Project SHALL fail TypeScript compilation due to the branded `AiPriority` type rejecting unbranded `number` values.

### Requirement 13: Render Configuration and Output

**User Story:** As a marketing lead, I want a single command to produce the deliverable MP4, so that I can regenerate the video after copy or branding changes without manual steps.

#### Acceptance Criteria

1. THE Renderer SHALL produce a Render_Output encoded with the H.264 codec when invoked with the default render command.
2. THE Renderer SHALL write the Render_Output for the horizontal Promo_Composition to `out/ai-task-manager-promo.mp4`.
3. THE Renderer SHALL write the Render_Output for the `AiTaskManagerPromoVertical` Composition to `out/ai-task-manager-promo-vertical.mp4`.
4. THE Remotion_Project SHALL define an npm script `render` in `package.json` that invokes `remotion render AiTaskManagerPromo out/ai-task-manager-promo.mp4 --codec=h264`.
5. THE Remotion_Project SHALL define an npm script `render:vertical` in `package.json` that invokes `remotion render AiTaskManagerPromoVertical out/ai-task-manager-promo-vertical.mp4 --codec=h264`.
6. THE Remotion_Project SHALL define an npm script `render:gif` in `package.json` that invokes `remotion render AiTaskManagerPromo out/ai-task-manager-promo.gif --codec=gif` to support social previews.
7. THE Renderer SHALL produce a Render_Output whose duration equals `60` seconds (within a tolerance of one frame at 30 fps) when rendering the Promo_Composition.

### Requirement 14: Project Structure and Developer Experience

**User Story:** As a developer, I want a discoverable project layout and a working Remotion Studio preview, so that I can iterate on Scenes quickly.

#### Acceptance Criteria

1. THE Remotion_Project SHALL define an npm script `dev` in `package.json` that invokes `remotion studio` to preview the Promo_Composition in the browser.
2. THE Remotion_Project SHALL register all Compositions inside `src/Root.tsx` and reference `src/Root.tsx` from `src/index.ts` via `registerRoot`.
3. THE Remotion_Project SHALL place each Scene component in its own file under `src/scenes/`, named to match the Scene id (e.g., `src/scenes/HookScene.tsx`).
4. THE Remotion_Project SHALL be authored in TypeScript with a `tsconfig.json` extending `@remotion/cli/tsconfig.json` and SHALL pass `tsc --noEmit` with zero errors.
5. THE Remotion_Project SHALL include a `README.md` documenting the `dev`, `render`, `render:vertical`, and `render:gif` npm scripts and the location of the Brand_Tokens, Sample_Task_Dataset, and Static_Asset directories.
