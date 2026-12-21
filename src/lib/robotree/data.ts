// The robotics tech tree, built by working backwards from GOAL. To add a tech,
// add an entry with its year and what it directly needs; its position is computed.
// Nothing may need a tech from a later year.

export const LANES = [
  'Commercial robots',
  'Research robots',
  'Capabilities',
  'Hardware',
  'Control',
  'Planning',
  'Perception',
  'Simulation',
  'Robot learning',
  'Foundation models',
] as const;

export type Lane = (typeof LANES)[number];

export interface TechImage {
  src: string;
  /** Cropped for the card in the tree. Robots only. */
  thumb?: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit: string;
  license: string;
  /** Page the image came from. */
  source: string;
}

export interface Tech {
  id: string;
  name: string;
  /** Left out for the goal, which sits outside the lanes. */
  lane?: Lane;
  /** For robots with a name of their own: what kind of robot it is. */
  type?: string;
  /** Techs with the same track share one row of their lane. */
  track?: string;
  /** Year of an early landmark result, not of widespread use. */
  year?: number;
  /** Ids of the techs this one directly builds on. */
  needs: string[];
  /**
   * capability: a milestone on one of the LADDERS.
   * robot: a real robot, unlocked along the way.
   * frontier: works in demos, still open research. future: doesn't exist yet.
   */
  status?: 'capability' | 'robot' | 'frontier' | 'future';
  /** The question this answers from the robot's point of view. Not shown yet. */
  question?: string;
  about: string;
  /** Longer write-up for the side panel, one string per paragraph. */
  story?: string[];
  /** Where it still breaks down, even though the milestone was reached. */
  stillHard?: string;
  image?: TechImage;
}

export const GOAL = 'robot';

interface Ladder {
  id: string;
  name: string;
  question: string;
  about: string;
  /** Oldest first. A milestone without a year hasn't been reached. */
  milestones: (Pick<Tech, 'name' | 'year' | 'needs' | 'story' | 'stillHard' | 'image'> & { about?: string })[];
}

// What the robot must be able to do, as milestones reached over time. Each
// milestone also needs the one before it. The last one on each ladder feeds the goal.
const LADDERS: Ladder[] = [
  {
    id: 'touch',
    name: 'Touch',
    question: 'How do I sense touch?',
    about: 'Feeling contact, force and slip, so it knows what its hands and body are pressing against.',
    milestones: [
      { name: 'Feels contact force', year: 1985, needs: ['force'] },
      { name: 'Feels shape and slip', year: 2009, needs: ['tactile'] },
      { name: 'Touch as good as a hand', needs: ['hands'] },
    ],
  },
  {
    id: 'actuation',
    name: 'Actuation',
    question: 'How do I move strongly but safely?',
    about: 'Enough force to do useful work, without hurting anyone or breaking itself on impact.',
    milestones: [
      { name: 'Lifts heavy loads accurately', year: 1961, needs: ['feedback'] },
      { name: 'Gives way on contact', year: 1995, needs: ['compliant', 'force'] },
      { name: 'Works safely beside people', needs: [] },
    ],
  },
  {
    id: 'locomotion',
    name: 'Locomotion',
    question: 'How do I move without getting stuck?',
    about: 'Getting through the world on legs, wheels or anything else, without falling over or getting trapped.',
    milestones: [
      { name: 'Walks on flat ground', year: 2000, needs: ['motors', 'optimal', 'dynamics'] },
      { name: 'Handles rough terrain', year: 2005, needs: ['wbc'] },
      { name: 'Learns to walk in simulation', year: 2019, needs: ['deeprl', 'simtoreal'] },
      { name: 'Goes anywhere a person can', needs: [] },
    ],
  },
  {
    id: 'manipulation',
    name: 'Manipulation',
    question: 'How hard should I push or hold?',
    about: 'Grasping, moving and using objects with the right force, from an egg to a heavy door.',
    milestones: [
      { name: 'Repeats fixed motions', year: 1961, needs: ['feedback', 'dynamics'] },
      { name: 'Picks objects by sight', year: 2015, needs: ['detect', 'sampling', 'hands'] },
      { name: 'Learns skills from demos', year: 2023, needs: ['genpolicy'] },
      { name: 'Handles any object', needs: ['vla', 'tactile', 'deeprl', 'simtoreal'] },
    ],
  },
  {
    id: 'taskplan',
    name: 'Task planning',
    question: 'What steps get me to the goal?',
    about: 'Breaking a job into an order of actions that can actually be carried out, and changing it when one fails.',
    milestones: [
      {
        name: 'Plans in a simple room',
        year: 1969,
        needs: ['search'],
        about: 'Given a goal, the robot works out the steps itself, as long as its world is simple enough to describe completely.',
        story: [
          'Shakey kept a description of its world as a list of facts in logic: which room it was in, which doors were open, where the boxes were.',
          'From 1971, a program called STRIPS turned a goal into a plan. Each action was written as a rule: what must be true before it, and what becomes true or stops being true after it. STRIPS then looked for a chain of actions leading from the current facts to the goal.',
          'Many planners still use rules like these. The limit is the simple world: every kind of object and action had to be written down by hand. That worked in a few tidy rooms, but not in a real house.',
        ],
        stillHard: 'Messy places where the robot does not know every object, or where things change while it is planning.',
      },
      { name: 'Plans steps and motions', year: 2011, needs: ['tamp'] },
      { name: 'Plans from plain language', year: 2022, needs: ['llm'] },
      { name: 'Finishes long jobs alone', needs: ['vla'] },
    ],
  },
  {
    id: 'motionplan',
    name: 'Motion planning',
    question: 'How do I avoid hitting things?',
    about: 'Finding a motion that keeps the whole body clear of obstacles, including ones that move.',
    milestones: [
      {
        name: 'Finds a path on a map',
        year: 1969,
        needs: ['search'],
        about: 'Given a map with obstacles on it, the robot finds a short route that doesn\'t hit anything.',
        story: [
          'Shakey mapped obstacles on a grid. A square that was only partly full was split into smaller squares, and so on, until each one was completely empty or completely full. That gave fine detail near obstacles and big squares on open floor.',
          'The project also gave us the visibility graph, shown here. Connect every pair of corners that can see each other in a straight line. The shortest route around the obstacles always runs along those lines.',
          'Both methods turn the floor into a set of points joined by links. Finding a route then means finding the cheapest path through those links, which is what graph search does.',
        ],
        stillHard: 'Maps that are wrong or out of date, and people or objects that move. The route is only as good as the map.',
        image: { src: '/robotree/visibility-graph.png', width: 1124, height: 595, alt: 'Four coloured shapes with straight lines joining every pair of corners that can see each other.', caption: 'A visibility graph: the shapes are obstacles.', credit: 'Lcmp7', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Grafo_de_visibilidad.png' },
      },
      { name: 'Plans for a whole arm', year: 1996, needs: ['sampling'] },
      { name: 'Avoids things at speed', year: 2018, needs: ['trajopt', 'stereo'] },
      { name: 'Moves safely in a crowd', needs: ['forecast'] },
    ],
  },
  {
    id: 'localization',
    name: 'Localization',
    question: 'Where am I?',
    about: 'Where the robot is and how it is moving, relative to its surroundings.',
    milestones: [
      { name: 'Finds itself on a map', year: 1999, needs: ['filters'], story: [
      'The robot already has a map, and has to work out where on it it is. Its wheels tell it roughly how far it has moved, but wheels slip, so that guess gets worse with distance. Its sensors correct it by matching what they see against the map.',
      'The date is that of Monte Carlo localization. The robot keeps thousands of guesses about where it might be. Each time it moves, every guess moves too. Guesses that match what the sensors see are kept and copied, and the rest die out, until they gather around the true position.',
      'Kiva made the problem much easier by changing the building. A sticker on the floor simply tells the robot where it is.',
    ], stillHard: 'Places that look alike, such as long corridors, and places that have changed since the map was made.' },
      {
        name: 'Needs no map to start',
        year: 2007,
        needs: ['slam'],
        stillHard: 'Dark or featureless places, fog and dust, fast flight, and long distances, where small errors add up. This is why drones that fly without GPS work well in some places and not in others.',
      },
      { name: 'Copes with hard scenes', year: 2021, needs: ['learnedslam'] },
      { name: 'Never gets lost', needs: [] },
    ],
  },
  {
    id: 'mapping',
    name: 'Mapping',
    question: "What's around me?",
    about: 'A 3D model of the space around the robot: free space, surfaces and obstacles.',
    milestones: [
      { name: 'Maps a floor in 2D', year: 1999, needs: ['slam'] },
      { name: 'Maps a room in 3D', year: 2011, needs: ['slam', 'stereo'] },
      { name: '3D from a few photos', year: 2023, needs: ['recon3d', 'learneddepth'] },
      { name: 'Maps that know what things are', needs: ['openworld'] },
    ],
  },
  {
    id: 'objects',
    name: 'Objects',
    question: 'What shape is it, and exactly where?',
    about: 'Which objects are there, where each one ends, and its exact position and shape, precisely enough to grasp it.',
    milestones: [
      { name: 'Spots a known object', year: 1999, needs: ['features'] },
      { name: 'Names common objects', year: 2014, needs: ['detect'] },
      { name: 'Finds what you describe', year: 2022, needs: ['openworld'] },
      { name: 'Exact pose of anything', needs: ['pose', 'learneddepth'] },
    ],
  },
  {
    id: 'motion',
    name: 'Prediction',
    question: "What's changing?",
    about: 'What is moving, and where it will go next.',
    milestones: [
      { name: 'Tracks moving things', year: 2016, needs: ['tracking'] },
      { name: 'Predicts traffic', year: 2020, needs: ['forecast'] },
      { name: 'Anticipates people', needs: ['worldmodel'] },
    ],
  },
  {
    id: 'instructions',
    name: 'Instructions',
    question: 'What are you asking me to do?',
    about: 'Understanding a request in plain language, including the parts left unsaid.',
    milestones: [
      { name: 'Follows typed commands', year: 1970, needs: [] },
      { name: 'Takes open-ended requests', year: 2022, needs: ['llm'] },
      { name: 'Acts on what it sees', year: 2023, needs: ['vlm', 'vla'] },
      { name: 'Understands what you meant', needs: [] },
    ],
  },
  {
    id: 'generalization',
    name: 'Generalization',
    question: 'How do I handle something new?',
    about: 'Using broad knowledge of the world in situations it was never trained for.',
    milestones: [
      { name: 'Copes with variation', year: 2017, needs: ['simtoreal', 'synthetic'] },
      { name: 'Same skill, new objects', year: 2023, needs: ['vla', 'pretrained'] },
      { name: 'New task, new place', needs: ['worldmodel'] },
    ],
  },
];

// Milestone ids are the ladder's id and a number from 1, such as 'mapping-2'.
const CAPABILITIES: Tech[] = LADDERS.flatMap(({ id, name, question, about, milestones }) =>
  milestones.map((m, i) => ({
    ...m,
    id: `${id}-${i + 1}`,
    lane: 'Capabilities' as const,
    track: name,
    needs: i > 0 ? [`${id}-${i}`, ...m.needs] : m.needs,
    status: 'capability' as const,
    question,
    about: m.about ?? about,
  })),
);

// Milestones along the way: real robots, unlocked by the capabilities they needed. A commercial
// robot also needs the research robot it grew out of, if there was one.
const ROBOTS: Tech[] = [
  // First shown working, mostly in labs and competitions.
  {
    id: 'shakey',
    name: 'Shakey',
    type: 'Reasoning mobile robot',
    lane: 'Research robots',
    year: 1969,
    needs: ['taskplan-1', 'motionplan-1'],
    status: 'robot',
    about: 'The first mobile robot that could reason about its own actions. It was built at the Stanford Research Institute (SRI) from about 1966 to 1972.',
    story: [
      'Earlier robots had to be told every step. Shakey could be given a goal, such as "push the block off the platform", and work out the steps itself: look around, find a ramp, push it into place, roll up and push the block off.',
      'It managed this in a small world of rooms, doorways and large blocks, using a television camera, a range finder and bump sensors.',
      'The project produced A* search, the STRIPS planner and the modern form of the Hough transform, which finds lines in images. All three outlived the robot.',
      'The team spent a month looking for a good name. Then one of them said, "it shakes like hell and moves around, let\'s just call it Shakey." It is now on display at the Computer History Museum in California.',
    ],
    image: {
      src: '/robotree/shakey.jpg',
      thumb: '/robotree/thumbs/shakey.webp',
      width: 600,
      height: 954,
      alt: 'Shakey, a tall wheeled robot, with labels pointing to its antenna, range finder, television camera, on-board logic, bump detectors and drive wheels.',
      credit: 'SRI International',
      license: 'CC BY-SA 3.0',
      source: 'https://commons.wikimedia.org/wiki/File:SRI_Shakey_with_callouts.jpg',
    },
  },
  { id: 'asimo', name: 'ASIMO', type: 'Walking humanoid', lane: 'Research robots', year: 2000, needs: ['locomotion-1'], status: 'robot', about: 'ASIMO walked smoothly on two legs by planning its balance ahead of each step.', image: { src: '/robotree/asimo.jpg', thumb: '/robotree/thumbs/asimo.webp', width: 960, height: 1279, alt: 'ASIMO, a white humanoid robot with a dark visor, standing on display.', caption: 'ASIMO from 2001.', credit: 'Liauzh', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:ASIMO-2001.jpg' } },
  { id: 'stanley', name: 'Stanley', type: 'Driverless desert racer', lane: 'Research robots', year: 2005, needs: ['localization-1', 'mapping-1', 'motionplan-1'], status: 'robot', about: 'Stanley won the DARPA Grand Challenge by driving itself across the desert.', image: { src: '/robotree/stanley.jpg', thumb: '/robotree/thumbs/stanley.webp', width: 960, height: 625, alt: 'Stanley, a blue off-road car with a row of sensors on its roof.', credit: 'Wikimedia Commons', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Stanley2.JPG' } },
  { id: 'bigdog', name: 'BigDog', type: 'Rough-terrain walker', lane: 'Research robots', year: 2005, needs: ['locomotion-2'], status: 'robot', about: 'BigDog carried loads over hills, mud and snow, and kept its feet when kicked.', image: { src: '/robotree/bigdog.jpg', thumb: '/robotree/thumbs/bigdog.webp', width: 960, height: 707, alt: 'Two four-legged BigDog robots walking across tarmac beside their operator.', credit: 'Lance Cpl. M. L. Meier, U.S. Marine Corps', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Big_dog_military_robots.jpg' } },
  { id: 'labdrone', name: 'Self-navigating drone', lane: 'Research robots', year: 2010, needs: ['localization-2', 'mapping-1', 'motionplan-1'], status: 'robot', about: 'Small lab drones that mapped a building while flying through it, without GPS.' },
  { id: 'picker', name: 'Amazon Picking Challenge', type: 'Bin-picking arm', lane: 'Research robots', year: 2015, needs: ['manipulation-2', 'objects-2'], status: 'robot', about: 'Vision became good enough to pick mixed items out of a bin. The date is that of the first Amazon Picking Challenge.' },
  { id: 'household', name: 'π0', type: 'Household robot', lane: 'Research robots', year: 2024, needs: ['manipulation-3', 'instructions-3', 'generalization-2'], status: 'robot', about: 'A model from Physical Intelligence, run on several robot arms. It folded laundry and cleared tables after learning from demonstrations.' },

  // Sold, or run as a service.
  { id: 'arm', name: 'Unimate', type: 'Industrial arm', lane: 'Commercial robots', year: 1961, needs: ['manipulation-1', 'actuation-1'], status: 'robot', about: 'Unimate went to work at General Motors, repeating taught motions in a workspace arranged around it. It was patented in the 1950s.', image: { src: '/robotree/arm.jpg', thumb: '/robotree/thumbs/arm.webp', width: 960, height: 884, alt: 'A Unimate robot arm pouring coffee into a cup held by a seated woman.', caption: 'Unimate pouring coffee at the Biltmore Hotel, 1967.', credit: 'Frank Q. Brown, Los Angeles Times', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Unimate_pouring_coffee_for_a_woman_at_Biltmore_Hotel,_1967.jpg' } },
  { id: 'warehouse', name: 'Kiva', type: 'Warehouse robot', lane: 'Commercial robots', year: 2003, needs: ['motionplan-1', 'localization-1', 'motors'], status: 'robot', about: 'Fleets that carry shelves to people, in buildings laid out for them. The date is when its three founders came together.', image: { src: '/robotree/warehouse.jpg', thumb: '/robotree/thumbs/warehouse.webp', width: 960, height: 708, alt: 'A flat orange wheeled robot with a round black lifting plate on top.', caption: 'A later Amazon robot. Amazon bought Kiva in 2012.', credit: 'Geni', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Amazon_warehouse_robot_2020.JPG' }, story: [
      'Mick Mountz had worked at Webvan, an online grocer that went bust in 2001. Filling an order there cost three times what the business plan had assumed. He began to wonder how any item in a warehouse could reach any worker at any time, and decided the items had to "walk and talk on their own".',
      'He called his old MIT roommate Peter Wurman, who worked on software for coordinating many agents. Then he got hooked on videos of robot soccer, and a friend told him to meet "this RoboCup guy at Cornell". That was Raffaello D\'Andrea, whose team had won the world championship four times. They planned to talk for half an hour and talked for three. D\'Andrea joined in late 2003.',
      'The robots find their way with stickers. Two-dimensional bar codes sit on the floor in a grid, one metre apart, and a camera under each robot reads them. Each sticker says where the robot is, and how far off centre it appears says how to steer. When Staples moved its robots to the other end of a building, engineers just laid stickers along the hallway between.',
      'To lift a shelf, the robot turns a big screw underneath it. That would spin the shelf too, so the robot rotates the opposite way at exactly the same speed, and the shelf stays still. From outside it looks like a pirouette.',
      'People still did the picking. Items vary too much in size and shape, and D\'Andrea said in 2008 that robot hands couldn\'t yet match human ones. Amazon bought the company in 2012 for about $775 million.',
    ], stillHard: 'Anything outside the grid. The floor is flat, marked and mostly free of people, and grasping the items themselves is a separate problem.' },
  { id: 'cobot', name: 'UR5', type: 'Collaborative arm', lane: 'Commercial robots', year: 2008, needs: ['manipulation-1', 'touch-1', 'actuation-2', 'motionplan-2'], status: 'robot', about: 'An arm that can work next to people without a cage, because it stops when it bumps into something. The date is that of the first Universal Robots arm.', image: { src: '/robotree/cobot.jpg', thumb: '/robotree/thumbs/cobot.webp', width: 960, height: 1975, alt: 'A UR5 arm mounted on a wheeled case with a control tablet.', credit: 'GrowSkills Robotics', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Cobot.jpg' } },
  { id: 'vacuum', name: 'Neato XV-11', type: 'Mapping robot vacuum', lane: 'Commercial robots', year: 2010, needs: ['mapping-1', 'localization-2', 'motionplan-1'], status: 'robot', about: 'Cheap laser scanners brought SLAM into the home. Earlier vacuums bounced around by simple rules.', image: { src: '/robotree/vacuum.jpg', thumb: '/robotree/thumbs/vacuum.webp', width: 960, height: 720, alt: 'A grey Neato XV-11 vacuum with its raised round laser scanner.', credit: 'Autopilot', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Neato_XV-11.jpg' } },
  { id: 'drone', name: 'Skydio R1', type: 'Camera drone', lane: 'Commercial robots', year: 2018, needs: ['labdrone', 'mapping-2', 'motionplan-3'], status: 'robot', about: 'Follows a subject while avoiding obstacles, using only cameras. The date is that of the Skydio R1.', image: { src: '/robotree/drone.jpg', thumb: '/robotree/thumbs/drone.webp', width: 960, height: 638, alt: 'A small four-rotor Skydio drone in flight against a blue sky.', caption: 'A later model, the Skydio X10.', credit: 'Alexander Kubitza, U.S. Navy', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Skydio_X10_in_flight.jpg' } },
  { id: 'legged', name: 'Spot', type: 'Legged inspection robot', lane: 'Commercial robots', year: 2019, needs: ['bigdog', 'actuation-2', 'localization-2'], status: 'robot', about: 'Walks stairs and rough ground at industrial sites to take readings. The date is that of the first commercial Spot.', image: { src: '/robotree/legged.jpg', thumb: '/robotree/thumbs/legged.webp', width: 960, height: 640, alt: 'Spot, a yellow four-legged robot, walking on a forest path.', credit: 'Jonte', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Spot_by_Boston_Dynamics.jpg' } },
  { id: 'pickerpro', name: 'Covariant', type: 'Warehouse picking arm', lane: 'Commercial robots', year: 2020, needs: ['picker', 'generalization-1'], status: 'robot', about: 'Covariant made arms that pick a wide range of items all day in working warehouses. The date is approximate.' },
  { id: 'car', name: 'Waymo One', type: 'Robotaxi', lane: 'Commercial robots', year: 2020, needs: ['stanley', 'localization-2', 'mapping-2', 'objects-2', 'motion-2', 'motionplan-3'], status: 'robot', about: 'Drives with nobody at the wheel in mapped areas. The date is when Waymo opened driverless rides to the public.', image: { src: '/robotree/car.jpg', thumb: '/robotree/thumbs/car.webp', width: 960, height: 519, alt: 'A white Waymo minivan with a sensor dome on its roof, driving on a street.', caption: 'A Waymo minivan in testing, 2017.', credit: 'Dllu', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Waymo_Chrysler_Pacifica_in_Los_Altos,_2017.jpg' } },
];

export const TECHS: Tech[] = [
  ...CAPABILITIES,

  // Planning
  {
    id: 'search',
    name: 'Graph search',
    lane: 'Planning',
    year: 1968,
    needs: [],
    about: 'Finds the cheapest route through a graph, which is a set of points joined by links that each have a cost.',
    story: [
      'Dijkstra\'s algorithm, from 1959, spreads out from the start until it reaches the goal. It always finds the cheapest route, but it explores in every direction, including away from the goal.',
      'A* adds an estimate. For each point it takes g, the cost of getting there so far, and h, an estimate of the cost still to go. It always explores the point with the lowest f = g + h next, so it leans towards the goal.',
      'As long as h never overestimates, the route it finds is guaranteed to be the cheapest. Straight-line distance is a common choice for h, because no route can be shorter than that.',
      'Peter Hart, Nils Nilsson and Bertram Raphael invented A* for Shakey and published it in 1968, after the most prestigious journals of the day had rejected the paper. The Curiosity rover on Mars uses a descendant of it.',
    ],
    image: { src: '/robotree/astar.gif', width: 210, height: 210, alt: 'Animation of A* spreading across a grid from one corner and finding a path around an obstacle to the other.', caption: 'A* finding its way around an obstacle.', credit: 'Subh83', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Astar_progress_animation.gif' },
  },
  { id: 'sampling', name: 'Sampling-based planning', lane: 'Planning', year: 1996, needs: ['search', 'dynamics'], about: 'PRM and RRT find paths for arms with many joints by sampling random configurations instead of mapping every obstacle.' },
  { id: 'trajopt', name: 'Trajectory optimization', lane: 'Planning', year: 2009, needs: ['optimal', 'dynamics'], about: 'Improves a whole motion at once, trading off smoothness, effort and distance from obstacles. The date is that of CHOMP.' },
  { id: 'tamp', name: 'Task and motion planning', lane: 'Planning', year: 2011, needs: ['sampling', 'trajopt'], about: 'Chooses the steps and the motions together, because a step that looks fine on paper may be impossible to reach.' },

  // Classical perception
  { id: 'estimation', name: 'Statistical estimation', lane: 'Perception', year: 1805, needs: [], about: 'Combines noisy measurements into a best guess. Least squares and Bayesian inference are the two main tools.', story: [
      'Every measurement is a little wrong. Estimation asks which answer best explains all of them together.',
      'Least squares picks the answer that makes the sum of the squared errors as small as possible. Adrien-Marie Legendre published it in 1805, for working out the orbits of comets. Carl Friedrich Gauss then said he had been using it since 1795, which started a famous argument over who came first.',
      'Bayesian inference starts from what you believed before, called the prior, and updates it with each measurement according to how likely that measurement would be. The result is a probability for every possible answer, not just one best guess.',
    ] },
  { id: 'camgeo', name: 'Multi-view geometry', lane: 'Perception', year: 1981, needs: [], about: 'How 3D points project into cameras, and how several views of a scene constrain each other.' },
  { id: 'features', name: 'Image features', lane: 'Perception', year: 1999, needs: [], about: 'Finds points that can be recognised again from another viewpoint. SIFT and ORB are designed by hand; SuperPoint is learned.' },
  { id: 'filters', name: 'Kalman and particle filters', lane: 'Perception', year: 1960, needs: ['estimation'], about: 'Track a changing state over time, weighting a motion model against noisy measurements.', story: [
      'Both filters repeat two steps. Predict: use the last estimate and the motion to guess the new state. Update: correct that guess with a new measurement. The more certain of the two counts for more.',
      'The Kalman filter, published by Rudolf Kálmán in 1960, stores the estimate as a mean, which is the best guess, and a covariance, which says how uncertain it is. It is the best possible estimator when the system is linear and the noise is Gaussian. A version for nonlinear systems helped navigate the Apollo spacecraft to the Moon.',
      'A particle filter, from 1993, stores many separate guesses instead. It can hold several possibilities at once, such as being in one of two identical corridors, which a single mean cannot. The cost is more computation.',
    ] },
  { id: 'slam', name: 'SLAM and odometry', lane: 'Perception', year: 1986, needs: ['filters', 'camgeo'], about: 'Tracks the robot while mapping its surroundings, using cameras, LiDAR and inertial sensors. Modern systems optimise a graph of constraints.' },
  { id: 'stereo', name: 'Stereo matching', lane: 'Perception', year: 2005, needs: ['camgeo'], about: 'Gets depth by matching pixels between two cameras. The date is that of semi-global matching, still widely used.' },

  // Learned perception
  { id: 'cnn', name: 'Deep visual recognition', lane: 'Perception', year: 2012, needs: ['backprop'], about: 'Networks learn visual features from data. AlexNet made this the default approach.' },
  { id: 'detect', name: 'Detection and segmentation', lane: 'Perception', year: 2014, needs: ['cnn'], about: 'Finds, labels and outlines objects from a fixed list of categories, as in R-CNN and its successors.' },
  { id: 'openworld', name: 'Open-world recognition', lane: 'Perception', year: 2022, needs: ['pretrained', 'detect'], about: 'Finds or outlines things outside any fixed list, from a phrase or a click. Grounding DINO and Segment Anything are examples.' },
  { id: 'learneddepth', name: 'Learned depth', lane: 'Perception', year: 2017, needs: ['stereo', 'cnn', 'synthetic'], status: 'frontier', about: 'Predicts depth from one or two cameras. FoundationStereo combines learned stereo matching with a single-image depth prior to work on new scenes.' },
  { id: 'pose', name: '6D object pose', lane: 'Perception', year: 2017, needs: ['camgeo', 'cnn', 'synthetic'], status: 'frontier', about: 'Finds the position and rotation of an object. Classical methods match a CAD model; FoundationPose handles unseen objects from a CAD model or a few reference images.' },
  { id: 'recon3d', name: 'Learned 3D reconstruction', lane: 'Perception', year: 2020, needs: ['camgeo', 'transformer'], status: 'frontier', about: 'Networks that represent or predict 3D scenes from images, from NeRF to feed-forward models such as DUSt3R and VGGT.' },
  { id: 'learnedslam', name: 'Learned SLAM', lane: 'Perception', year: 2021, needs: ['slam', 'features', 'cnn'], status: 'frontier', about: 'Replaces hand-designed matching with networks while keeping geometric optimisation, as in DROID-SLAM.' },
  { id: 'tracking', name: 'Tracking', lane: 'Perception', year: 2016, needs: ['filters', 'detect'], about: 'Follows objects or points through a video, from Kalman filters over detections to learned trackers such as CoTracker and SAM 2.' },
  { id: 'forecast', name: 'Motion forecasting', lane: 'Perception', year: 2020, needs: ['tracking', 'transformer'], status: 'frontier', about: 'Predicts where people and vehicles will go next. Most of the work so far comes from self-driving.' },

  // Hardware
  { id: 'motors', name: 'Electric actuators', lane: 'Hardware', year: 1972, needs: ['feedback'], about: 'Brushless motors with precise torque control. The date is that of field-oriented control, which made smooth torque possible.', story: [
      'In a brushless motor, permanent magnets sit on the part that turns, and coils sit on the part that stays still. Electronics switch the current between the coils to keep pulling the magnets round. There are no brushes rubbing, so there is less to wear out.',
      'Field-oriented control measures the angle of the rotor and splits the current into two parts: one that produces torque, and one that only strengthens or weakens the magnetic field. Controlling them separately makes torque nearly proportional to a single current, so it can be set smoothly and precisely.',
      'Kiva shows that the motor doesn\'t have to be the best one. Its engineers bought ordinary motors and gearboxes, and let the control software make up for the differences between them.',
    ] },
  { id: 'compliant', name: 'Compliant actuation', lane: 'Hardware', year: 1995, needs: ['motors'], about: 'Joints that give on contact and can sense force, using springs in series with the motor or strong motors with low gearing.' },
  { id: 'hands', name: 'Robot hands', lane: 'Hardware', year: 1982, needs: ['motors', 'dynamics'], about: 'From simple two-finger grippers to hands with enough joints to move an object within the grasp. The date is that of early multi-finger hands.' },
  { id: 'tactile', name: 'Tactile sensors', lane: 'Hardware', year: 2009, needs: [], about: 'Measure contact shape, force and slip at the fingertips. GelSight does it with a camera behind soft gel.' },

  // Control
  { id: 'feedback', name: 'Feedback control', lane: 'Control', year: 1868, needs: [], about: 'Measures the output, compares it with the target and corrects the error. PID, its simplest common form, still runs inside most robot joints.', story: [
      'Steam engines had feedback before there was a theory for it. In a governor, two heavy balls spin with the engine. If it runs too fast, they swing outwards and close the steam valve. If it slows, they drop and open it.',
      'Some governors made the engine\'s speed swing up and down instead of settling. In 1868 James Clerk Maxwell worked out why, in a paper called On Governors, by asking when a small disturbance dies away and when it grows. The date is that of his paper.',
      'PID control adds up three corrections: one proportional to the error now, one to the error built up over time (its integral), and one to how fast it is changing (its derivative).',
      'Kiva robots use feedback to stay on their grid. If a floor sticker appears off to one side, the robot steers back towards its centre.',
    ], image: { src: '/robotree/governor.png', width: 960, height: 798, alt: 'Engraving of two heavy balls hanging from a spinning shaft, linked by a lever to a valve in a steam pipe.', caption: 'A governor (left) linked to the steam valve (right).', credit: 'R. Routledge', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Centrifugal_governor.png' } },
  { id: 'dynamics', name: 'Kinematics and dynamics', lane: 'Control', year: 1955, needs: [], about: 'The equations linking joint angles to hand position, and joint torques to motion.' },
  { id: 'optimal', name: 'Optimal and predictive control', lane: 'Control', year: 1960, needs: ['feedback'], about: 'Chooses actions by minimising a cost. LQR solves the linear case; model predictive control re-solves a short horizon at every step.' },
  { id: 'force', name: 'Force and impedance control', lane: 'Control', year: 1985, needs: ['feedback', 'dynamics'], about: 'Controls how the robot responds to contact, for example by acting like a spring, instead of only tracking positions.' },
  { id: 'wbc', name: 'Whole-body control', lane: 'Control', year: 2005, needs: ['optimal', 'force'], about: 'Coordinates every joint at once to satisfy ranked goals: keep balance, then reach, then hold a good posture.' },

  // Robot learning
  { id: 'rl', name: 'Reinforcement learning', lane: 'Robot learning', year: 1989, needs: [], about: 'Learns behaviour from reward by trial and error. The date is that of Q-learning.' },
  { id: 'deeprl', name: 'Deep reinforcement learning', lane: 'Robot learning', year: 2013, needs: ['rl', 'backprop'], question: 'What can I learn by trying?', about: 'Uses neural networks as the policy or value function, so it scales to images and many joints. PPO is the usual choice in simulation.' },
  { id: 'imitation', name: 'Imitation learning', lane: 'Robot learning', year: 1988, needs: ['backprop'], question: 'What can I learn by watching?', about: 'Trains a policy to copy demonstrations, often recorded by teleoperating the robot.' },
  { id: 'genpolicy', name: 'Generative policies', lane: 'Robot learning', year: 2023, needs: ['imitation', 'transformer'], status: 'frontier', about: 'Predict whole chunks of action and cope with several equally good ways to do a task. Diffusion Policy and ACT are examples.' },

  // Simulation
  { id: 'physics', name: 'Physics simulation', lane: 'Simulation', year: 2012, needs: ['dynamics'], question: 'How do I practice cheaply?', about: 'Simulates jointed bodies in contact, now with thousands of robots in parallel on one GPU. MuJoCo and Isaac Sim are common choices.' },
  { id: 'simtoreal', name: 'Sim-to-real transfer', lane: 'Simulation', year: 2017, needs: ['physics'], status: 'frontier', question: 'Will it work in the real world?', about: 'Makes policies trained in simulation work on hardware, for example by randomising the physics. Works well for walking, less so for contact-rich manipulation.' },

  // Foundation models
  { id: 'llm', name: 'Large language models', lane: 'Foundation models', year: 2020, needs: ['transformer'], about: 'Trained on huge amounts of text, they bring common sense and can break a request into steps. The date is that of GPT-3.' },
  { id: 'vlm', name: 'Vision-language models', lane: 'Foundation models', year: 2022, needs: ['llm', 'pretrained'], about: 'Language models that can also see, so they can answer questions about a scene or point to what a request refers to.' },
  { id: 'robotdata', name: 'Cross-robot datasets', lane: 'Foundation models', year: 2023, needs: ['imitation'], about: 'Demonstrations pooled from many robots and labs, as in Open X-Embodiment, so one model can learn from all of them.' },
  { id: 'vla', name: 'Vision-language-action models', lane: 'Foundation models', year: 2023, needs: ['vlm', 'genpolicy', 'robotdata'], status: 'frontier', about: 'One model that takes camera images and an instruction and outputs robot actions, merging perception, planning and control. RT-2 was an early example.' },
  { id: 'worldmodel', name: 'World models', lane: 'Foundation models', year: 2018, needs: ['deeprl', 'transformer'], status: 'frontier', about: 'Learned simulators that predict what happens next, so a robot can plan or practise in imagination.' },

  // Shared foundations
  { id: 'backprop', name: 'Backpropagation', lane: 'Robot learning', year: 1986, needs: [], about: 'Computes how each weight in a neural network affects the error, which makes training deep networks practical.' },
  { id: 'transformer', name: 'Transformers', lane: 'Foundation models', year: 2017, needs: ['backprop'], about: 'A network built on attention that scales well with data and handles text and images as tokens.' },
  { id: 'pretrained', name: 'Pretrained vision models', lane: 'Foundation models', year: 2021, needs: ['transformer', 'cnn'], about: 'General-purpose image features learned from huge datasets. CLIP links images to text; DINO needs no labels at all.' },
  { id: 'synthetic', name: 'Synthetic training data', lane: 'Simulation', year: 2017, needs: ['cnn'], about: 'Rendered images with perfect labels, varied or realistic enough that models carry over to real cameras.' },

  ...ROBOTS,
  { id: GOAL, name: 'General-purpose robot', needs: LADDERS.map((l) => `${l.id}-${l.milestones.length}`), status: 'future', about: 'Ask for a job in plain language and it does it, in a place it has never seen.' },
];
