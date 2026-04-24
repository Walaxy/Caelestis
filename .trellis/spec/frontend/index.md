# Frontend Development Guidelines

> Best practices for frontend development in this project.

---

## Overview

This repository is a greenfield frontend application for a local ASMR audio player.
The initial stack is:

- Vite
- React
- TypeScript
- Plain CSS with shared design tokens

The UI should feel calm, tactile, and media-first instead of looking like a generic admin panel.

---

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Module organization and file layout | Filled |
| [Component Guidelines](./component-guidelines.md) | Component patterns, props, composition | Filled |
| [Hook Guidelines](./hook-guidelines.md) | Custom hooks, browser-side effects, playback logic | Filled |
| [State Management](./state-management.md) | Local state, shared player state, server state | Filled |
| [Quality Guidelines](./quality-guidelines.md) | Code standards, forbidden patterns, QA checks | Filled |
| [Type Safety](./type-safety.md) | Type patterns, normalization, validation boundaries | Filled |

---

## Pre-Development Checklist

Before changing frontend code, read:

- `directory-structure.md`
- `component-guidelines.md`
- `state-management.md`
- `type-safety.md`
- `quality-guidelines.md`

Read `hook-guidelines.md` whenever a change touches browser media APIs, timers, subscriptions, or reusable playback logic.

Read `.trellis/spec/guides/code-reuse-thinking-guide.md` before creating new helper functions or constants.

Read `.trellis/spec/guides/cross-layer-thinking-guide.md` when changing the flow between:

- file input
- metadata normalization
- audio element state
- UI rendering

---

**Language**: All documentation should be written in **English**.
