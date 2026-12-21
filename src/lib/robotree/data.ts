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
}

export const GOAL = 'robot';

interface Ladder {
  id: string;
  name: string;
  question: string;
  about: string;
  /** Oldest first. A milestone without a year hasn't been reached. */
  milestones: { name: string; year?: number; needs: string[] }[];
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
      { name: 'Plans in a simple room', year: 1969, needs: ['search'] },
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
      { name: 'Finds a path on a map', year: 1969, needs: ['search'] },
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
      { name: 'Finds itself on a map', year: 1999, needs: ['filters'] },
      { name: 'Needs no map to start', year: 2007, needs: ['slam'] },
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
    about,
  })),
);

// Milestones along the way: real robots, unlocked by the capabilities they needed. A commercial
// robot also needs the research robot it grew out of, if there was one.
const ROBOTS: Tech[] = [
  // First shown working, mostly in labs and competitions.
  { id: 'shakey', name: 'Shakey', type: 'Reasoning mobile robot', lane: 'Research robots', year: 1969, needs: ['taskplan-1', 'motionplan-1'], status: 'robot', about: 'Shakey could look at a room, plan a route and carry it out. A* search was invented for it.' },
  { id: 'asimo', name: 'ASIMO', type: 'Walking humanoid', lane: 'Research robots', year: 2000, needs: ['locomotion-1'], status: 'robot', about: 'ASIMO walked smoothly on two legs by planning its balance ahead of each step.' },
  { id: 'stanley', name: 'Stanley', type: 'Driverless desert racer', lane: 'Research robots', year: 2005, needs: ['localization-1', 'mapping-1', 'motionplan-1'], status: 'robot', about: 'Stanley won the DARPA Grand Challenge by driving itself across the desert.' },
  { id: 'bigdog', name: 'BigDog', type: 'Rough-terrain walker', lane: 'Research robots', year: 2005, needs: ['locomotion-2'], status: 'robot', about: 'BigDog carried loads over hills, mud and snow, and kept its feet when kicked.' },
  { id: 'labdrone', name: 'Self-navigating drone', lane: 'Research robots', year: 2010, needs: ['localization-2', 'mapping-1', 'motionplan-1'], status: 'robot', about: 'Small lab drones that mapped a building while flying through it, without GPS.' },
  { id: 'picker', name: 'Amazon Picking Challenge', type: 'Bin-picking arm', lane: 'Research robots', year: 2015, needs: ['manipulation-2', 'objects-2'], status: 'robot', about: 'Vision became good enough to pick mixed items out of a bin. The date is that of the first Amazon Picking Challenge.' },
  { id: 'household', name: 'π0', type: 'Household robot', lane: 'Research robots', year: 2024, needs: ['manipulation-3', 'instructions-3', 'generalization-2'], status: 'robot', about: 'A model from Physical Intelligence, run on several robot arms. It folded laundry and cleared tables after learning from demonstrations.' },

  // Sold, or run as a service.
  { id: 'arm', name: 'Unimate', type: 'Industrial arm', lane: 'Commercial robots', year: 1961, needs: ['manipulation-1', 'actuation-1'], status: 'robot', about: 'Unimate went to work at General Motors, repeating taught motions in a workspace arranged around it. It was patented in the 1950s.' },
  { id: 'warehouse', name: 'Kiva', type: 'Warehouse robot', lane: 'Commercial robots', year: 2003, needs: ['motionplan-1', 'localization-1', 'motors'], status: 'robot', about: 'Fleets that carry shelves to people, in buildings laid out for them. The date is the founding of Kiva Systems.' },
  { id: 'cobot', name: 'UR5', type: 'Collaborative arm', lane: 'Commercial robots', year: 2008, needs: ['manipulation-1', 'touch-1', 'actuation-2', 'motionplan-2'], status: 'robot', about: 'An arm that can work next to people without a cage, because it stops when it bumps into something. The date is that of the first Universal Robots arm.' },
  { id: 'vacuum', name: 'Neato XV-11', type: 'Mapping robot vacuum', lane: 'Commercial robots', year: 2010, needs: ['mapping-1', 'localization-2', 'motionplan-1'], status: 'robot', about: 'Cheap laser scanners brought SLAM into the home. Earlier vacuums bounced around by simple rules.' },
  { id: 'drone', name: 'Skydio R1', type: 'Camera drone', lane: 'Commercial robots', year: 2018, needs: ['labdrone', 'mapping-2', 'motionplan-3'], status: 'robot', about: 'Follows a subject while avoiding obstacles, using only cameras. The date is that of the Skydio R1.' },
  { id: 'legged', name: 'Spot', type: 'Legged inspection robot', lane: 'Commercial robots', year: 2019, needs: ['bigdog', 'actuation-2', 'localization-2'], status: 'robot', about: 'Walks stairs and rough ground at industrial sites to take readings. The date is that of the first commercial Spot.' },
  { id: 'pickerpro', name: 'Covariant', type: 'Warehouse picking arm', lane: 'Commercial robots', year: 2020, needs: ['picker', 'generalization-1'], status: 'robot', about: 'Covariant made arms that pick a wide range of items all day in working warehouses. The date is approximate.' },
  { id: 'car', name: 'Waymo One', type: 'Robotaxi', lane: 'Commercial robots', year: 2020, needs: ['stanley', 'localization-2', 'mapping-2', 'objects-2', 'motion-2', 'motionplan-3'], status: 'robot', about: 'Drives with nobody at the wheel in mapped areas. The date is when Waymo opened driverless rides to the public.' },
];

export const TECHS: Tech[] = [
  ...CAPABILITIES,

  // Planning
  { id: 'search', name: 'Graph search', lane: 'Planning', year: 1968, needs: [], about: 'Finds the cheapest path through a graph of states. A* speeds it up with an estimate of the remaining distance.' },
  { id: 'sampling', name: 'Sampling-based planning', lane: 'Planning', year: 1996, needs: ['search', 'dynamics'], about: 'PRM and RRT find paths for arms with many joints by sampling random configurations instead of mapping every obstacle.' },
  { id: 'trajopt', name: 'Trajectory optimization', lane: 'Planning', year: 2009, needs: ['optimal', 'dynamics'], about: 'Improves a whole motion at once, trading off smoothness, effort and distance from obstacles. The date is that of CHOMP.' },
  { id: 'tamp', name: 'Task and motion planning', lane: 'Planning', year: 2011, needs: ['sampling', 'trajopt'], about: 'Chooses the steps and the motions together, because a step that looks fine on paper may be impossible to reach.' },

  // Classical perception
  { id: 'estimation', name: 'Statistical estimation', lane: 'Perception', year: 1805, needs: [], about: 'Combines noisy measurements into a best guess. Least squares and Bayesian inference are the two main tools.' },
  { id: 'camgeo', name: 'Multi-view geometry', lane: 'Perception', year: 1981, needs: [], about: 'How 3D points project into cameras, and how several views of a scene constrain each other.' },
  { id: 'features', name: 'Image features', lane: 'Perception', year: 1999, needs: [], about: 'Finds points that can be recognised again from another viewpoint. SIFT and ORB are designed by hand; SuperPoint is learned.' },
  { id: 'filters', name: 'Kalman and particle filters', lane: 'Perception', year: 1960, needs: ['estimation'], about: 'Track a changing state over time, weighting a motion model against noisy measurements.' },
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
  { id: 'motors', name: 'Electric actuators', lane: 'Hardware', year: 1972, needs: ['feedback'], about: 'Brushless motors with precise torque control. The date is that of field-oriented control, which made smooth torque possible.' },
  { id: 'compliant', name: 'Compliant actuation', lane: 'Hardware', year: 1995, needs: ['motors'], about: 'Joints that give on contact and can sense force, using springs in series with the motor or strong motors with low gearing.' },
  { id: 'hands', name: 'Robot hands', lane: 'Hardware', year: 1982, needs: ['motors', 'dynamics'], about: 'From simple two-finger grippers to hands with enough joints to move an object within the grasp. The date is that of early multi-finger hands.' },
  { id: 'tactile', name: 'Tactile sensors', lane: 'Hardware', year: 2009, needs: [], about: 'Measure contact shape, force and slip at the fingertips. GelSight does it with a camera behind soft gel.' },

  // Control
  { id: 'feedback', name: 'Feedback control', lane: 'Control', year: 1868, needs: [], about: 'Measures the output, compares it with the target and corrects the error. PID, its simplest common form, still runs inside most robot joints.' },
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
