import type { Tech } from './data';
import { isTechnique } from './geometry';

/** Stripe colour of each idea category, on the left edge of its cards. */
export const LANE_COLORS: Record<string, string> = {
  Hardware: '#fb923c',
  Control: '#f87171',
  Planning: '#4ade80',
  Perception: '#22d3ee',
  Simulation: '#c084fc',
  'Robot learning': '#f472b6',
  'Foundation models': '#facc15',
};

// Line icons on a 24×24 grid, drawn with the current text colour.
const ICONS: Record<string, string> = {
  // Robots
  'Commercial robots': '<path d="M3 21V10l6 4v-4l6 4V4h6v17z"/>',
  'Research robots': '<path d="M9 3h6M10 3v6L4 20h16L14 9V3"/>',
  // Abilities, one per chain
  Touch:
    '<path d="M8 13V5a2 2 0 0 1 4 0v6m0-2a2 2 0 0 1 4 0v2m0-1a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-2a2 2 0 0 1 4 0"/>',
  Actuation: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  Locomotion: '<ellipse cx="8" cy="8" rx="3" ry="4.5"/><ellipse cx="16" cy="16" rx="3" ry="4.5"/>',
  Manipulation: '<path d="M7 3v6l4 4v8M17 3v6l-4 4v8"/>',
  'Task planning': '<path d="M10 6h10M10 12h10M10 18h10M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/>',
  'Motion planning':
    '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6"/>',
  Localization: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  Mapping: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  Objects: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  Prediction: '<path d="M4 19c5 0 7-12 16-12M16 3l4 4-4 4"/>',
  Instructions: '<path d="M4 5h16v11H9l-5 4z"/>',
  Generalization: '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
};

const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

/** The icon for a robot (by lane) or an ability (by chain), as SVG markup. */
export function iconFor(t: Tech): string | undefined {
  const body = t.status === 'robot' ? ICONS[t.lane!] : t.track ? ICONS[t.track] : undefined;
  return body && svg(body);
}

/** The stripe colour for an idea, by its category. */
export const stripeFor = (t: Tech) => (isTechnique(t) ? LANE_COLORS[t.lane!] : undefined);

export const legend = {
  ideas: Object.entries(LANE_COLORS),
  robots: (['Commercial robots', 'Research robots'] as const).map((name) => ({ name, icon: svg(ICONS[name]) })),
};
