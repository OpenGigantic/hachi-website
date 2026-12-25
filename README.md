# Hachi product website

Standalone React 19 + TypeScript + Vite website scaffold for Hachi by Open Gigantic.
This directory is self-contained and ready to move into its own GitHub repository.

## Commands

```bash
npm install          # install dependencies
npm run dev          # start local dev server
npm run typecheck    # strict TypeScript check
npm run lint         # Biome lint
npm run check:format # Biome format check
npm test             # Vitest unit tests
npm run build        # strict typecheck and production bundle
```

## Architecture

- Feature-folder layout under `src/features/` (`home`, `teams`, `og`, `security`, `memory`) with route-level lazy loading via `React.lazy`.
- Shared UI primitives in `src/components/ui/` and canonical brand marks in `src/components/brand/`.
- Optimal runtime WebGL and Canvas motion graphics under `src/lib/webgl/` and `src/lib/hooks/`: every animation pauses offscreen (`IntersectionObserver`) and when the tab is hidden (`visibilitychange`), caps `devicePixelRatio`, cleans up GPU contexts on unmount, and falls back cleanly under `prefers-reduced-motion`.
- CSS Modules consuming only tokens in `src/styles/tokens/tokens.css`.

## Moving into a standalone git repository

```bash
mv website ../hachi-website
cd ../hachi-website
git init
git add .
git commit -m "feat: initial Hachi product website scaffold"
```
