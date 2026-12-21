import { GOAL, LANES, type Tech } from './data';

export interface Placed {
  tech: Tech;
  col: number;
  row: number;
}

/** Everything reachable from `id` by following `next`, excluding `id`. */
export function reach(id: string, next: (id: string) => string[]): Set<string> {
  const seen = new Set<string>();
  const stack = [...next(id)];
  while (stack.length) {
    const current = stack.pop()!;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...next(current));
  }
  return seen;
}

/** Everything with an arrow into this tech. */
export const sources = (t: Tech) => [...(t.after ?? []), ...t.needs];

/**
 * `id` and everything it really uses. What came before it is included too, but
 * not the techniques behind that, because it may have worked differently. The
 * goal gets everything.
 */
export function history(id: string, byId: Map<string, Tech>): Set<string> {
  if (id === GOAL) return reach(id, (i) => sources(byId.get(i)!)).add(id);
  const used = reach(id, (i) => byId.get(i)!.needs).add(id);
  for (const earlier of reach(id, (i) => byId.get(i)!.after ?? [])) used.add(earlier);
  return used;
}

/** The timeline runs in decades from here; anything older shares one column. */
const FIRST_DECADE = 1960;

/**
 * Columns follow the timeline. Each decade is as wide as it needs to be, and
 * a tech sits in the one nearest its year that is still right of everything it
 * needs. Techs without a year (not reached yet) come last. Each lane gets a band
 * of rows, and a tech takes the free row nearest its prerequisites.
 */
export function layout(techs: Tech[]) {
  const byId = new Map(techs.map((t) => [t.id, t]));
  const lastDecade = Math.floor(
    Math.max(FIRST_DECADE, ...techs.flatMap((t) => (t.year === undefined ? [] : [t.year]))) / 10,
  );
  const names = ['Before 1960'];
  for (let d = FIRST_DECADE / 10; d <= lastDecade; d++) names.push(`${d}0s`);
  names.push('Still to come');
  const future = names.length - 1;
  const eraOf = (t: Tech) =>
    t.year === undefined ? future : Math.max(0, Math.floor((t.year - FIRST_DECADE) / 10) + 1);

  /** Longest chain of `next` techs within the same era. */
  function chain(next: (t: Tech) => Tech[]) {
    const lengths = new Map<string, number>();
    const visiting = new Set<string>();
    return function length(t: Tech): number {
      const known = lengths.get(t.id);
      if (known !== undefined) return known;
      if (visiting.has(t.id)) throw new Error(`Cycle through "${t.id}"`);
      visiting.add(t.id);
      let result = 0;
      for (const other of next(t)) {
        const len = length(other);
        if (eraOf(other) === eraOf(t)) result = Math.max(result, len + 1);
      }
      visiting.delete(t.id);
      lengths.set(t.id, result);
      return result;
    };
  }
  const needsOf = (t: Tech) =>
    sources(t).map((id) => {
      const need = byId.get(id);
      if (!need) throw new Error(`Unknown tech "${id}"`);
      return need;
    });
  const before = chain(needsOf);
  const after = chain((t) => techs.filter((o) => sources(o).includes(t.id)));

  const widthOf = (era: number) =>
    Math.max(0, ...techs.filter((t) => eraOf(t) === era).map((t) => before(t) + 1));
  let end = 0;
  const spans = names.map((name, era) => {
    const isDecade = era > 0 && era < future;
    const span = { name, col: end, cols: isDecade ? Math.max(1, widthOf(era)) : widthOf(era) };
    end += span.cols;
    return span;
  });

  const cols = new Map<string, number>();
  function column(t: Tech): number {
    const known = cols.get(t.id);
    if (known !== undefined) return known;
    const era = eraOf(t);
    const span = spans[era];
    let col = span.col;
    if (era > 0 && era < future) {
      // Aim for the year, but leave room for whatever follows in this decade.
      const byYear = Math.floor(((t.year! % 10) / 10) * span.cols);
      col += Math.min(byYear, span.cols - 1 - after(t));
    }
    for (const need of needsOf(t)) col = Math.max(col, column(need) + 1);
    cols.set(t.id, col);
    return col;
  }
  techs.forEach(before); // throws on unknown ids and cycles
  techs.forEach(column);

  const placed = new Map<string, Placed>();
  const lanes: { name: string; row: number; rows: number }[] = [];
  let top = 0;
  for (const name of LANES) {
    const members = techs
      .filter((t) => t.lane === name)
      .sort((a, b) => cols.get(a.id)! - cols.get(b.id)!);
    const perCol = new Map<number, number>();
    for (const t of members) {
      const col = cols.get(t.id)!;
      perCol.set(col, (perCol.get(col) ?? 0) + 1);
    }
    const tracks = [...new Set(techs.flatMap((t) => (t.lane === name && t.track ? [t.track] : [])))];
    const rows = Math.max(1, tracks.length, ...perCol.values());
    const taken = new Set<string>();
    for (const tech of members) {
      const col = cols.get(tech.id)!;
      const parents = sources(tech).flatMap((id) => {
        const p = placed.get(id);
        return p && p.tech.lane === name ? [p.row] : [];
      });
      const want = parents.length ? parents.reduce((a, b) => a + b) / parents.length : top;
      const row = tech.track ? top + tracks.indexOf(tech.track) : Array.from({ length: rows }, (_, i) => top + i)
        .filter((r) => !taken.has(`${col},${r}`))
        .sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      taken.add(`${col},${row}`);
      placed.set(tech.id, { tech, col, row });
    }
    lanes.push({ name, row: top, rows });
    top += rows;
  }

  // Techs outside the lanes (the goal) spread evenly over the full height.
  const free = techs.filter((t) => !t.lane);
  for (const tech of free) {
    const col = cols.get(tech.id)!;
    const column = free.filter((t) => cols.get(t.id) === col);
    const row = ((column.indexOf(tech) + 0.5) * top) / column.length - 0.5;
    placed.set(tech.id, { tech, col, row });
  }

  return {
    placed: [...placed.values()],
    lanes,
    eras: spans,
    rows: top,
    cols: end,
  };
}
