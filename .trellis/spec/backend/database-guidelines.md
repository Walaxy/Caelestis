# Database Guidelines

> Database patterns and conventions for this project.

---

## Overview

There is no database in the current MVP.

Playback state, imported queue state, and metadata fallbacks are all in-memory on the frontend.

---

## Query Patterns

Not applicable until persistence is introduced.

---

## Migrations

There are no migrations yet.

---

## Naming Conventions

When persistence is added later, define naming conventions before shipping the first schema.

---

## Common Mistakes

- Adding persistence informally without a documented schema contract
- Storing frontend-derived presentation values instead of stable source data
