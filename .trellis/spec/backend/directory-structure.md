# Directory Structure

> How backend code is organized in this project.

---

## Overview

The backend lives under `src-tauri/` and is intentionally thin.

- `src-tauri/src/main.rs` is the desktop entry point
- `src-tauri/src/lib.rs` owns builder setup, plugin registration, and future command wiring
- `src-tauri/capabilities/` defines desktop permission sets
- `src-tauri/tauri.conf.json` stores window and build configuration
- `src-tauri/icons/` stores packaged app icons

---

## Directory Layout

```
src-tauri/
├── capabilities/
│   └── default.json
├── icons/
├── src/
│   ├── lib.rs
│   └── main.rs
├── Cargo.toml
└── tauri.conf.json
```

---

## Module Organization

- Keep `main.rs` minimal and delegate startup logic to `lib.rs`.
- Add new Rust modules under `src-tauri/src/` only when real native behavior appears, for example media metadata, persistence, or OS integrations.
- Register plugins in `lib.rs` in a readable top-down order.
- If custom commands are introduced later, group them by feature module and re-export them from `lib.rs`.

---

## Naming Conventions

- Rust module files use `snake_case`.
- Capability files should use simple names such as `default.json` or `desktop-read.json`.
- Tauri identifiers, product names, and window titles should reflect the shipped app name `Caelestis`.

---

## Examples

- `src-tauri/src/lib.rs`: central plugin and runtime setup
- `src-tauri/capabilities/default.json`: default desktop permission surface
- `src-tauri/tauri.conf.json`: single source of truth for build and window behavior

Avoid:

- putting business logic directly into `main.rs`
- hiding permissions across multiple unrelated capability files without explanation
- mixing frontend assets or web source files inside `src-tauri/`
