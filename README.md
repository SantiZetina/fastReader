# ORP Reader

Fast-reading app that displays one word at a time and highlights the Optimal
Recognition Point (ORP) in red. Paste text or upload an EPUB, choose a speed,
and read without eye saccades.

## Features
- One-word-at-a-time reader with ORP highlight
- Speed control with quick jump buttons
- EPUB upload with chapter selection
- Paste-in text for quick sessions

## Getting started
```bash
npm install
npm run dev
```

## Usage
1. Paste text or upload an `.epub`.
2. Pick your speed.
3. Click the reader area to start/pause.

## Notes
- EPUB parsing is done locally in the browser via `epubjs`.
- Some EPUBs may have limited or unusual table-of-contents data; the app
  falls back to spine sections when needed.
