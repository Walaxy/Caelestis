# Quality Guidelines

> Code quality standards for backend development.

---

## Overview

Backend quality here means the Tauri shell remains thin, explicit, and safe.

The Rust side should only take on native responsibilities that are worth crossing the boundary for.

---

## Forbidden Patterns

- Adding custom native commands when frontend code or existing plugins already solve the need
- Using `unwrap()` or `expect()` for normal runtime error paths
- Expanding capability permissions broadly without documenting why
- Reading arbitrary local files from Rust when a narrower plugin flow would be safer

---

## Required Patterns

- Keep `src-tauri/src/lib.rs` readable and small
- Register plugins explicitly
- Review capability changes alongside frontend call sites
- Update specs and PRD when new native contracts are introduced

---

## Testing Requirements

- `npx tauri info` should report a healthy environment before claiming desktop builds are verified
- `npm run lint` and `npm run build` must continue to pass after desktop integration changes
- If the machine has Rust and MSVC installed, verify `npm run dev:desktop` before finishing desktop work

---

## Code Review Checklist

- Does the change really need Rust-side behavior?
- Are new permissions the minimum required?
- Does the frontend fallback still work when not running inside Tauri?
- Are native errors surfaced clearly enough for debugging?
