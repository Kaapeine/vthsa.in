import { GOAL, type Tech } from './data';

/**
 * The bands of rows, top to bottom. There is just one: robots, abilities and
 * ideas share the rows, packed tight. (The goal has no lane and sits apart.)
 */
export const BANDS = [''] as const;
export const bandOf = (t: Tech) => (t.lane ? '' : undefined);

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

export interface Link {
  from: string;
  to: string;
}
const key = (l: Link) => `${l.from}>${l.to}`;

/** The arrows that lead straight into `t`. */
function linksInto(t: Tech, techs: Tech[]): Link[] {
  const into = (froms: string[]) => froms.map((from) => ({ from, to: t.id }));
  const links = [...into(t.after ?? []), ...into(t.needs), ...into(Object.keys(t.uses ?? {}))];
  // Each robot's way of reaching a capability.
  for (const robot of techs) links.push(...into(robot.uses?.[t.id] ?? []));
  return links;
}

/** Every arrow in the tree, once each. */
export function allLinks(techs: Tech[]): Link[] {
  const seen = new Map<string, Link>();
  for (const t of techs) for (const l of linksInto(t, techs)) seen.set(key(l), l);
  return [...seen.values()];
}

/** Ids with an arrow into each tech. */
export function sourcesMap(techs: Tech[]): Map<string, string[]> {
  const map = new Map(techs.map((t) => [t.id, [] as string[]]));
  for (const l of allLinks(techs)) map.get(l.to)!.push(l.from);
  return map;
}

export interface Subtree {
  nodes: Set<string>;
  /** Keys of the arrows shown, as `from>to`. */
  links: Set<string>;
}

/**
 * What it took to reach `id`. A robot shows only its own way to each of its
 * capabilities, and the robot it grew out of without what that one used. A
 * capability shows every way anyone reached it, and the milestones before it.
 * The goal shows everything.
 */
export function subtree(id: string, techs: Tech[]): Subtree {
  const byId = new Map(techs.map((t) => [t.id, t]));
  const nodes = new Set([id]);
  const links = new Set<string>();
  const add = (from: string, to: string) => {
    links.add(key({ from, to }));
    const fresh = !nodes.has(from);
    nodes.add(from);
    return fresh;
  };
  // Techniques bring everything they build on.
  const technique = (t: string) => {
    for (const n of byId.get(t)!.needs) if (add(n, t)) technique(n);
  };
  const me = byId.get(id)!;
  if (id === GOAL) {
    const into = sourcesMap(techs);
    const walk = (t: string) => {
      for (const n of into.get(t)!) if (add(n, t)) walk(n);
    };
    walk(id);
  } else if (me.status === 'robot') {
    for (const n of me.needs) if (add(n, id)) technique(n);
    for (const [ability, ways] of Object.entries(me.uses ?? {})) {
      add(ability, id);
      for (const w of ways) if (add(w, ability)) technique(w);
    }
    for (const a of me.after ?? []) add(a, id);
  } else if (me.status === 'capability') {
    for (const n of linksInto(me, techs).filter((l) => !me.after?.includes(l.from)))
      if (add(n.from, id)) technique(n.from);
    for (let t = me; t.after?.length; t = byId.get(t.after[0])!) add(t.after[0], t.id);
  } else technique(id);
  return { nodes, links };
}

/** Within a subtree, the part that leads to `id`. */
export function leadingTo(id: string, tree: Subtree): Subtree {
  const into = new Map<string, string[]>();
  for (const k of tree.links) {
    const [from, to] = k.split('>');
    into.set(to, [...(into.get(to) ?? []), from]);
  }
  const nodes = new Set([id]);
  const links = new Set<string>();
  const walk = (t: string) => {
    for (const from of into.get(t) ?? []) {
      links.add(`${from}>${t}`);
      if (!nodes.has(from)) {
        nodes.add(from);
        walk(from);
      }
    }
  };
  walk(id);
  return { nodes, links };
}

/** The timeline runs in decades from here; anything older shares one column. */
const FIRST_DECADE = 1960;

/**
 * Columns follow the timeline. Each decade is as wide as it needs to be, and
 * a tech sits in the one nearest its year that is still right of everything it
 * needs. Techs without a year (not reached yet) come last. Each band gets its own
 * rows, and a tech takes the free row nearest its prerequisites.
 */
export function layout(techs: Tech[]) {
  const into = sourcesMap(techs);
  const sources = (t: Tech) => into.get(t.id)!;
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
  const after = chain((t) => techs.filter((o) => into.get(o.id)!.includes(t.id)));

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
  // Robots keep their dates in order within a decade: a robot never sits left of an
  // earlier one, and robots from the same year share a column. Done in date order,
  // so a robot that follows another moves along with it.
  const robots = techs.filter((t) => t.status === 'robot' && t.year !== undefined);
  const byYear = [...new Set(robots.map((t) => t.year!))].sort((a, b) => a - b);
  const reached = new Map<number, number>(); // era -> column of the latest year so far
  for (const year of byYear) {
    const group = robots.filter((t) => t.year === year);
    const era = eraOf(group[0]);
    const placeOf = (t: Tech) =>
      Math.max(cols.get(t.id)!, ...needsOf(t).map((n) => cols.get(n.id)! + 1));
    const col = Math.max(reached.get(era) ?? 0, ...group.map(placeOf));
    for (const t of group) cols.set(t.id, col);
    reached.set(era, col);
  }

  const placed = new Map<string, Placed>();
  const links = allLinks(techs);

  /**
   * Sweep the columns left to right and back, a few times. Each pass orders a
   * column's cards by the average row of everything linked to them, either way,
   * then gives each card the row nearest that average that still leaves room for
   * the cards above and below. Linked cards end up close, and arrows cross less.
   * Passes can undo each other's gains, so the best arrangement seen is kept.
   */
  function untangle(members: Tech[], rows: number, top: number) {
    const inBand = new Set(members.map((t) => t.id));
    const neighbours = new Map(members.map((t) => [t.id, [] as string[]]));
    for (const l of links) {
      if (!inBand.has(l.from) || !inBand.has(l.to)) continue;
      neighbours.get(l.from)!.push(l.to);
      neighbours.get(l.to)!.push(l.from);
    }
    const byCol = new Map<number, Tech[]>();
    for (const t of members) byCol.set(cols.get(t.id)!, [...(byCol.get(cols.get(t.id)!) ?? []), t]);
    const order = [...byCol.keys()].sort((a, b) => a - b);
    const rowOf = (id: string) => placed.get(id)!.row;
    const inside = links.filter((l) => inBand.has(l.from) && inBand.has(l.to));
    // How many pairs of arrows cross, taking each arrow as a straight line.
    const crossings = () => {
      const at = (l: Link, col: number) => {
        const [c1, c2] = [cols.get(l.from)!, cols.get(l.to)!];
        return rowOf(l.from) + ((rowOf(l.to) - rowOf(l.from)) * (col - c1)) / (c2 - c1);
      };
      let count = 0;
      inside.forEach((a, i) => {
        for (const b of inside.slice(i + 1)) {
          const lo = Math.max(cols.get(a.from)!, cols.get(b.from)!);
          const hi = Math.min(cols.get(a.to)!, cols.get(b.to)!);
          if (lo < hi && (at(a, lo) - at(b, lo)) * (at(a, hi) - at(b, hi)) < 0) count++;
        }
      });
      return count;
    };
    let best = { score: crossings(), rows: new Map(members.map((t) => [t.id, rowOf(t.id)])) };
    for (let sweep = 0; sweep < 24; sweep++) {
      for (const col of sweep % 2 ? [...order].reverse() : order) {
        const group = byCol.get(col)!;
        const want = new Map(
          group.map((t) => {
            const near = neighbours.get(t.id)!;
            return [t.id, near.length ? near.reduce((sum, n) => sum + rowOf(n), 0) / near.length : rowOf(t.id)];
          }),
        );
        group.sort((a, b) => want.get(a.id)! - want.get(b.id)!);
        let free = top;
        group.forEach((t, i) => {
          const last = top + rows - (group.length - i); // leaves a row for each card below
          const row = Math.max(free, Math.min(Math.round(want.get(t.id)!), last));
          placed.get(t.id)!.row = row;
          free = row + 1;
        });
      }
      const score = crossings();
      if (score < best.score) best = { score, rows: new Map(members.map((t) => [t.id, rowOf(t.id)])) };
    }
    for (const [id, row] of best.rows) placed.get(id)!.row = row;
  }

  const lanes:{ name: string; row: number; rows: number }[] = [];
  let top = 0;
  for (const name of BANDS) {
    const members = techs
      .filter((t) => bandOf(t) === name)
      .sort((a, b) => cols.get(a.id)! - cols.get(b.id)!);
    const perCol = new Map<number, number>();
    for (const t of members) {
      const col = cols.get(t.id)!;
      perCol.set(col, (perCol.get(col) ?? 0) + 1);
    }
    const rows = Math.max(1, ...perCol.values());
    const taken = new Set<string>();
    for (const tech of members) {
      const col = cols.get(tech.id)!;
      const parents = sources(tech).flatMap((id) => {
        const p = placed.get(id);
        return p && bandOf(p.tech) === name ? [p.row] : [];
      });
      const want = parents.length ? parents.reduce((a, b) => a + b) / parents.length : top;
      const row = Array.from({ length: rows }, (_, i) => top + i)
        .filter((r) => !taken.has(`${col},${r}`))
        .sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      taken.add(`${col},${row}`);
      placed.set(tech.id, { tech, col, row });
    }
    untangle(members, rows, top);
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
