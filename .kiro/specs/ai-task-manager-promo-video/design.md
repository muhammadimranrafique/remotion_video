# Design Document

## Overview

This design defines the Remotion 4.x project that produces the AI Task Manager promotional video. The project is a TypeScript React codebase that registers two `<Composition>` entries (horizontal 1920×1080 and vertical 1080×1920, both 30 fps, 60 s) sharing the same six-scene narrative: `HookScene` → `ProblemScene` → `ProductRevealScene` → `AiPrioritizationScene` → `SmartSchedulingScene` → `CallToActionScene`.

Animations are entirely frame-driven through `useCurrentFrame()`, `useVideoConfig()`, `spring()`, and `interpolate()` so the renderer is deterministic. Branding (colors, fonts, logo, product name, priority palette) is centralized in a `Brand_Tokens` module so copy and identity changes do not require touching scene code. Sample task data lives behind a typed `Task[]` dataset whose `aiPriority` field is a branded type that can only be produced by a validating factory.

The deliverable is rendered through the Remotion CLI via three npm scripts (`render`, `render:vertical`, `render:gif`) producing H.264 MP4 outputs and a GIF preview. The same composition registry powers `remotion studio` for fast local iteration.

### Design Goals

- **Determinism**: every animated value is a pure function of `frame`, `fps`, and props. No `Date.now()`, `Math.random()` (without seeds), or wall-clock dependencies inside scenes.
- **Single source of truth for branding**: `src/brand/tokens.ts` is the only module that holds colors, fonts, logo path, and product name.
- **Type-safe demo data**: `AiPriority` is a branded `number` so out-of-range priorities cannot silently flow through scenes.
- **Composition reuse across aspect ratios**: horizontal and vertical compositions share the same scene components, only the registered `width`/`height` differ.
- **Reproducible renders**: the same inputs produce byte-identical encodes (subject to encoder determinism flags) so the marketing team can re-render after copy changes.

### Key Design Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Frame rate | 30 fps | Matches requirement; lowest fps that looks smooth for screen-recording-style UI mockups, halves render time vs 60 fps. |
| Total length | 1800 frames (60 s) | Required; comfortable length for landing-page hero and mid-roll social. |
| Animation primitives | `spring` for entrance/emphasis, `interpolate` for linear/eased transitions | Required by AC 9.3; matches Remotion's idiomatic patterns. |
| Cross-scene transitions | Overlap two adjacent `<Sequence>` blocks by 15 frames | Allows fade/cross-blend between scenes without a separate transition component. |
| Branded `AiPriority` | TypeScript intersection brand `number & { __brand: 'AiPriority' }` plus factory | Forces validation at the construction site; rejects unbranded numbers at compile time. |
| Priority palette | `colors.priorityScale: readonly [string, ..., string]` of length 10 plus `colors.priorityDefault` | 1:1 indexable mapping makes `priorityToColor(score)` a one-liner; fallback color satisfies AC 7.4. |
| Audio mixing | Two `<Audio>` elements with constant volumes, music has a `volume` callback for fade-out | Built-in Remotion behavior; no custom audio engine needed. |
| Vertical composition | Same scene components, different `width`/`height` | Avoids forking the timeline; layout uses percentages and `useVideoConfig()` for responsive positioning. |

## Architecture

### High-Level Architecture

```mermaid
graph TD
    A[src/index.ts<br/>registerRoot] --> B[src/Root.tsx]
    B --> C1[Composition<br/>AiTaskManagerPromo<br/>1920x1080]
    B --> C2[Composition<br/>AiTaskManagerPromoVertical<br/>1080x1920]
    C1 --> D[PromoVideo component]
    C2 --> D
    D --> E[Scene Timeline]
    D --> F[Audio Track]
    E --> S1[HookScene]
    E --> S2[ProblemScene]
    E --> S3[ProductRevealScene]
    E --> S4[AiPrioritizationScene]
    E --> S5[SmartSchedulingScene]
    E --> S6[CallToActionScene]
    F --> A1[Voiceover Audio]
    F --> A2[Music Audio with fade]
    S1 & S2 & S3 & S4 & S5 & S6 --> BT[Brand Tokens<br/>src/brand/tokens.ts]
    S2 & S4 & S5 --> DS[Sample Task Dataset<br/>src/data/sampleTasks.ts]
    BT --> SF[staticFile assets<br/>public/images, public/audio, public/fonts]
    F --> SF
```

### Render Pipeline

```mermaid
graph LR
    Studio[remotion studio<br/>npm run dev] --> Bundle
    CLI[remotion render<br/>npm run render] --> Bundle
    Bundle[Bundler reads<br/>src/index.ts] --> Comp[Composition lookup<br/>by id]
    Comp --> Frames[Per-frame React render<br/>useCurrentFrame loops 0..1799]
    Frames --> Encoder[H.264 / GIF encoder]
    Encoder --> Output[out/*.mp4 or out/*.gif]
```

### Module Layout and Responsibilities

| Module | Responsibility |
| --- | --- |
| `src/index.ts` | Single line: `registerRoot(Root)`. The bundler entry point. |
| `src/Root.tsx` | Registers both compositions with id, dimensions, fps, duration, and default props. |
| `src/PromoVideo.tsx` | Top-level component consumed by both compositions. Mounts the scene timeline and the two `<Audio>` tracks. |
| `src/scenes/*.tsx` | One file per scene, each a pure frame-driven component. |
| `src/brand/tokens.ts` | Exported `colors`, `fonts`, `logoPath`, `productName` constants and helpers. |
| `src/brand/loadFonts.ts` | Loads custom fonts via `@remotion/google-fonts` once at module import. |
| `src/data/sampleTasks.ts` | Exports `sampleTasks: readonly Task[]`, the `Task` type, and the `AiPriority` brand + `toAiPriority` factory. |
| `src/animation/audio.ts` | Pure helper `musicVolume(frame, totalFrames)` that returns the fade-out value. |
| `src/animation/timeline.ts` | Pure helper that computes scene `from` offsets from a list of `{ id, durationInFrames }`. |
| `src/animation/priorityColor.ts` | Pure helper `priorityToColor(score, tokens)` returning the palette entry or fallback. |
| `public/images/logo.svg` | Product logo. |
| `public/audio/voiceover.mp3` | Narration. |
| `public/audio/music.mp3` | Background music bed. |
| `public/fonts/*` | Optional self-hosted font binaries when not using Google Fonts. |

### Project Layout

```
remotion_video/
├── package.json
├── tsconfig.json
├── README.md
├── public/
│   ├── images/
│   │   └── logo.svg
│   ├── audio/
│   │   ├── voiceover.mp3
│   │   └── music.mp3
│   └── fonts/
├── src/
│   ├── index.ts
│   ├── Root.tsx
│   ├── PromoVideo.tsx
│   ├── brand/
│   │   ├── tokens.ts
│   │   └── loadFonts.ts
│   ├── data/
│   │   └── sampleTasks.ts
│   ├── animation/
│   │   ├── audio.ts
│   │   ├── timeline.ts
│   │   └── priorityColor.ts
│   └── scenes/
│       ├── HookScene.tsx
│       ├── ProblemScene.tsx
│       ├── ProductRevealScene.tsx
│       ├── AiPrioritizationScene.tsx
│       ├── SmartSchedulingScene.tsx
│       └── CallToActionScene.tsx
└── out/
    ├── ai-task-manager-promo.mp4
    ├── ai-task-manager-promo-vertical.mp4
    └── ai-task-manager-promo.gif
```

## Components and Interfaces

### Composition Registration (`src/Root.tsx`)

Registers both compositions with shared default props. The same `PromoVideo` component is the renderer for both.

```ts
// Shape (conceptual, not full code)
export type PromoProps = {
  productName: string;
  tagline: string;
  ctaUrl: string;
};

const DEFAULT_PROPS: PromoProps = {
  productName: 'TaskPilot',
  tagline: 'AI that runs your day, so you don\'t have to.',
  ctaUrl: 'https://taskpilot.app',
};

const FPS = 30;
const DURATION_FRAMES = 1800; // 60s @ 30fps

<Composition
  id="AiTaskManagerPromo"
  component={PromoVideo}
  width={1920}
  height={1080}
  fps={FPS}
  durationInFrames={DURATION_FRAMES}
  defaultProps={DEFAULT_PROPS}
/>
<Composition
  id="AiTaskManagerPromoVertical"
  component={PromoVideo}
  width={1080}
  height={1920}
  fps={FPS}
  durationInFrames={DURATION_FRAMES}
  defaultProps={DEFAULT_PROPS}
/>
```

This satisfies AC 1.1, 1.2, 1.3, and 1.5 (typed `defaultProps`).

### Scene Timeline (`src/PromoVideo.tsx`)

The timeline is computed from a single source-of-truth array, ensuring AC 2.1–2.5 hold by construction.

```ts
type SceneEntry = {
  id: 'HookScene' | 'ProblemScene' | 'ProductRevealScene'
    | 'AiPrioritizationScene' | 'SmartSchedulingScene' | 'CallToActionScene';
  Component: React.FC;
  durationInFrames: number;
};

const SCENE_OVERLAP = 15; // AC 2.5

const SCENES: readonly SceneEntry[] = [
  { id: 'HookScene',             Component: HookScene,             durationInFrames: 150 },
  { id: 'ProblemScene',          Component: ProblemScene,          durationInFrames: 240 },
  { id: 'ProductRevealScene',    Component: ProductRevealScene,    durationInFrames: 240 },
  { id: 'AiPrioritizationScene', Component: AiPrioritizationScene, durationInFrames: 450 },
  { id: 'SmartSchedulingScene',  Component: SmartSchedulingScene,  durationInFrames: 420 },
  { id: 'CallToActionScene',     Component: CallToActionScene,     durationInFrames: 300 },
];
// 150 + 240 + 240 + 450 + 420 + 300 = 1800 (matches AC 2.4)
```

The timeline helper returns `{ from, durationInFrames }` per scene. With overlap applied, each adjacent pair shares 15 frames where both are mounted, enabling cross-fade transitions.

```ts
// src/animation/timeline.ts
export type TimelineSlot = {
  from: number;
  durationInFrames: number;
};

export function computeTimeline(
  scenes: readonly { durationInFrames: number }[],
  overlap: number,
): TimelineSlot[] {
  const slots: TimelineSlot[] = [];
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const isLast = i === scenes.length - 1;
    const extended = isLast ? scenes[i].durationInFrames
                            : scenes[i].durationInFrames + overlap;
    slots.push({ from: cursor, durationInFrames: extended });
    cursor += scenes[i].durationInFrames;
  }
  return slots;
}
```

`PromoVideo` then renders:

```tsx
<AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
  {SCENES.map((s, i) => (
    <Sequence key={s.id} from={slots[i].from} durationInFrames={slots[i].durationInFrames}>
      <s.Component />
    </Sequence>
  ))}
  <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />
  <Audio
    src={staticFile('audio/music.mp3')}
    volume={(f) => musicVolume(f, durationInFrames)}
  />
</AbsoluteFill>
```

This satisfies AC 2.1, 2.2, 2.3, 2.5 and AC 10.1, 10.2, 10.3.

### Scene Component Contract

Every scene follows the same pattern:

```tsx
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();      // local frame inside the Sequence (AC 9.1)
  const { fps, width, height } = useVideoConfig(); // AC 9.2
  // ...spring + interpolate calls that read `frame` and `fps`...
  return <AbsoluteFill style={...}>...</AbsoluteFill>;
};
```

Scenes never read the parent composition frame directly; Remotion's `<Sequence>` rewrites `useCurrentFrame()` to a 0-based frame relative to the sequence start, which keeps animation triggers like "frame between 0 and 45" simple.

### Per-Scene Design Specifications

#### HookScene (150 frames)

- **Layout**: `AbsoluteFill` with `backgroundColor: tokens.colors.background`. Logo positioned absolutely at `top: 48`, `left: 64` (AC 3.4); responsive to vertical composition by using composition `width`/`height` from `useVideoConfig()`.
- **Hook text**: `"Your to-do list runs you. Not the other way around."` rendered at center, `fontFamily: tokens.fonts.display` (AC 3.1), max-width `~70%` of composition width.
- **Animation**:
  - `progress = spring({ frame, fps, config: { damping: 18, stiffness: 90 } })` (AC 3.2). The `spring()` API itself clamps to a `[0, 1]` range as it settles, so frames > 45 hold at the final value (AC 3.3).
  - `opacity = progress`
  - `translateY = interpolate(progress, [0, 1], [40, 0])`

#### ProblemScene (240 frames)

- **Layout**: Vertical stack of 8 to-do row cards centered horizontally, drawn from `sampleTasks.slice(0, 8)`.
- **Row entrance** (AC 4.2): For row index `i`,
  ```ts
  const rowStart = 30 + i * 4;
  const tx = interpolate(
    frame,
    [rowStart, rowStart + 90],
    [-1920, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  ```
  Note: requirement specifies the input range `[30, 120]`; with stagger of 4 frames per row the per-row window stays in that envelope for the first row and shifts for later rows. `extrapolateRight: 'clamp'` prevents overshoot.
- **Overlay** (AC 4.3): At `frame >= 150`, render `"Which one matters most?"` centered horizontally, anchored at `top: 60% * height`. Wrapped in a fade-in from 150 to 165 to avoid a hard pop.

#### ProductRevealScene (240 frames)

- **Logo**: Centered via flex layout in an `AbsoluteFill`. Source: `staticFile('images/logo.svg')` (AC 11.4).
- **Animation** (AC 5.4, 5.5):
  ```ts
  const scale = spring({
    frame,
    fps,
    from: 0.6,
    to: 1.0,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
    durationInFrames: 30,
  });
  ```
- **Product name** (AC 5.2): rendered as text at `translateY: 120` from logo center, `fontFamily: tokens.fonts.display`. Reads `productName` prop drilled in from `PromoVideo` via React context or direct props.
- **Tagline** (AC 5.3): rendered at `translateY: 64` from product name baseline, `fontFamily: tokens.fonts.body`.

Props are passed from `Root.tsx` defaults through the composition into `PromoVideo` and made available to scenes via a thin `PromoPropsContext` so each scene receives only the props it needs.

#### AiPrioritizationScene (450 frames)

- **Layout**: 8+ to-do rows from `sampleTasks`. Each row renders title, due date, AI score (1–10), and an "AI" badge.
- **Reorder animation** (AC 6.2):
  ```ts
  // Before frame 90: original order. Between 90 and 240: interpolate. After 240: sorted.
  const sortedIndices = [...sampleTasks.keys()].sort(
    (a, b) => sampleTasks[b].aiPriority - sampleTasks[a].aiPriority
  );
  const originalY  = i * ROW_HEIGHT;
  const sortedY    = sortedIndices.indexOf(i) * ROW_HEIGHT;
  const y = interpolate(
    frame, [90, 240], [originalY, sortedY],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  ```
- **AI badge** (AC 6.3): rendered for `frame >= 90`, positioned next to the score using a small pill component styled with `tokens.colors.accent`.
- **Callout** (AC 6.4): At `frame === 300` the label `"Auto-prioritized in 0.3s"` becomes visible. Implemented as a fade-in starting exactly at frame 300, anchored at `top: 0`, `right: 80`. The "equals" wording is interpreted as "from this frame onwards" so the callout remains visible through scene end.

#### SmartSchedulingScene (420 frames)

- **Calendar grid** (AC 7.1): 7 columns × 12 rows rendered via CSS grid with `tokens.colors.surface` backgrounds and `tokens.colors.textSecondary` borders.
- **Task block animation** (AC 7.2): For block index `i`,
  ```ts
  const blockStart = 60 + i * 12;
  const blockEnd   = blockStart + 30;
  const slideX = interpolate(
    frame, [blockStart, blockEnd], [width, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  ```
- **Color mapping** (AC 7.3, 7.4): Each block fills with `priorityToColor(task.aiPriority, tokens)`. Out-of-range scores (defensively, since the brand prevents this at compile time, but runtime data can still be wrong if loaded from JSON) fall back to `colors.priorityDefault`.
- **Label** (AC 7.5): At `frame >= 300`, `"Smart Scheduling"` label renders at top of composition with `tokens.fonts.display`.

#### CallToActionScene (300 frames)

- **Button** (AC 8.1, 8.3): `"Try it free"` rendered as a styled button centered horizontally at `top: 55% * height`. Entrance:
  ```ts
  const scale = spring({
    frame, fps, from: 0.8, to: 1.0,
    config: { damping: 14, stiffness: 110 },
    durationInFrames: 30,
  });
  ```
- **Pulse glow** (AC 8.4): For `frame >= 60`,
  ```ts
  const cycle = ((frame - 60) % 45) / 45;            // 0..1
  const blur  = 16 + (Math.sin(cycle * 2 * Math.PI) * 0.5 + 0.5) * 16; // 16..32
  ```
  Implemented as `boxShadow: `0 0 ${blur}px ${tokens.colors.accent}``. Implemented with `interpolate` over a cycle for clarity.
- **CTA URL** (AC 8.2): `ctaUrl` prop rendered as text at `translateY: 48` below the button.

### Animation Helpers

```ts
// src/animation/audio.ts
export function musicVolume(frame: number, totalFrames: number): number {
  const fadeStart = totalFrames - 60;       // 1740
  const fadeEnd   = totalFrames;            // 1800
  if (frame <= fadeStart) return 0.25;      // AC 10.2
  if (frame >= fadeEnd) return 0;           // AC 10.5
  return 0.25 * (1 - (frame - fadeStart) / (fadeEnd - fadeStart)); // AC 10.4
}

// src/animation/priorityColor.ts
import type { BrandTokens } from '../brand/tokens';
export function priorityToColor(score: number, tokens: BrandTokens): string {
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return tokens.colors.priorityDefault; // AC 7.4
  }
  return tokens.colors.priorityScale[score - 1];
}
```

### Brand Tokens (`src/brand/tokens.ts`)

Single source of truth, exported as named exports per AC 11.1:

```ts
export const colors = {
  background: '#0B1020',
  surface:    '#161B2C',
  textPrimary:   '#F4F6FB',
  textSecondary: '#A4ACC4',
  accent:        '#7C5CFF',
  priorityScale: [
    '#3FB6FF', '#5AA3FF', '#7C92FF', '#9B7FFF', '#B66CFF',
    '#D45CEE', '#EE5CC9', '#FF6BA0', '#FF7B6B', '#FF6B4F',
  ] as const,
  priorityDefault: '#5C6B8A',
} as const;

export const fonts = {
  display: 'Inter Display, system-ui, sans-serif',
  body:    'Inter, system-ui, sans-serif',
  mono:    'JetBrains Mono, ui-monospace, monospace',
} as const;

export const logoPath = 'images/logo.svg';      // used with staticFile()
export const productName = 'TaskPilot';

export type BrandTokens = {
  colors: typeof colors;
  fonts: typeof fonts;
  logoPath: typeof logoPath;
  productName: typeof productName;
};

export const tokens: BrandTokens = { colors, fonts, logoPath, productName };
```

`priorityScale` is a tuple of length 10 indexed by `score - 1`, satisfying AC 11.2. Fonts are loaded once via `loadFonts.ts`:

```ts
// src/brand/loadFonts.ts
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadInterDisplay } from '@remotion/google-fonts/Inter';
loadInter();
loadInterDisplay({ subsets: ['latin'] });
```

The file is imported eagerly from `Root.tsx` so fonts are registered before the first frame renders (AC 11.3).

### Audio Orchestration

```mermaid
sequenceDiagram
    participant PromoVideo
    participant Voiceover as <Audio> voiceover.mp3
    participant Music as <Audio> music.mp3
    participant Frame as Current Frame
    PromoVideo->>Voiceover: mount with volume=1.0
    PromoVideo->>Music: mount with volume=(f) => musicVolume(f, 1800)
    Frame->>Music: f=0..1740   -> volume 0.25
    Frame->>Music: f=1740..1800 -> linear fade 0.25 -> 0
    Frame->>Music: f>=1800     -> volume 0
```

## Data Models

### Sample Task Dataset (`src/data/sampleTasks.ts`)

```ts
// Branded type — AC 12.3, 12.5
export type AiPriority = number & { readonly __brand: 'AiPriority' };

export function toAiPriority(value: number): AiPriority {
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new RangeError(
      `AiPriority must be an integer in [1, 10], received ${value}`
    );
  }
  return value as AiPriority;
}

// Task model — AC 12.2
export type Task = {
  readonly id: string;
  readonly title: string;
  readonly dueDate: string;        // ISO 8601 (e.g. '2025-04-12')
  readonly aiPriority: AiPriority;
  readonly estimatedMinutes: number;
};

// Dataset — AC 12.1, 12.4 (>= 12 entries)
export const sampleTasks: readonly Task[] = [
  { id: 't01', title: 'Finalize Q2 OKRs',                dueDate: '2025-04-12', aiPriority: toAiPriority(10), estimatedMinutes: 45 },
  { id: 't02', title: 'Prep board deck',                 dueDate: '2025-04-14', aiPriority: toAiPriority(9),  estimatedMinutes: 90 },
  { id: 't03', title: 'Reply to investor email',         dueDate: '2025-04-11', aiPriority: toAiPriority(9),  estimatedMinutes: 15 },
  { id: 't04', title: 'Sign vendor contract',            dueDate: '2025-04-13', aiPriority: toAiPriority(8),  estimatedMinutes: 20 },
  { id: 't05', title: 'Code review: payments PR',        dueDate: '2025-04-12', aiPriority: toAiPriority(7),  estimatedMinutes: 30 },
  { id: 't06', title: '1:1 with new hire',               dueDate: '2025-04-15', aiPriority: toAiPriority(6),  estimatedMinutes: 30 },
  { id: 't07', title: 'Update launch roadmap',           dueDate: '2025-04-16', aiPriority: toAiPriority(6),  estimatedMinutes: 60 },
  { id: 't08', title: 'Renew domain registration',       dueDate: '2025-04-18', aiPriority: toAiPriority(5),  estimatedMinutes: 10 },
  { id: 't09', title: 'Draft next week\'s newsletter',   dueDate: '2025-04-17', aiPriority: toAiPriority(4),  estimatedMinutes: 45 },
  { id: 't10', title: 'Schedule team offsite venue',     dueDate: '2025-04-22', aiPriority: toAiPriority(3),  estimatedMinutes: 30 },
  { id: 't11', title: 'Clean up Slack channels',         dueDate: '2025-04-25', aiPriority: toAiPriority(2),  estimatedMinutes: 20 },
  { id: 't12', title: 'Read industry report',            dueDate: '2025-04-30', aiPriority: toAiPriority(1),  estimatedMinutes: 60 },
];
```

The brand cannot be widened: `aiPriority: 11` would be a plain `number` and not assignable to `AiPriority`, failing `tsc --noEmit` (AC 12.5). Runtime range validation in `toAiPriority` prevents accidental construction via casts in typical usage.

### Composition Input Props

```ts
export type PromoProps = {
  productName: string;   // AC 1.5, 5.2
  tagline: string;       // AC 1.5, 5.3
  ctaUrl: string;        // AC 8.2
};
```

These are passed via `<Composition defaultProps={...}>` and reach scenes via a `PromoPropsContext` provider in `PromoVideo`.

### Render Output Schema

| Composition id | Output path | Codec | Dimensions | Duration |
| --- | --- | --- | --- | --- |
| `AiTaskManagerPromo` | `out/ai-task-manager-promo.mp4` | h264 | 1920×1080 | 60.000 s ± 1 frame |
| `AiTaskManagerPromoVertical` | `out/ai-task-manager-promo-vertical.mp4` | h264 | 1080×1920 | 60.000 s ± 1 frame |
| `AiTaskManagerPromo` | `out/ai-task-manager-promo.gif` | gif | 1920×1080 | 60.000 s ± 1 frame |



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The bulk of this feature is video rendering: scene layout, animation curves, and asset wiring. Those are appropriately covered by example-based tests and smoke checks (see Testing Strategy). However, this design extracts a small set of pure helpers that govern the deterministic skeleton of the video — timeline computation, audio fade, priority-to-color mapping, branded type construction, sort destination, and CTA pulse. Each helper has universal properties that should hold across all inputs, and each is cheap to run thousands of times. These are the right targets for property-based testing.

### Property 1: Timeline correctness for any duration list and overlap

*For any* non-empty array of positive integer scene durations and any non-negative integer overlap, `computeTimeline(durations, overlap)` produces an array of slots `s` such that:

- `s[0].from === 0`
- For all `i > 0`, `s[i].from === sum(durations[0..i-1])`
- For all `i < durations.length - 1`, `s[i].durationInFrames === durations[i] + overlap`
- `s[durations.length - 1].durationInFrames === durations[durations.length - 1]`

**Validates: Requirements 2.3, 2.5**

### Property 2: Music volume piecewise behavior

*For any* integer frame `f >= 0` and any total duration `T >= 60`, `musicVolume(f, T)` satisfies:

- `f <= T - 60` ⇒ result equals `0.25`
- `f >= T` ⇒ result equals `0`
- `T - 60 < f < T` ⇒ result is in `[0, 0.25]`
- For all `f1 < f2`, `musicVolume(f1, T) >= musicVolume(f2, T)` (monotonically non-increasing)

**Validates: Requirements 10.4, 10.5**

### Property 3: Priority-to-color total mapping

*For any* number `n`, `priorityToColor(n, tokens)` satisfies:

- If `n` is an integer and `1 <= n <= 10`, the result equals `tokens.colors.priorityScale[n - 1]`
- Otherwise (non-integer, out of range, NaN, Infinity, negative), the result equals `tokens.colors.priorityDefault`

**Validates: Requirements 7.3, 7.4**

### Property 4: AiPriority factory validation round-trip

*For any* number `n`:

- If `n` is an integer in `[1, 10]`, `toAiPriority(n)` returns a value `v` with `Number(v) === n` (round-trip preservation through the brand)
- Otherwise (out of range, non-integer, NaN, Infinity, negative), `toAiPriority(n)` throws a `RangeError`

**Validates: Requirements 12.3, 12.5**

### Property 5: Reorder destination matches descending-priority sort

*For any* non-empty array of `Task` values with distinct ids, the helper `sortedDestinationIndex(tasks, i)` returns the index of `tasks[i]` in the array obtained by sorting `tasks` in descending order of `aiPriority` (with stable tie-break by original index).

**Validates: Requirements 6.2**

### Property 6: CTA pulse stays bounded and is 45-frame periodic

*For any* integer frame `f >= 60`, `pulseBlur(f)` satisfies:

- `16 <= pulseBlur(f) <= 32`
- `pulseBlur(f) === pulseBlur(f + 45)` (45-frame period)

**Validates: Requirements 8.4**

## Error Handling

The video render is an offline pipeline; "errors" surface either at TypeScript compile time, at render time when assets are missing, or at runtime when invalid data slips past the type system. The strategy is to fail loudly and as early as possible.

### Compile-time errors

- **Branded `AiPriority`**: a plain `number` is not assignable to `AiPriority`. Any attempt to construct a `Task` with `aiPriority: 11` directly fails `tsc --noEmit` (AC 12.5).
- **Composition props**: `PromoProps` is the typed interface for `defaultProps`. Missing `productName`, `tagline`, or `ctaUrl` is a compile error.
- **Scene timeline**: the `SceneEntry['id']` union enforces that only the six known scene ids appear in the `SCENES` array.

### Render-time errors

- **Missing audio asset (AC 10.6)**: `staticFile('audio/voiceover.mp3')` resolves to a path under `public/`. If the file is absent, Remotion's render pipeline raises an error referencing the missing path. The project does not catch this; it propagates and fails `npm run render` with a non-zero exit code. The error message includes the asset path so the operator knows which file to provide.
- **Missing logo asset**: same mechanism for `images/logo.svg`.
- **Missing fonts**: `loadFont()` in `src/brand/loadFonts.ts` fails the bundle if the font cannot be fetched, producing a clear error before frame 0 is rendered.

### Runtime guards

- **`toAiPriority`**: throws `RangeError` with a message containing the offending value. This is the only path through which user data can construct an `AiPriority`, so the brand is sound at runtime as well as compile time.
- **`priorityToColor`**: defensively handles values outside `[1, 10]` (including `NaN`, `Infinity`, non-integers) by returning `colors.priorityDefault`. This protects the renderer when task data is loaded from external sources without the brand.
- **`computeTimeline`**: assumes positive integer durations. Negative durations would produce nonsensical timelines but are not a realistic input; the helper does not guard against them. Tests cover the positive-input contract.

### Operator-facing errors

- `npm run render` exits non-zero on any of: TypeScript errors, bundler errors, missing assets, encoder failures.
- `npm run dev` (Remotion Studio) surfaces the same errors in the browser console with full stack traces.
- `tsc --noEmit` is run as part of CI / pre-render validation to surface type errors before invoking the encoder.

## Testing Strategy

This feature is largely UI rendering and Remotion configuration, so most acceptance criteria are best validated with example-based tests and smoke/structure checks. A small set of pure helpers benefits from property-based testing as identified in the prework analysis.

### Test Layers

1. **Static / smoke checks** — fast, no rendering required.
   - `tsc --noEmit` exits clean (AC 14.4) — also validates the `AiPriority` brand (AC 12.5).
   - Read `package.json` and assert the four scripts (`dev`, `render`, `render:vertical`, `render:gif`) exist with the exact expected commands (AC 13.4–13.6, 14.1).
   - Filesystem checks for `public/images`, `public/audio`, `public/fonts`, and `src/scenes/<SceneName>.tsx` (AC 11.5, 14.3).
   - Import `src/Root.tsx` and assert both compositions are registered with the expected ids, dimensions, fps, and `durationInFrames` (AC 1.1–1.3, 1.5, 2.1, 2.2, 2.4).
   - Import `src/brand/tokens.ts` and assert all named exports exist; assert `priorityScale.length === 10` and each entry is a 6-digit hex string (AC 11.1, 11.2).

2. **Example-based unit tests** — render scenes at representative frames using `@testing-library/react` and assert visible content / styles. Use the Remotion test helpers where helpful.
   - HookScene: hook text content + display font (AC 3.1); logo top-left margins (AC 3.4); animation values at frames 0, 22, 45, 90 (AC 3.2, 3.3).
   - ProblemScene: 8 rows present (AC 4.1); row stagger at representative frames (AC 4.2); overlay appears at frame 150 (AC 4.3).
   - ProductRevealScene: logo centered (AC 5.1); product name and tagline placement (AC 5.2, 5.3); scale at frames 0, 15, 30, 60 (AC 5.4, 5.5).
   - AiPrioritizationScene: row content (AC 6.1); AI badges at frame 90 (AC 6.3); callout at frames 299 and 300 (AC 6.4).
   - SmartSchedulingScene: 7×12+ grid (AC 7.1); task block stagger (AC 7.2); label at frames 299 and 300 (AC 7.5).
   - CallToActionScene: button content and placement (AC 8.1); CTA URL placement (AC 8.2); scale at frames 0, 15, 30 (AC 8.3).
   - PromoVideo: voiceover and music `<Audio>` mounted with the configured volumes (AC 10.1–10.3).

3. **Property-based tests** — use `fast-check` (the de facto property-based testing library for TypeScript), minimum 100 iterations per property. Each property is implemented as a single property test and tagged with the design document property reference.

   Tag format: `Feature: ai-task-manager-promo-video, Property {N}: {property text}`

   | Property | Helper under test | Generators |
   | --- | --- | --- |
   | 1 | `computeTimeline` | `fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 1, maxLength: 20 })` × `fc.nat({ max: 100 })` |
   | 2 | `musicVolume` | `fc.integer({ min: 0, max: 5000 })` × `fc.integer({ min: 60, max: 5000 })` |
   | 3 | `priorityToColor` | `fc.oneof(fc.integer(), fc.float(), fc.constantFrom(NaN, Infinity, -Infinity))` |
   | 4 | `toAiPriority` | `fc.oneof(fc.integer(), fc.float(), fc.constantFrom(NaN, Infinity))` |
   | 5 | `sortedDestinationIndex` | `fc.array(fc.record({ id: fc.uuid(), title: fc.string(), dueDate: fc.string(), aiPriority: fc.integer({ min: 1, max: 10 }), estimatedMinutes: fc.integer({ min: 1, max: 240 }) }), { minLength: 1, maxLength: 50 })` |
   | 6 | `pulseBlur` | `fc.integer({ min: 60, max: 100000 })` |

4. **Integration tests** — run a real render via `remotion render` and inspect the output.
   - Render the horizontal composition to a temporary path; assert the file exists, `ffprobe` reports `h264` codec (AC 13.1) and duration `60s ± 1/30s` (AC 13.7).
   - Render with `public/audio/voiceover.mp3` deleted; assert `npm run render` exits non-zero and stderr contains the missing asset path (AC 10.6).

### What is NOT property-tested and why

- **Spring-driven scene animations (AC 3.2, 3.3, 5.4, 5.5, 8.3)**: these test Remotion's `spring()` library, not our code. Validation is via example-based renders at representative frames.
- **Specific layout values (margins, offsets, percentages)**: these are example-based by definition.
- **Composition registration (AC 1.x, 14.2)**: these are configuration smoke checks, not iterative.
- **Render output paths and codec (AC 13.1–13.6)**: these are configuration / integration checks.
- **README content (AC 14.5)**: documentation existence check.

### Test Tooling

- **Test runner**: Vitest (works well with Remotion's TS config and React Testing Library).
- **Property-based testing library**: `fast-check`, configured with `numRuns: 100` minimum per property.
- **Render assertions**: `ffprobe` (from `ffmpeg-static`) for duration and codec; `node:fs` for file existence.
- **Static checks**: `tsc --noEmit` and a small Vitest suite that reads `package.json` and the project tree.

### Continuous Validation

A pre-render check pipeline runs in this order, failing fast at the first error:

1. `tsc --noEmit`
2. Vitest unit + property suites
3. `npm run render` to a scratch path, then `ffprobe` validation
4. Optional: `npm run render:vertical` and `npm run render:gif` smoke renders

This order catches type errors and logic errors before spending encode time, and the property suite shrinks counterexamples for the deterministic helpers — the parts of the system most likely to silently regress when scene timing or branding is tweaked.
