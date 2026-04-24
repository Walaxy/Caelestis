# State Management

> How state is managed in this project.

---

## Overview

This project starts without an external state library.

- Component-local UI state stays in the component when only one subtree needs it.
- Player session state lives in feature hooks or reducers because multiple controls read and mutate it.
- There is no server state in the initial version; imported files and playback state are the main domain state.

---

## State Categories

Use local state for:

- active bottom tab
- temporary hover and disclosure states
- one-off form or dialog fields

Use feature-level state for:

- current track
- queue or imported library list
- playback status
- current time and duration
- volume and mute state

---

## When to Use Global State

- Prefer `useReducer` or a single domain hook when several actions operate on the same player state.
- Promote state only when at least two distant UI regions need the same live source of truth.
- Keep derived values derived. Do not store both `durationSeconds` and a formatted duration string in state.

---

## Server State

There is no backend or remote API in the initial implementation.

- Imported `File` objects are normalized once at the boundary.
- The queue and player state remain client-side only.
- If persistence is added later, define the storage contract first and update the specs before implementation.

---

## Common Mistakes

- Mirroring `audio.currentTime` into multiple unrelated states
- Storing presentation-only copies of the same data
- Updating queue state from several components without a shared action surface
- Introducing a third-party store before the reducer and hook model stops being enough
