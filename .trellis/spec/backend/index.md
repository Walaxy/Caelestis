# Backend Development Guidelines

> Best practices for backend development in this project.

---

## Overview

This project uses a minimal Rust backend through Tauri.

Current backend scope:

- Tauri application bootstrap in `src-tauri/src/`
- plugin registration and desktop capabilities
- window configuration and desktop packaging metadata

There are no custom Tauri commands or persistent storage layers yet, so the backend remains intentionally small.

---

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Module organization and file layout | Filled |
| [Database Guidelines](./database-guidelines.md) | ORM patterns, queries, migrations | Filled |
| [Error Handling](./error-handling.md) | Error types, handling strategies | Filled |
| [Quality Guidelines](./quality-guidelines.md) | Code standards, forbidden patterns | Filled |
| [Logging Guidelines](./logging-guidelines.md) | Structured logging, log levels | Filled |

---

## Pre-Development Checklist

Before changing `src-tauri/`, read:

- `directory-structure.md`
- `error-handling.md`
- `logging-guidelines.md`
- `quality-guidelines.md`

Read `database-guidelines.md` only when storage or persistence is added.

Read `.trellis/spec/guides/cross-layer-thinking-guide.md` when changing the contract between:

- Tauri plugins and frontend calls
- local file paths and webview asset URLs
- future Rust commands and React state

---

**Language**: All documentation should be written in **English**.
