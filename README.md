## frontend-framework — quick run guide

This repository contains a small, self-built frontend framework (package under `framework/runtime`) and example pages in `examples/framework-test` you can open in the browser.

Goal: get the examples running locally with clear commands.

Checklist
- Install dependencies (root + runtime)
- Build the runtime bundle
- Serve the `examples/` folder and open a demo in the browser
- Run tests and linting locally (optional)

Prerequisites
- Node.js (16+)
- npm

Quick start (bash)

1) Install root workspace deps

```bash
npm install
```

2) Install the runtime package deps (workspace-local)

```bash
npm --prefix framework/runtime install
```

3) Build the framework bundle

```bash
npm --prefix framework/runtime run build
```

4) Serve the repo and open the examples (root script uses npx http-server)

```bash
npm run serve:examples
```

This will open a browser pointing to `./examples/`. If it doesn't open automatically, visit the address printed by `http-server` (commonly `http://localhost:8080`) and open one of:

- `examples/framework-test/test.html` — basic demo
- `examples/framework-test/full-demo.html` — full demo

Useful package scripts
- Root (`package.json`)
  - `serve:examples` — serve the repo with `npx http-server` and open `./examples/`

- Runtime package (`framework/runtime/package.json`)
  - `build` — produce the bundle via Rollup
  - `test` — run unit tests with Vitest
  - `dev` — run Vitest in watch mode
  - `lint` / `lint:fix` — run ESLint

Run tests and linting (bash)

```bash
npm --prefix framework/runtime test
npm --prefix framework/runtime run lint
# auto-fix lint issues
npm --prefix framework/runtime run lint:fix
```

Notes and troubleshooting
- If `npm run serve:examples` fails because `http-server` isn't available via npx, install it globally:

```bash
npm install -g http-server
```

- If you change framework source files, re-run the build step before reloading an example page.
- The runtime package is set up as a workspace package; installing at the repo root generally links packages correctly.

That's it — run the four quick-start commands above to get the demos running locally.

