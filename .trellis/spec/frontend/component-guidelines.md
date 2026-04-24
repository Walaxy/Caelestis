# Component Guidelines

> How components are built in this project.

---

## Overview

Components should be split into two groups:

- presentational components that render UI from props
- screen or feature components that bind props from hooks and state

Keep rendering code easy to scan. When a component starts mixing layout, media events, and data normalization, move the logic into a hook or state helper.

---

## Component Structure

Use this order inside component files:

1. imports
2. type definitions for props
3. component function
4. tiny render helpers only if they are local and obvious

Prefer one exported component per file unless a tiny private subcomponent is tightly coupled to the parent.

---

## Props Conventions

- Always define a named `Props` type when the prop surface is non-trivial.
- Prefer explicit callbacks such as `onSeek`, `onTogglePlay`, and `onSelectTrack` over passing raw state setters.
- Pass already formatted strings only when formatting is truly a presentation concern; otherwise pass domain values and format inside the component.
- Optional props should remain rare and should have a clear rendering fallback.

---

## Styling Patterns

Use plain CSS with shared custom properties for the visual system.

- Global tokens live in `src/styles/tokens.css`
- Global layout and reset rules live in `src/styles/index.css`
- Feature or component styles live next to the component when the scope is local

Do not add inline style objects for normal styling. Reserve inline styles for one-off calculated values.

---

## Accessibility

- All media controls must use real `<button>` elements.
- Sliders must use labeled `<input type="range">` elements or equivalent accessible wrappers.
- File import affordances must remain keyboard-accessible.
- Cover art needs a meaningful `alt` description, even when it falls back to a generated placeholder.
- Playback state changes should remain visible without relying on sound alone.

---

## Common Mistakes

- Hiding all logic inside `App.tsx`
- Using anonymous click handlers everywhere when the intent deserves a named callback
- Styling controls to look custom while breaking keyboard focus visibility
- Passing `File` objects through too many layers instead of normalizing them once
