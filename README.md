# Front-end starter: React + Vite + Untitled UI

A minimal, production-style scaffold for building modern web apps with
[Untitled UI React](https://www.untitledui.com/react) components, [React](https://react.dev)
and [Vite](https://vite.dev). It ships with one demo page, an **employee expense-claim
dashboard**, to show the components working together in a real-world form.

![Expense dashboard demo](docs/dashboard.png)

## Contents

- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Build it yourself, step by step](#build-it-yourself-step-by-step)
- [Project structure](#project-structure)
- [The demo page](#the-demo-page)
- [Available scripts](#available-scripts)
- [Production build and deployment](#production-build-and-deployment)
- [Git workflow](#git-workflow)
- [Notes and gotchas](#notes-and-gotchas)

## Tech stack

| Tool | Purpose |
| --- | --- |
| [Node.js](https://nodejs.org) 22 LTS + npm | Runtime and package manager |
| [Vite 8](https://vite.dev) | Dev server and bundler |
| [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) | UI library and type safety |
| [Tailwind CSS v4](https://tailwindcss.com) | Utility-first styling (required by Untitled UI) |
| [Untitled UI React](https://www.untitledui.com/react) | Ready-made, accessible components built on [React Aria](https://react-spectrum.adobe.com/react-aria/) |
| [@untitledui/icons](https://www.untitledui.com/icons) | Icon set matching the design system |
| [Oxlint](https://oxc.rs/docs/guide/usage/linter) | Fast linter (Vite template default) |

## Quick start

```bash
git clone https://github.com/fckaye/front-end-test.git
cd front-end-test
npm install
npm run dev
```

Then open <http://localhost:5173>.

## Build it yourself, step by step

These are the exact steps used to create this repository. Follow them to set up
the same stack in a new project.

### 1. Install Node.js (and npm)

npm ships with Node.js. We recommend installing Node via a version manager so you
can switch versions per project.

**macOS / Linux**, using [nvm](https://github.com/nvm-sh/nvm):

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# restart your terminal, then:
nvm install 22
nvm use 22
```

**Windows**: use [nvm-windows](https://github.com/coreybutler/nvm-windows) or the
installer from [nodejs.org](https://nodejs.org).

Check it worked:

```bash
node -v   # v22.x
npm -v    # 10.x or newer
```

> This repo includes an `.nvmrc`, so inside the project folder `nvm use` picks the right version.

### 2. Create a React + TypeScript project with Vite

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
```

`create-vite` writes a `package.json` that already lists **React** and **ReactDOM**,
so `npm install` installs React for you. To add React to an existing project by hand:

```bash
npm install react react-dom
npm install -D @types/react @types/react-dom @vitejs/plugin-react
```

Run `npm run dev` to make sure the starter page loads.

### 3. Add Tailwind CSS v4

Untitled UI is styled with Tailwind CSS v4. The quickest setup in Vite is the
official plugin:

```bash
npm install tailwindcss
npm install -D @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### 4. Add the `@/` import alias

Untitled UI components import each other with `@/components/...`, so map `@` to `src`
in both Vite and TypeScript:

```ts
// vite.config.ts
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // ...
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
```

```jsonc
// tsconfig.app.json → compilerOptions
"paths": {
  "@/*": ["./src/*"]
}
```

### 5. Initialise Untitled UI

The [Untitled UI CLI](https://www.untitledui.com/react/docs/cli) adds the theme,
typography and global styles, plus the Tailwind plugins they need:

```bash
npx untitledui@latest init --vite
```

This creates `src/styles/{globals,theme,typography}.css`. Import the global
stylesheet once, in your entry file:

```tsx
// src/main.tsx
import '@/styles/globals.css'
```

You can now delete the template's `src/index.css` and `src/App.css`.

> **Starting from nothing?** `npx untitledui@latest init my-app --vite` creates a
> Vite project with all of steps 2 to 5 already done. The manual route above shows
> what each piece does.

### 6. Add the Inter font (optional, recommended)

The design system uses Inter. Self-host it with Fontsource:

```bash
npm install @fontsource-variable/inter
```

```tsx
// src/main.tsx
import '@fontsource-variable/inter'
```

```css
/* src/styles/globals.css */
:root {
  --font-inter: "Inter Variable";
}
```

### 7. Add components

Untitled UI follows the "copy the source into your repo" model: components land in
`src/components` and you own them. Add only what you need:

```bash
# Base components
npx untitledui@latest add button input select textarea checkbox badges avatar toggle radio-buttons progress-indicators

# Application components
npx untitledui@latest add table date-picker empty-state sidebar-simple file-upload-base
```

Missing npm dependencies (`react-aria-components`, `@untitledui/icons`,
`tailwind-merge`, …) are installed automatically. To find component names:

```bash
npx untitledui@latest search "file upload"
```

Then use them like any other React component:

```tsx
import { Button } from '@/components/base/buttons/button'

<Button color="primary" size="md">Save</Button>
```

### 8. Build your pages

See [`src/pages/expenses-dashboard.tsx`](src/pages/expenses-dashboard.tsx) and
[`src/features/expenses`](src/features/expenses) for a full example.

## Project structure

```
.
├── public/                    # Static files served as-is
├── src/
│   ├── components/            # Untitled UI components (added by the CLI, owned by us)
│   │   ├── application/       #   table, date picker, sidebar, file upload, empty state…
│   │   ├── base/              #   button, input, select, checkbox, badge, toggle…
│   │   ├── foundations/       #   featured icon, logo, payment icons
│   │   └── shared-assets/     #   background patterns, illustrations
│   ├── features/
│   │   └── expenses/          # Demo feature: types, mock data, form, table, stats
│   ├── hooks/                 # Shared hooks (from Untitled UI)
│   ├── pages/                 # Page-level components
│   ├── styles/                # Untitled UI theme, typography and globals (Tailwind entry)
│   ├── utils/                 # `cx` class-name helper, etc.
│   ├── App.tsx                # App shell: sidebar + current page
│   └── main.tsx               # Entry point: fonts, global CSS, React root
├── .gitattributes             # Line-ending and binary rules
├── .gitignore
├── .nvmrc                     # Node version for nvm
├── index.html                 # Vite HTML entry
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

Convention: **`components/`** holds generic UI building blocks, **`features/`** holds
domain logic and feature-specific components, and **`pages/`** puts features together
into screens.

## The demo page

An employee submits an expense for reimbursement, which is something most companies do every week.

- **Sidebar navigation** with active state, badge and account card
- **Summary cards** (awaiting approval, approved, reimbursed) that update live
- **Expense form** that uses:
  - `Input` (merchant, amount with currency icon)
  - `Select` with icons (category)
  - `DatePicker` (date, future dates disabled)
  - `RadioGroup` (personal vs. corporate card)
  - `Toggle` that reveals a conditional field (billable to client)
  - `TextArea` (business purpose)
  - `FileUpload` drop zone with a simulated upload progress bar (receipt)
  - `Checkbox` (policy confirmation)
  - `Button` with a loading state
- **Validation** that mirrors real policy rules: required fields, positive amount,
  no future dates, a receipt required above $75, and a client required when billable.
  Errors appear after the first submit attempt and then update live.
- **Claims table** with status badges, search and an `EmptyState` when nothing matches

Everything is client-side: the "API call" is a `setTimeout`, and data resets when you reload.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server with hot module replacement |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run verify:dist` | Serve `dist/` over HTTP and check every asset loads (run after `build`) |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run the TypeScript compiler only |
| `npm run lint` | Lint with Oxlint |

## Production build and deployment

`npm run build` writes a static site to `dist/`. Any static host can serve it, for example
Nginx, GitHub Pages, Netlify, Vercel, S3 or Cloudflare Pages.

**Don't open `dist/index.html` by double-clicking it.** Browsers block JavaScript modules
loaded from `file://` pages for security reasons, so the page stays blank and the console
shows CORS errors. A Vite build has to be served over HTTP. To look at it locally:

```bash
npm run build
npm run preview          # serves dist/ at http://localhost:4173
```

Any static server works too, for example `npx serve dist` or `python3 -m http.server -d dist`.

**Asset paths are relative** (`base: './'` in `vite.config.ts`), so the same `dist/` folder
works at a domain root (`https://example.com/`) or in a sub-folder
(`https://example.com/my-app/`). If you add a router with nested URLs, set `base` to the
absolute path the app is deployed under (see the comment in `vite.config.ts`).

**Checking the build:** `npm run verify:dist` serves `dist/` over HTTP, once at the root
and once under a nested sub-path. It then checks that every script, stylesheet, icon and
font the page references returns `200`, and exits non-zero if anything is missing, so you
can add it to CI:

```bash
npm run build && npm run verify:dist
```

## Git workflow

This repository follows **Gitflow**:

- `main`: production-ready code only; every merge is a release.
- `develop`: integration branch for the next release.
- `feature/<issue>-<short-name>`: branched from `develop`, merged back via pull request.
- `release/*` and `hotfix/*`: cut from `develop` and `main` respectively when needed.

Commits follow [Conventional Commits](https://www.conventionalcommits.org)
(`feat:`, `fix:`, `chore:`, `docs:`, …) and reference the issue they belong to.

## Notes and gotchas

- **Free vs. PRO.** Only free Untitled UI components are used. Some components, such as
  metric cards and notifications, need a PRO licence. The CLI reports this when you try
  to add one. The summary cards here are built from free primitives instead.
- **Licensing.** The CLI is MIT-licensed. The components it downloads are covered by the
  [Untitled UI licence](https://www.untitledui.com/license).
- **Behind a corporate proxy?** The CLI uses Node's HTTP stack, which ignores
  `HTTPS_PROXY` by default. On Node ≥ 22.21, prefix commands with
  `NODE_USE_ENV_PROXY=1` (for example `NODE_USE_ENV_PROXY=1 npx untitledui@latest add button`).
- **Fast-refresh lint warnings** come from a few generated Untitled UI files that export
  both components and constants. They are harmless. Fix them in the component source
  if they get in your way.
- **Dark mode** tokens are included. Add the `dark-mode` class to `<html>` to switch themes.
