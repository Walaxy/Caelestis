# Quality Guidelines

> Code quality standards for frontend development.

---

## Overview

This repo optimizes for a polished MVP with calm, reliable media interactions.

Every change should protect playback correctness first and visual polish second.

---

## Forbidden Patterns

- Autoplaying imported audio on first render without explicit user action
- Swallowing media errors silently
- Using `any` to force browser API code through TypeScript
- Building a second hidden source of truth beside the audio element

---

## Required Patterns

- `npm run build` must pass
- `npm run lint` must pass
- Keep labels and empty states specific to audio playback, not generic placeholders
- Preserve visible focus states and readable contrast
- Reuse shared primitives before adding another custom button or slider variant

---

## Testing Requirements

MVP work must manually validate:

- file selection
- play and pause
- seeking
- previous and next navigation
- rewind and fast-forward
- volume changes
- responsive layout behavior
- empty and missing-metadata states

---

## Code Review Checklist

- Is playback state synchronized from a single clear source of truth?
- Are browser media events cleaned up correctly?
- Does the UI stay usable before any file is loaded?
- Are controls keyboard accessible?
- Was new duplication introduced instead of extending an existing helper or primitive?
