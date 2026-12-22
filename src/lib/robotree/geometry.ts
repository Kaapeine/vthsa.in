import type { Tech } from './data';
import { bandOf, type layout, type Link } from './layout';

export const CARD_W = 210;
export const CARD_H = 96;
/** Room under each idea for its row of algorithm pills. */
export const PILLS_H = 22;
export const ARROW = 8; // length of an arrowhead
const COL_W = CARD_W + 40;
const ROW_GAP = 10;
const PAD_X = 56; // matches the margin on .lane span
const PAD_TOP = 80; // room for the era names and the first lane name
const PAD_BOTTOM = 24;
const LANE_GAP = 36;
const LANE_LABEL = 36; // from the top of a lane name to its first card

/** Techniques are everything except robots, capabilities and the goal. */
export const isTechnique = (t: Tech) =>
  t.lane !== undefined && t.status !== 'robot' && t.status !== 'capability';

/**
 * Positions when only `visible` techs are shown. Rows, lanes and columns with
 * nothing in them close up, but a decade between two others keeps one column so
 * the timeline has no holes.
 */
export function arrange(tree: ReturnType<typeof layout>, visible: Set<string>) {
  const shown = tree.placed.filter((p) => visible.has(p.tech.id));
  const x = new Map<string, number>();
  const eras = new Map<string, { left: number; width: number }>();
  const inEra = (e: { col: number; cols: number }) =>
    shown.filter((p) => p.col >= e.col && p.col < e.col + e.cols);
  const used = tree.eras.map((e) => inEra(e).length > 0);
  let col = 0;
  tree.eras.slice(0, used.lastIndexOf(true) + 1).forEach((era, i) => {
    if (i < used.indexOf(true)) return;
    const members = inEra(era);
    const columns = [...new Set(members.map((p) => p.col))].sort((a, b) => a - b);
    for (const p of members) x.set(p.tech.id, PAD_X + (col + columns.indexOf(p.col)) * COL_W);
    const cols = Math.max(1, columns.length);
    eras.set(era.name, { left: PAD_X + col * COL_W - (COL_W - CARD_W), width: cols * COL_W });
    col += cols;
  });
  const width = PAD_X + (col - 1) * COL_W + CARD_W + PAD_X;

  const y = new Map<string, number>();
  const laneTops = new Map<string, number>();
  let top = PAD_TOP;
  let upperEnd = PAD_TOP + CARD_H + ROW_GAP; // bottom of the rows
  for (const lane of tree.lanes) {
    const members = shown.filter((p) => bandOf(p.tech) === lane.name);
    if (!members.length) continue;
    const rows = [...new Set(members.map((p) => p.row))].sort((a, b) => a - b);
    laneTops.set(lane.name, top - LANE_LABEL);
    const rowH = CARD_H + ROW_GAP + (members.some((p) => isTechnique(p.tech)) ? PILLS_H : 0);
    for (const p of members) y.set(p.tech.id, top + rows.indexOf(p.row) * rowH);
    top += rows.length * rowH;
    upperEnd = top;
    top += LANE_GAP;
  }
  // The goal has no lane: centre it on the robot and capability rows.
  for (const p of shown) {
    if (!p.tech.lane) y.set(p.tech.id, (PAD_TOP + upperEnd - ROW_GAP - CARD_H) / 2);
  }
  const bottom = Math.max(PAD_TOP, ...[...y.values()].map((at) => at + CARD_H));
  // Lanes stop short of the goal's column.
  const goal = shown.find((p) => !p.tech.lane);
  const laneWidth = goal ? x.get(goal.tech.id)! - 30 : width;
  return { x, y, eras, laneTops, laneWidth, width, height: bottom + PAD_BOTTOM };
}

export type Arrangement = ReturnType<typeof arrange>;

/** In the whole tree, arrows that cross more columns than this are left out. */
export const LONGEST_ARROW = 4;
/** Whether an arrow between two shown techs crosses more than LONGEST_ARROW columns. */
export const isLong = (link: Link, { x }: Pick<Arrangement, 'x'>) =>
  (x.get(link.to)! - x.get(link.from)!) / COL_W > LONGEST_ARROW;


/**
 * SVG path for each link between two shown techs, in the order given; null for
 * the rest. Links leave a card's right side and enter the next one's left. Each
 * ends in a short level stretch that stops where its arrowhead begins, so the
 * head is always level and the line never shows through it.
 */
export function linkPaths(links: Link[], { x, y }: Pick<Arrangement, 'x' | 'y'>) {
  return links.map((link) => {
    if (!x.has(link.from) || !x.has(link.to)) return null;
    const x1 = x.get(link.from)! + CARD_W;
    const y1 = y.get(link.from)! + CARD_H / 2;
    const x2 = x.get(link.to)!;
    const y2 = y.get(link.to)! + CARD_H / 2;
    const base = x2 - ARROW - 1;
    const end = base - 5;
    const bend = (end - x1) * 0.5;
    return `M${x1} ${y1} C${x1 + bend} ${y1} ${end - bend} ${y2} ${end} ${y2} H${base}`;
  });
}
