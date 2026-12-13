# Snake 3D

[![Build status](https://github.com/nognight/Snake-3D/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/nognight/Snake-3D/actions/workflows/deploy.yml)
[![Live version](https://snake-3d-eosin.vercel.app/version.svg)](artifacts/3d-snake/package.json)
[![Production build date in UTC](https://snake-3d-eosin.vercel.app/built.svg)](https://snake-3d-eosin.vercel.app/)

**[Play Snake 3D](https://snake-3d-eosin.vercel.app/)** in a WebGL browser on desktop or mobile.

Steer through a 20 × 20 grid, collect food, and avoid the walls and your own tail. Each pickup adds 10 points and one segment. Every five pickups advances a level. Your browser saves your best score when the game ends.

The snake starts at one cell per second. Each pickup adds 0.05 cells per second until the snake reaches two cells per second. Each pickup also has a 30% chance to rotate the board a quarter turn over two seconds. Keep steering during the turn. You can adjust these settings in [game/types.ts](artifacts/3d-snake/src/game/types.ts).

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Steer | Arrow keys or WASD | Direction pad |
| Boost to 4× current speed | Hold an arrow key for more than 2 seconds. Release to slow down. | — |
| Start or restart after game over | Space or Enter | Start or replay button |
| Pause or resume | Space | Pause or resume button |

## Run locally

The game uses React, Three.js, and React Three Fiber. It runs entirely in the browser without an API server or database.

Use Node.js 24 and pnpm 10. The workspace pins native build dependencies for Linux x64. On macOS or Windows, use a Linux x64 container or VM.

From the repository root, run these commands and open [localhost:5173](http://localhost:5173/).

```sh
pnpm --filter @workspace/3d-snake install --frozen-lockfile
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/3d-snake run dev
```

## Check and build

```sh
node --test artifacts/3d-snake/tests/*.test.mjs
pnpm --filter @workspace/3d-snake run typecheck
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/3d-snake run build
```

Vite writes the static site to `artifacts/3d-snake/dist/public/`. See [Repository Guidelines](AGENTS.md) for the project layout and manual gameplay checks.

## Deployment

Each push to `main` starts the [deployment workflow](.github/workflows/deploy.yml). GitHub Actions triggers Vercel through the `VERCEL_DEPLOY_HOOK` secret and waits for the commit’s deployment status.

The version and UTC build date badges reflect the live deployment. To change the version for a release, update `version` in the [game package](artifacts/3d-snake/package.json) before merging.
