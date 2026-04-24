# Hook Guidelines

> How hooks are used in this project.

---

## Overview

Hooks are the boundary between React and browser media APIs.

Create a custom hook when logic involves:

- audio element events
- timers or animation frames
- reusable playback state transitions
- file import or metadata normalization that will be reused by multiple components

---

## Custom Hook Patterns

- Keep hook inputs explicit and small.
- Return a stable object describing state and actions.
- Register browser events inside effects and always clean them up.
- Separate pure helpers from hook bodies so timeline math and formatting can be reused without React.

---

## Data Fetching

The initial MVP has no remote data fetching.

- Local file import is the main data ingress path.
- Treat the audio element as an external system and synchronize from its events.
- Do not trigger autoplay on initial render.
- When object URLs are created for cover art or previews, revoke them during cleanup.

---

## Naming Conventions

- Hooks must start with `use`.
- Name hooks after the domain responsibility, for example `useAudioPlayer`, `useImportedTracks`, or `useTrackProgress`.
- Avoid vague names such as `useStuff` or `useCommon`.

---

## Common Mistakes

- Hooks that both normalize data and render JSX
- Hooks that expose raw mutable internals when a domain action would be clearer
- Leaving media event listeners attached after component unmount
- Polling media state when native events already provide the needed signal
