import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GOAL, TECHS } from './data';
import { history, layout, reach, sources } from './layout';

const byId = new Map(TECHS.map((t) => [t.id, t]));
const into = (id: string) => sources(byId.get(id)!);

describe('robotics tech tree', () => {
  it('has unique ids', () => {
    expect(new Set(TECHS.map((t) => t.id)).size).toBe(TECHS.length);
  });

  it('places every tech in its own cell, right of what it needs', () => {
    const { placed } = layout(TECHS);
    const at = new Map(placed.map((p) => [p.tech.id, p]));
    expect(new Set(placed.map((p) => `${p.col},${p.row}`)).size).toBe(TECHS.length);
    for (const p of placed) {
      for (const id of sources(p.tech)) expect(at.get(id)!.col).toBeLessThan(p.col);
    }
  });

  it('keeps cards in the same column from overlapping', () => {
    const { placed } = layout(TECHS);
    for (const a of placed) {
      for (const b of placed) {
        if (a !== b && a.col === b.col) expect(Math.abs(a.row - b.row)).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('only contains techs that lead to the goal or to a robot', () => {
    const ends = [GOAL, ...TECHS.filter((t) => t.status === 'robot').map((t) => t.id)];
    const used = new Set(ends.flatMap((id) => [...reach(id, into)]));
    expect(TECHS.filter((t) => t.id !== GOAL && t.status !== 'robot' && !used.has(t.id)).map((t) => t.id)).toEqual([]);
  });

  it('has every decade in order and keeps cards inside theirs', () => {
    const { placed, eras } = layout(TECHS);
    const decades = eras.filter((e) => /^\d{4}s$/.test(e.name));
    expect(decades.map((e) => e.name)).toEqual(
      ['1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
    );
    for (const { tech, col } of placed) {
      if (!tech.year || tech.year < 1960) continue;
      const era = decades.find((e) => e.name === `${Math.floor(tech.year! / 10)}0s`)!;
      expect(col, tech.id).toBeGreaterThanOrEqual(era.col);
      expect(col, tech.id).toBeLessThan(era.col + era.cols);
    }
  });

  it('puts robots, and only robots, in the robot rows', () => {
    for (const t of TECHS) {
      const inRow = t.lane === 'Research robots' || t.lane === 'Commercial robots';
      expect(inRow, t.id).toBe(t.status === 'robot');
    }
  });

  it('has every picture it refers to, with a credit', () => {
    for (const t of TECHS) {
      if (!t.image) continue;
      for (const src of [t.image.src, t.image.thumb]) {
        if (src) expect(existsSync(`public${src}`), src).toBe(true);
      }
      expect(t.image.credit && t.image.license && t.image.alt, t.id).toBeTruthy();
    }
  });

  it('never needs something from a later year', () => {
    const year = new Map(TECHS.map((t) => [t.id, t.year ?? Infinity]));
    const early = TECHS.flatMap((t) =>
      sources(t).filter((id) => year.get(id)! > year.get(t.id)!).map((id) => `${t.id} needs ${id}`),
    );
    expect(early).toEqual([]);
  });

  it('gives a robot only what it used, not the methods of what came before', () => {
    const has = (robot: string, tech: string) => history(robot, byId).has(tech);
    expect(has('legged', 'bigdog')).toBe(true);
    expect(has('legged', 'hydraulics')).toBe(false);
    expect(has('bigdog', 'zmp')).toBe(false);
    expect(has('car', 'slam')).toBe(false);
    expect(has('picker', 'cnn')).toBe(false);
    expect(history(GOAL, byId).has('playback')).toBe(true);
  });

  it('rejects cycles', () => {
    const base = { lane: 'Control', about: '' } as const;
    expect(() =>
      layout([
        { ...base, id: 'a', name: 'a', needs: ['b'] },
        { ...base, id: 'b', name: 'b', needs: ['a'] },
      ]),
    ).toThrow(/Cycle/);
  });
});
