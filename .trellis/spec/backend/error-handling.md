# Error Handling

> How errors are handled in this project.

---

## Overview

Current Rust backend code is still bootstrap-heavy, so the main rule is to propagate setup failures clearly and avoid silent fallback behavior.

---

## Error Types

- For plugin setup and builder configuration, use `Result`-based propagation with `?`.
- For unrecoverable startup failures, fail fast during app boot instead of masking the problem.
- When custom Tauri commands are added later, define feature-specific error enums instead of returning ad-hoc strings everywhere.

---

## Error Handling Patterns

- Prefer `?` over nested `match` or manual early returns for startup setup.
- Keep startup code small so failure points stay obvious.
- If a desktop integration can fail at runtime, convert it into a typed error near the native boundary and pass a stable message shape back to the frontend.

---

## API Error Responses

There are no custom Rust commands yet, so there is no app-specific IPC error response contract today.

If commands are introduced later:

- return structured errors instead of free-form mixed strings
- map native errors into frontend-safe messages at the boundary
- document each command contract in the task PRD and specs before implementation

---

## Common Mistakes

- Using `unwrap()` in desktop startup code
- Swallowing plugin initialization errors and continuing with a partially configured shell
- Returning OS-specific raw error text directly to the UI without normalization
