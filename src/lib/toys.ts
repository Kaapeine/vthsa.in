export type Toy = {
  title: string;
  description: string;
  url: string;
  external?: boolean;
  /** When it was added. Dated toys also show under Recents on the home page. */
  date?: Date;
};

// Little web tools I've built for myself. Add a line here for each new toy.
export const toys: Toy[] = [
  {
    title: 'Timer',
    description: 'A skeuomorphic dial timer',
    url: '/toys/timer',
  },
  {
    title: 'Metronome',
    description: 'An analog-style pendulum metronome',
    url: '/toys/metronome',
  },
  {
    title: 'Luck Surface Area',
    description: 'A Monte Carlo sim of how taking small chances compounds',
    url: '/toys/luck-surface-area',
  },
  {
    title: 'Robotics Tech Tree',
    description: 'A Civ-style tech tree of how robots got here, and what is left to unlock',
    url: '/toys/robotics-tech-tree',
    date: new Date('2026-12-21'),
  },
];
