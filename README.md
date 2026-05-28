# AI Task Manager Promo Video

A professional promo video built with [Remotion 4.x](https://www.remotion.dev/) showcasing an AI-powered task management application. The video is composed of six animated scenes rendered as React components, producing MP4 and GIF outputs at broadcast quality.

## Prerequisites

- Node.js 18+
- npm

## Quick Start

```bash
npm install
npm run dev
```

This launches the Remotion Studio where you can preview scenes, adjust timing, and iterate on compositions in real time.

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Launch the Remotion Studio for live preview |
| `npm run render` | Render the full 1920x1080 promo to `out/ai-task-manager-promo.mp4` |
| `npm run render:vertical` | Render the 1080x1920 vertical version to `out/ai-task-manager-promo-vertical.mp4` |
| `npm run render:gif` | Render an animated GIF to `out/ai-task-manager-promo.gif` |
| `npm run typecheck` | Run TypeScript type checking without emitting files |
| `npm test` | Run all property-based and unit tests via Vitest |

## Project Structure

```
src/
  index.ts              Entry point (registerRoot)
  Root.tsx              Composition registration (landscape + vertical)
  PromoVideo.tsx        Main orchestrator - mounts scenes as Sequences
  PromoPropsContext.tsx  React context for composition-level props

  scenes/
    HookScene.tsx           Opening hook with animated text
    ProblemScene.tsx         Staggered task list illustrating the problem
    ProductRevealScene.tsx   Logo reveal with product name
    AiPrioritizationScene.tsx  AI sorting animation
    SmartSchedulingScene.tsx   Calendar grid with task blocks
    CallToActionScene.tsx      CTA button with pulsing effect

  brand/
    tokens.ts           Colors, fonts, and brand constants
    loadFonts.ts        Inter font loading via @remotion/google-fonts

  data/
    sampleTasks.ts      Sample task dataset with branded AiPriority type

  animation/
    timeline.ts         Compute scene timeline slots with overlap
    audio.ts            Music volume fade-out curve
    priorityColor.ts    Map AI priority scores to colors
    sortedDestination.ts  Compute reorder indices for sort animation
    pulse.ts            Periodic pulse blur for CTA glow

public/
  images/logo.svg       Product logo
  audio/voiceover.mp3   Voiceover audio track
  audio/music.mp3       Background music track
  fonts/                Custom font files (if any)

tests/
  animation/            Property-based tests for all animation helpers
  data/                 Unit tests for data utilities
```

## Customization

### Brand Tokens

Edit `src/brand/tokens.ts` to change:
- Color palette (background, surface, accent, priority scale)
- Font stacks (display, body, mono)
- Logo path and product name

### Sample Data

Edit `src/data/sampleTasks.ts` to customize the tasks shown in the video. Each task requires:
- `id` - unique identifier
- `title` - task description
- `dueDate` - ISO date string
- `aiPriority` - score from 1-10 (use `toAiPriority()` for type safety)
- `estimatedMinutes` - time estimate

### Composition Props

Override default props in `src/Root.tsx` or pass them via the Remotion Studio input panel:
- `tagline` - subtitle text for the product reveal
- `ctaUrl` - URL shown below the CTA button

## Rendering

### MP4 (Landscape 1920x1080)

```bash
npm run render
```

### MP4 (Vertical 1080x1920)

```bash
npm run render:vertical
```

### Animated GIF

```bash
npm run render:gif
```

All outputs are written to the `out/` directory.

## Testing

```bash
npm test
```

The test suite uses [Vitest](https://vitest.dev/) with [fast-check](https://github.com/dubzzz/fast-check) for property-based testing. Tests cover:

- **timeline** - Slot positioning, overlap extension, and final slot boundary
- **audio** - Volume piecewise behavior and monotonic fade-out
- **priorityColor** - Valid score mapping and invalid input fallback
- **sortedDestination** - Stable descending sort by AI priority
- **pulse** - Bounded output range and 45-frame periodicity
- **sampleTasks** - AiPriority factory validation (success and error paths)
