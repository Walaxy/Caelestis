# Initialize local ASMR audio player MVP

## Goal

Create the first working version of a local lightweight ASMR audio player, using the `UI示意图.png` mockup as the main UI reference and Trellis as the project workflow foundation, then wrap it with a Tauri desktop shell.

## Requirements

- Initialize the repository with Trellis and project-specific frontend guidelines.
- Scaffold a lightweight frontend stack for a local-first player experience.
- Build a single-screen player UI that matches the mockup direction:
  - large cover area
  - filename and optional description area
  - progress slider with current time and duration
  - previous, rewind, play or pause, forward, and next controls
  - volume control
  - bottom navigation or quick-action row
- Support importing and playing local audio files, with focus on ASMR-style `.mp3` content.
- Integrate Tauri so the project is structured as a desktop app and can use a native file picker.
- Show a generated fallback cover and metadata fallback when embedded artwork or tags are missing.
- Maintain a simple in-memory queue for imported files.

## Acceptance Criteria

- [ ] Trellis workflow files and frontend specs are present and tailored to this repo.
- [ ] The project installs and runs as a Vite + React + TypeScript app.
- [ ] Users can import one or more local audio files and start playback manually.
- [ ] The repo contains a working Tauri desktop shell configuration for this player.
- [ ] The player supports play or pause, seek, previous, next, rewind, fast-forward, and volume changes.
- [ ] The UI reflects the mockup structure and remains usable on desktop and narrow widths.
- [ ] The project passes lint and production build checks.

## Technical Notes

- Playback still uses `HTMLAudioElement`, but the app now runs inside a Tauri shell.
- In desktop mode, importing local audio should prefer the Tauri dialog plugin and asset protocol instead of only relying on browser file input.
- Local metadata handling should gracefully degrade when ID3 tags or cover art are missing.
- The codebase should follow the Trellis frontend specs created during bootstrap.
