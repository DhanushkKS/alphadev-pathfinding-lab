# AlphaDev Academy · Pathfinding Algorithm Lab

M1 delivers the project foundation and interactive grid. React + TypeScript + Vite, with plain CSS and no UI framework. Node.js 22.12+ (or 20.19+) and npm are required.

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

## M1 boundaries

Algorithm selection changes only the selected option and description. A* and Dijkstra are not implemented. Visualize, Pause, and Step are disabled; metrics show unavailable values. Visited and Path legend entries preview future states. Reset grid is an editor action, not playback. No backend, persistence, authentication, database, deployment, external fonts, or invented brand logo is included. Reloading the page resets the workspace. Fast pointer strokes paint sampled cells and do not interpolate a continuous line between samples.
