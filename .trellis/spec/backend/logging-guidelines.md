# Logging Guidelines

> How logging is done in this project.

---

## Overview

Desktop logging currently uses `tauri-plugin-log` in debug builds only.

The goal is to keep startup and native integration issues visible during development without turning production logs into noise.

---

## Log Levels

- `info`: startup milestones and non-sensitive desktop integration events
- `warn`: recoverable native edge cases
- `error`: failures that block a requested native operation

Do not spam logs for high-frequency UI events that belong in the frontend.

---

## Structured Logging

- Prefer short, stable messages that identify the native subsystem involved.
- If logging payloads later becomes necessary, log only minimal context needed to debug the issue.
- Keep one logging approach across the Rust side instead of mixing plugin logging and ad-hoc prints.

---

## What to Log

- Desktop shell startup issues
- Plugin registration failures
- Future native command failures that need debugging context

---

## What NOT to Log

- Full local file paths unless absolutely needed for debugging
- User content, secrets, or personal metadata from media files
- Repetitive playback progress events
