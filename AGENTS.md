# Repository Guidelines

## Project Structure

The React game lives in `artifacts/3d-snake/`. It runs entirely in the browser and saves the high score in localStorage. You can develop it without starting the API server or PostgreSQL.

- Keep movement, scoring, and input handling in `src/game/useGameLogic.ts`. Define shared game types and constants in `src/game/types.ts`.
- Edit `src/components/Scene3D.tsx` for the React Three Fiber scene and `src/components/HUD.tsx` for the game overlay. Reusable UI primitives live in `src/components/ui/`.
- Put static assets in `public/` and global styles in `src/index.css`.

The workspace also contains `artifacts/api-server/`, `artifacts/mockup-sandbox/`, shared packages in `lib/`, and utilities in `scripts/`.

## Development and Build Commands

Use Node.js 24 and pnpm. Run these commands from the repository root. Vite requires both `PORT` and `BASE_PATH` for development and builds.

- `pnpm install` installs workspace dependencies.
- `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/3d-snake run dev` starts the game at `http://localhost:5173/`.
- `pnpm run typecheck` checks shared libraries, applications, and scripts.
- `PORT=5173 BASE_PATH=/ pnpm run build` runs type checks and builds all packages with build scripts.

## Coding Style and Naming

Use TypeScript with two-space indentation. Follow the surrounding file’s quote and semicolon conventions. Use PascalCase for game components (`SnakeSegment.tsx`), camelCase for functions (`randomFood`), and uppercase snake case for constants (`GRID_SIZE`). Prettier is available through `pnpm exec prettier`. Limit formatting changes to files you edit.

## Testing Guidelines

The game has no automated test runner or coverage threshold. Run the workspace type check and manually verify affected behavior. For gameplay changes, test arrow keys, WASD, and mobile controls. Check that food increases the score, pause stops movement, and restarting resets the snake. Reload the page to confirm that the high score persists.

## Commits and Pull Requests

Follow the short, imperative subjects common in Git history, such as `Update HUD component logic and layout`. In pull requests, describe the behavior change, link any relevant issue, and list checks performed. Include screenshots or a short recording for visual changes.
