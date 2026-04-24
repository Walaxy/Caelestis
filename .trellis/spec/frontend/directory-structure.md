# Directory Structure

> How frontend code is organized in this project.

---

## Overview

The project uses a feature-oriented structure.

- Keep app wiring in `src/app/`
- Keep reusable UI primitives in `src/components/`
- Keep domain-specific player and library code in `src/features/`
- Keep shared helpers, constants, and generic types in `src/shared/`
- Keep global theme and reset styles in `src/styles/`

---

## Directory Layout

```text
src/
├── app/
│   ├── App.tsx
│   └── main.tsx
├── components/
│   ├── IconButton/
│   └── RangeSlider/
├── features/
│   ├── library/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types.ts
│   └── player/
│       ├── components/
│       ├── hooks/
│       ├── state/
│       ├── utils/
│       └── types.ts
├── shared/
│   ├── constants/
│   ├── types/
│   └── utils/
└── styles/
    ├── index.css
    └── tokens.css
```

---

## Module Organization

- A feature owns its own types, hooks, state helpers, and feature-specific UI.
- Shared code must be promoted only when at least two areas use the same abstraction.
- Browser API integration belongs in feature hooks, not in presentational components.
- `App.tsx` composes screens and shared layout only; it should not contain low-level media control logic.

---

## Naming Conventions

- React component files use `PascalCase`, for example `PlayerScreen.tsx`.
- Hooks use `camelCase` with a `use` prefix, for example `useAudioPlayer.ts`.
- Utility files use `camelCase`, for example `formatDuration.ts`.
- CSS files that belong to one component use the component name, for example `PlayerScreen.css`.
- Types that describe the audio domain belong in `types.ts` next to the owning feature.

---

## Examples

- `src/features/player/`: playback domain logic, queue actions, timeline math, media element integration
- `src/features/library/`: local file import flow and track list presentation
- `src/components/RangeSlider/`: shared UI primitive used by both progress and volume controls

Avoid:

- dumping all components directly into `src/`
- mixing generic UI primitives with ASMR-player-specific components
- placing browser event wiring inside multiple unrelated components
