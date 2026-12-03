import type { CSSProperties } from "react";

type IconName =
	| "wall"
	| "erase"
	| "start"
	| "end"
	| "play"
	| "pause"
	| "step"
	| "reset"
	| "arrow"
	| "grid";
const paths: Record<IconName, string> = {
	wall: "M4 4h16v16H4z M4 10h16 M4 15h16 M10 4v6 M15 10v5 M10 15v5",
	erase: "m14 3 7 7-10 10H7l-5-5L14 3Z M7 10l7 7 M11 20h10",
	start: "m9 5 10 7-10 7V5Z",
	end: "M12 3v3 M12 18v3 M3 12h3 M18 12h3 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
	play: "m8 5 11 7-11 7V5Z",
	pause: "M8 5v14 M16 5v14",
	step: "m5 5 10 7-10 7V5Z M19 5v14",
	reset: "M4 10a8 8 0 1 1 1 8 M4 4v6h6",
	arrow: "M5 12h14 M13 6l6 6-6 6",
	grid: "M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18 M15 3v18",
};

export function Icon({
	name,
	style,
}: {
	name: IconName;
	style?: CSSProperties;
}) {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			style={style}
		>
			<path d={paths[name]} />
		</svg>
	);
}
