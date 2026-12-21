import { describe, expect, it } from 'vitest';
import { GOAL, TECHS } from './data';
import { arrange, CARD_W, cardHeight, isTechnique, linkPaths } from './geometry';
import { layout, reach } from './layout';

const tree = layout(TECHS);
const byId = new Map(TECHS.map((t) => [t.id, t]));
const history = (id: string) => reach(id, (i) => byId.get(i)!.needs).add(id);

function expectNoOverlap(visible: Set<string>) {
  const { x, y, width, height } = arrange(tree, visible);
  expect(x.size).toBe(visible.size);
  expect(y.size).toBe(visible.size);
  const shown = tree.placed.filter((p) => visible.has(p.tech.id));
  for (const a of shown) {
    expect(y.get(a.tech.id)! + cardHeight(a.tech)).toBeLessThanOrEqual(height);
    expect(x.get(a.tech.id)!).toBeGreaterThan(0);
    expect(x.get(a.tech.id)! + CARD_W).toBeLessThanOrEqual(width);
    for (const b of shown) {
      if (a.col < b.col) expect(x.get(a.tech.id)!).toBeLessThan(x.get(b.tech.id)!);
      if (a !== b && a.col === b.col) {
        const [upper, lower] = y.get(a.tech.id)! < y.get(b.tech.id)! ? [a, b] : [b, a];
        expect(y.get(upper.tech.id)! + cardHeight(upper.tech)).toBeLessThanOrEqual(
          y.get(lower.tech.id)!,
        );
      }
    }
  }
}

describe('arrange', () => {
  it('never overlaps cards, whatever is shown', () => {
    expectNoOverlap(new Set(TECHS.map((t) => t.id)));
    expectNoOverlap(new Set(TECHS.filter((t) => !isTechnique(t)).map((t) => t.id)));
    for (const t of TECHS) expectNoOverlap(history(t.id));
  });

  it('closes up rows with nothing in them', () => {
    const all = arrange(tree, new Set(TECHS.map((t) => t.id)));
    const arm = arrange(tree, history('arm'));
    expect(arm.height).toBeLessThan(all.height / 3);
    expect(arm.laneTops.has('Perception')).toBe(false);
  });

  it('gives a quiet decade one column, and drops decades outside the history', () => {
    const { eras } = arrange(tree, new Set(TECHS.filter((t) => !isTechnique(t)).map((t) => t.id)));
    expect(eras.get('1980s')!.width).toBeLessThan(eras.get('2010s')!.width);
    expect(eras.has('Before 1960')).toBe(false);
    expect([...arrange(tree, history('arm')).eras.keys()]).toEqual(['Before 1960', '1960s']);
  });

  it('draws every link between shown techs, each differently', () => {
    const view = arrange(tree, new Set(TECHS.filter((t) => !isTechnique(t)).map((t) => t.id)));
    const links = TECHS.flatMap((t) => t.needs.map((from) => ({ from, to: t.id })));
    const paths = linkPaths(links, view);
    links.forEach((l, i) => expect(paths[i] !== null).toBe(view.x.has(l.from) && view.x.has(l.to)));
    const drawn = paths.filter((d) => d !== null);
    expect(new Set(drawn).size).toBe(drawn.length);
    for (const l of links) {
      if (view.x.has(l.from) && view.x.has(l.to)) {
        expect(view.x.get(l.from)! + CARD_W).toBeLessThan(view.x.get(l.to)!);
      }
    }
  });

  it('traces every robot and the goal back to techniques', () => {
    for (const t of TECHS.filter((t) => t.status === 'robot' || t.id === GOAL)) {
      expect([...history(t.id)].some((id) => isTechnique(byId.get(id)!)), t.id).toBe(true);
    }
  });
});
