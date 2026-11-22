# AlphaDev Academy · Pathfinding Algorithm Lab

M3 connects the interactive grid to animated A* and Dijkstra searches. React + TypeScript + Vite, with plain CSS and no UI framework. Node.js 22.12+ (or 20.19+) and npm are required.

## Run locally

```sh
npm install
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

## Grid editing

- The grid has 15 columns and 11 rows.
- Choose Draw walls, Erase, Place start, or Destination.
- Click/tap to apply the tool. Drag with mouse, touch, or pen to paint/erase walls. Beginning a Draw walls stroke on an existing wall erases that stroke.
- Tab into the grid, then use arrow keys to navigate. Home/End move to the first/last cell in the current row. Space/Enter applies the selected tool; Delete/Backspace erases a wall.
- Walls cannot cover endpoints. Placing an endpoint on a wall clears the wall. Endpoints cannot overlap.
- Clear walls preserves endpoints. Reset grid clears walls and restores the initial endpoints.
- Touch scrolling remains available outside the grid; gestures inside the grid edit cells.

## Structure

- `src/grid/model.ts`: pure grid types, immutable reducer, and keyboard navigation helpers.
- `src/grid/model.test.ts`: invariant and navigation tests, run by Vitest in Node.
- `src/components/Grid.tsx`: pointer editing, keyboard navigation, and accessible grid markup.
- `src/components/ControlPanel.tsx`: editor tools, algorithm selection, and playback placeholders.
- `src/components/Metrics.tsx`: metrics placeholders.
- `src/components/Icon.tsx`: generic inline UI icons (not brand artwork).
- `src/App.tsx`: layout and local React state composition.
- `src/styles.css`: responsive AlphaDev brand theme and reduced-motion support.

## Original M1 boundaries

M1 provided grid editing and placeholder playback controls. M3 now enables Run, Pause/Resume, and Reset visualization; Step is removed. No backend, persistence, authentication, database, deployment, external fonts, or invented brand logo is included. Reloading the page resets the workspace. Fast pointer strokes paint sampled cells and do not interpolate a continuous line between samples.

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
- Each call copies walls and owns all working state and result arrays. Inputs are never mutated. Callers for M3 should handle validation errors separately from valid unreachable results.

[Engine tests](./src/algorithms/search.test.ts) cover contract semantics, boundaries, deterministic ties, immutability, invalid inputs, and comparison of both algorithms with an independent BFS oracle on 48 seeded obstacle grids. Run `npm run test -- --run` to include the original M1 tests.

The approved M1 source was checkpointed locally in Git before adding M2. M2 preserved the UI and package configuration.

## M3 working demo

1. Run `npm run dev` and open the printed local URL.
2. Draw walls or move the endpoints; choose A* Search or Dijkstra’s Algorithm.
3. Choose Slow (75 ms/node), Normal (25 ms/node), or Fast (6 ms/node), then click **Run algorithm**.
4. Cyan cells show expanded nodes; amber cells reveal the final shortest path. Endpoint colors and icons remain visible.
5. **Pause/Resume** preserves progress. Speed can change while running or paused.
6. **Reset visualization** cancels playback and clears only the overlays and metrics. **Reset grid** also clears walls and restores endpoints.

Grid edits and algorithm changes cancel running or paused playback immediately, clearing previous results. Visited count tracks revealed expansions, including endpoints; path length and cost appear on successful completion and count movements. A blocked route ends with **No path**, an empty amber path, and unavailable path length/cost. Validation failures show a readable error.

[Playback controller](./src/playback/controller.ts) owns one timer with cancellation tokens; algorithms remain independent of animation. [Five focused tests](./src/playback/controller.test.ts) cover completion, cancellation/restart, pause/resume, speed/unreachable results, and reduced motion. No packages or animation libraries were added.

With `prefers-reduced-motion: reduce`, Run shows the final result immediately without timers or cell animations. Enabling that preference during playback also completes the visualization immediately. Timing is approximate and may slow in background tabs. State remains local and resets on reload. Step is outside M3 scope.
