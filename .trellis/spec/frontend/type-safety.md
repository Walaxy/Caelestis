# Type Safety

> Type safety patterns in this project.

---

## Overview

Use strict TypeScript and keep the audio domain explicit.

The browser file system and media APIs are loosely typed at runtime, so normalize external values into well-defined domain types before the rest of the UI uses them.

---

## Type Organization

- Feature-owned types live beside the feature in `types.ts`.
- Shared utility types live in `src/shared/types/`.
- Do not create a giant global `types.ts` for unrelated concepts.

---

## Validation

- Imported `File` objects must be converted into a normalized track type before they are stored.
- Metadata fields such as artist, description, or artwork are optional and must always have UI fallbacks.
- Use `unknown` at unsafe boundaries and narrow immediately.
- Runtime validation can start with manual guards; add a library only when the boundary surface becomes complex.

---

## Common Patterns

- Prefer `type` aliases for domain objects and props.
- Use discriminated unions when representing loading, empty, ready, or error states.
- Prefer narrow string unions for UI modes over free-form strings.
- Durations and progress values should use clear units in names, for example `durationSeconds`.

---

## Forbidden Patterns

- Using `any`
- Passing raw DOM events through several layers
- Casting metadata objects with `as` instead of checking what exists
- Letting nullable media element fields leak across the component tree
