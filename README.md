# AlphaDev Academy · Pathfinding Algorithm Lab

An interactive educational demo showing how A* and Dijkstra explore a maze and find a shortest path. Built for AlphaDev Academy with React, TypeScript, Vite, and plain CSS. Branding uses text; no logo artwork is invented.

## Features

- A responsive 15×11 grid with mouse, touch, pen, and keyboard editing.
- Movable start/destination nodes, protected from wall overlap.
- Pure, deterministic A* (Manhattan heuristic) and Dijkstra engines with unit-cost, four-directional movement.
- Cyan search exploration, an amber shortest path, Pause/Resume, and three playback speeds.
- Independent Reset visualization and Reset grid actions; grid/algorithm edits cancel playback.
- Live visited count, shortest-path movement count/cost, and reachable/unreachable status.
- Visible keyboard focus, labeled controls and cells, polite status updates, and reduced-motion support.

## Run locally

Use Node.js 22.12+ (or 20.19+) and its bundled npm. Verification during development used Node.js 24.14.1 with bundled npm 11.11.0. A modern browser is required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

```sh
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run test:watch` starts Vitest watch mode. The build output is in `dist/`.

To preview the production build locally after `npm run build`:

```sh
npm exec -- vite preview --host 127.0.0.1
```

Open the preview URL printed by Vite (normally http://127.0.0.1:4173). Preview is a local review server, not a deployment.

## Grid editing

- The grid has 15 columns and 11 rows.
- Choose Draw walls, Erase, Place start, or Destination.
- Click/tap to apply the tool. Drag with mouse, touch, or pen to paint/erase walls. Beginning a Draw walls stroke on an existing wall erases that stroke.
- Tab into the grid, then use arrow keys to navigate. Home/End move to the first/last cell in the current row. Space/Enter applies the selected tool; Delete/Backspace erases a wall.
- Walls cannot cover endpoints. Placing an endpoint on a wall clears the wall. Endpoints cannot overlap.
- Clear walls preserves endpoints. Reset grid clears walls and restores the initial endpoints.
- Touch scrolling remains available outside the grid; gestures inside the grid edit cells.

## Structure

- [src/algorithms/](./src/algorithms/): pure A* and Dijkstra search, domain input/result types, and existing engine tests. The deterministic linear frontier implementation remains unchanged.
- [src/grid/](./src/grid/): grid types, dimensions/defaults, immutable model, keyboard navigation, and the pointer/keyboard interaction hook. Existing model exports remain available to callers and tests.
- [src/playback/](./src/playback/): framework-independent timer controller, readonly snapshot types, speed/status constants, and existing fake-timer tests. Cancellation and scheduling logic remain unchanged.
- [src/hooks/](./src/hooks/): local lab state/actions and React playback subscriptions, reduced-motion handling, and cleanup.
- [src/components/](./src/components/): one component per file. ControlPanel composes GridTools and PlaybackControls; Playground composes the accessible Grid and memoized GridCell presentation. Metrics and Icon retain their focused roles.
- [src/App.tsx](./src/App.tsx): page layout, branding, and composition.
- [src/styles.css](./src/styles.css): responsive brand theme, shared palette tokens, and reduced-motion rules. Grid column count comes from the TypeScript grid constants through a CSS custom property.
- [src/main.tsx](./src/main.tsx): React entry point and stylesheet import.

Grid cells receive primitive visual/focus props and share delegated event handlers on the grid. Memoization lets unchanged cells skip rendering during playback; visited/path lookups are cached independently when their arrays change. These are implementation optimizations, with no benchmarked speedup claimed. State stays local; no new dependencies or global store were introduced.

The Clean Code refactoring milestone preserves the existing test files without adding or running tests. Verification for this milestone is limited to TypeScript, lint, and a production build; interaction, visual, and accessibility regression checks remain unverified.

## Scope and limitations

The grid size is fixed; there are no diagonal moves, weighted terrain, maze generation, or Step controls. No backend, persistence, authentication, database, external fonts, or tracking is included. Reloading resets the workspace. Fast pointer strokes paint sampled cells and do not interpolate between samples. Timer delays are approximate, particularly in background tabs. On narrow screens, grid cells are small; keyboard editing or browser zoom can help. Full screen-reader, assistive-device, and cross-browser certification has not been performed.

## M2 algorithm engine

The pure engine is available through [src/algorithms/index.ts](./src/algorithms/index.ts). No React, animation, timing, or dependencies are involved in computation. M3 consumes its results without changing the engine.

```ts
import { astar, dijkstra } from './src/algorithms'
import { createGrid } from './src/grid/model'

const result = astar(createGrid()) // or dijkstra(createGrid())
// { visitedOrder: number[], shortestPath: number[], pathLength: number | null, found: boolean }
```

- `PathfindingInput` aliases the existing `GridState`: `start`, `end`, and `ReadonlySet<number>` walls. Dimensions remain the model's fixed 15 columns × 11 rows; indices are row-major, 0–164.
- Movement is up, right, down, left, with cost 1. There is no row wrapping or diagonal movement.
- Dijkstra selects minimum distance; A* selects distance plus Manhattan heuristic. Manhattan is admissible and consistent for this movement model, so settled nodes need no reopening.
- A linear frontier scan is appropriate for 165 nodes: O(V² + E) time, O(V) space. Equal priorities use first-discovery order, including after a priority improvement. Equal-cost routes retain the first parent.
- `visitedOrder` records settled/expanded nodes exactly once, including the goal. The search stops when the goal is settled, before processing its outgoing edges. Unreachable nodes are never included.
- Successful paths contain both endpoints; `pathLength` counts edges. Unreachable results contain an empty path, `null` length, and `found: false`. Valid identical endpoints produce `[start]`, length 0, and `visitedOrder: [start]`.
- Invalid inputs throw `RangeError` before search: missing/malformed grid or wall collection, noninteger/nonfinite/out-of-range indices (including walls), or walls covering either endpoint. Validation takes precedence over identical endpoints. Supported wall collections expose `has` and an iterator, following `ReadonlySet` conventions; adversarial custom iterators/getters are outside the contract.
- Each call copies walls and owns all working state and result arrays. Inputs are never mutated. The UI handles validation errors separately from valid unreachable results.

[Engine tests](./src/algorithms/search.test.ts) cover contract semantics, boundaries, deterministic ties, immutability, invalid inputs, and comparison of both algorithms with an independent BFS oracle on 48 seeded obstacle grids. Run `npm run test -- --run` to include the original M1 tests.

The approved M1 source was checkpointed locally in Git before adding M2. M2 preserved the UI and package configuration.

## Using the demo

1. Run `npm run dev` and open the printed local URL.
2. Draw walls or move the endpoints; choose A* Search or Dijkstra’s Algorithm.
3. Choose Slow (75 ms/node), Normal (25 ms/node), or Fast (6 ms/node), then click **Run algorithm**.
4. Cyan cells show expanded nodes; amber cells reveal the final shortest path. Endpoint colors and icons remain visible.
5. **Pause/Resume** preserves progress. Speed can change while running or paused.
6. **Reset visualization** cancels playback and clears only the overlays and metrics. **Reset grid** also clears walls and restores endpoints.

Grid edits and algorithm changes cancel running or paused playback immediately, clearing previous results. Visited count tracks revealed expansions, including endpoints; path length and cost appear on successful completion and count movements. A blocked route ends with **No path**, an empty amber path, and unavailable path length/cost. Validation failures show a readable error.

[Playback controller](./src/playback/controller.ts) owns one timer with cancellation tokens; algorithms remain independent of animation. [Focused tests](./src/playback/controller.test.ts) cover completion, cancellation/restart, pause/resume, speed/unreachable results, reduced motion, and cancellation/restart during subscriber notifications. No packages or animation libraries were added.

With `prefers-reduced-motion: reduce`, Run shows the final result immediately without timers or cell animations. Enabling that preference during playback also completes the visualization immediately. Timing is approximate and may slow in background tabs. State remains local and resets on reload. Step is outside M3 scope.

## Review and publication boundaries

The engine tests compare both algorithms with an independent breadth-first oracle on 48 identical seeded mazes. Results must agree on shortest-path length (or both report unreachable); their expansion orders and equally short routes may differ. Other tests cover index boundaries, walls, path adjacency, deterministic ties, and input immutability. Playback uses fake timers to check cancellation, resume, and completion without real-time sleeps.

GitHub publishing and hosting are separate owner-run steps and have not been executed. Before publishing, review the staged diff and tracked-file list. Environment files, private keys, logs, dependencies, build output, npm caches, and local QA captures are excluded by [.gitignore](./.gitignore); ignored files already tracked by Git still require explicit removal. A filename and common-secret-pattern review is not a full security audit. Do not put credentials in client-side code or `VITE_` environment variables, since client builds expose those values.

For later static hosting, publish only the generated `dist/` contents. The default Vite base assumes hosting at `/`; a GitHub Pages project subdirectory needs a matching build base, for example `npm run build -- --base=/REPOSITORY/`. No host integration or deployed URL has been verified. A distribution license has not yet been selected.

## AI-assisted development

OpenAI Codex assisted with scaffolding, UI implementation, algorithms, playback, tests, documentation, and review fixes. AlphaDev Academy supplied the milestone requirements and brand direction. Automated checks and a limited browser smoke review provide evidence for the cases checked; they are not a substitute for broader human usability and accessibility review. Development proceeded through M1 (grid foundation), M2 (pure engines), M3 (playback), and BUILD-001/M4 (final review). Local Git checkpoints preserve the earlier implementations.
