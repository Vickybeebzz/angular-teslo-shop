## Purpose
This file helps AI coding agents jumpstart work in the TesloShop repository by documenting the minimal, discoverable knowledge needed to be productive (architecture, commands, patterns and file examples).

## Big picture
- Single Angular (v20) standalone application. Entry: `src/main.ts` uses `bootstrapApplication(App, appConfig)`.
- Root UI component: `src/app/app.ts` (decorator uses `templateUrl: './app.html'` and `styleUrl: './app.css`).
- Routing: defined in `src/app/app.routes.ts` and wired in `src/app/app.config.ts` via `provideRouter(routes)`. Currently `routes` is an empty array.
- Assets: served from the `public/` folder (see `angular.json` assets array).

## Important files to reference (examples)
- `src/main.ts` — application bootstrap and global error catch.
- `src/app/app.config.ts` — global providers (zoneless change detection, router, global error listeners).
- `src/app/app.ts` — top-level component; uses Angular Signals (`signal`) and is a standalone component.
- `src/styles.css` — global styles; Tailwind and DaisyUI imports are configured here and via `package.json` deps.
- `angular.json` / `package.json` — build targets and npm scripts.

## Build / dev / test commands (concrete)
- Start dev server (live reload): `npm start` (runs `ng serve`) — opens on http://localhost:4200 by default.
- Build production: `npm run build` (runs `ng build`) — output to `dist/`.
- Run unit tests: `npm test` (runs `ng test`) — Karma + Jasmine configuration is used.

Note: `angular.json` sets the default build configuration to `production` and the default `serve` configuration to `development`.

## Project-specific patterns & conventions
- Standalone components: The codebase uses modern standalone components/bootstrap (no NgModule). Look for direct `@Component({...})` classes and `bootstrapApplication` in `src/main.ts`.
- Zoneless change detection: `provideZonelessChangeDetection()` is enabled in `app.config.ts`; be cautious when reasoning about change detection and side effects.
- Signals: state uses Angular Signals (see `signal` import in `src/app/app.ts`). Use signal-friendly patterns when mutating state.
- Styling: TailwindCSS + DaisyUI are installed (`tailwindcss`, `daisyui`, `postcss` in `package.json`) and imported from `src/styles.css`. Styles are global via that single entry.
- Routing: central `routes` array in `src/app/app.routes.ts`. To add pages, edit that file and import the route components into `bootstrap` or into the component tree as standalone components.

## Integration points / external dependencies
- No backend or environment files are present in the repo root — this is a standalone frontend. If you need to stub APIs, edit a local proxy or add a mock service.
- Tailwind/DaisyUI pipeline: postcss/tailwind are used; editing Tailwind config (if present) impacts `src/styles.css` output.

## Quick editing recipes (copy-paste examples)
- Add a route: edit `src/app/app.routes.ts` and append a route object; ensure the component is a standalone component and is imported/provided where used.
- Create a new standalone component: prefer `ng generate component <name>` or create a class with `@Component({ standalone: true, imports: [...], template: '...' })` and import where needed.

## Tests & CI hints
- Unit tests run with Karma (`ng test`). Check `tsconfig.spec.json` for test compiler options.
- There is no CI config in the repository root; if adding CI, run `npm test` and `npm run build` as basic checks.

## Where AI agents should be conservative
- Do not assume NgModule or old Angular patterns — this repo uses the newer standalone/bootstrapApplication model.
- Avoid changing global change-detection providers or removing `provideZonelessChangeDetection()` without confirming behavioral tests.

## When in doubt, inspect these files first
- `src/main.ts`, `src/app/app.config.ts`, `src/app/app.ts`, `src/app/app.routes.ts`, `src/styles.css`, `angular.json`, `package.json`.

---
If anything here is unclear or you want me to include patterns from additional files (e.g., component examples, Tailwind config or tests), tell me which files to inspect and I'll expand the guidance.
