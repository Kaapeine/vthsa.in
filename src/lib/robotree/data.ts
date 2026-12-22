// The robotics tech tree, built by working backwards from GOAL. To add a tech,
// add an entry with its year and what it directly needs; its position is computed.
// Nothing may need a tech from a later year.

export const LANES = [
  'Commercial robots',
  'Research robots',
  'Abilities',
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
  /** Cropped for the card in the tree. Robots and capabilities only. */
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
  /**
   * Ids of the techniques this one builds on. For a capability, the method of
   * the result its date comes from; robots add their own methods through `uses`.
   */
  needs: string[];
  /**
   * Robots only: each capability it has, with the techniques it reached it by.
   * Different robots can reach the same capability in different ways.
   */
  uses?: Record<string, string[]>;
  /** Ids of what came before it on its ladder or in its family, whether or not it uses the same techniques. */
  after?: string[];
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
  /** Ideas only: landmark algorithms, shown under the card. */
  algorithms?: Algorithm[];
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
// milestone comes after the one before it, but may be reached by a different
// method. The last one on each ladder feeds the goal.
const LADDERS: Ladder[] = [
  {
    id: 'touch',
    name: 'Touch',
    question: 'How do I sense touch?',
    about: 'Feeling contact, force and slip, so it knows what its hands and body are pressing against.',
    milestones: [
      { name: 'Feels contact force', year: 1985, needs: ['force'], image: { src: '/robotree/touch-1.jpg', thumb: '/robotree/thumbs/touch-1.webp', width: 960, height: 480, alt: 'NASA\'s Curiosity rover on Mars, pressing its drill against the ground at the end of its arm.', caption: 'Curiosity pressing its drill against Mars in 2017, measuring the push with a force sensor in its arm.', credit: 'NASA/JPL-Caltech', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:PIA22063-MarsCuriosityRover-DrillingTests-20171017.jpg' } },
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
      { name: 'Lifts heavy loads accurately', year: 1961, needs: ['hydraulics'],
        about: 'A robot moves something heavy to an exact place on its own. The date is when Unimate started work; machines with a person at the controls lifted far more, long before.',
        story: [
          'Strength came first. In the 1800s, steam and hydraulic machines already lifted loads that no team of people could, but someone had to watch and steer.',
          'Accuracy came from feedback. In the 1860s the steamship Great Eastern got a steering engine that compared the angle of the rudder with the angle asked for, and kept pushing until they matched. Machines that correct themselves like this are called servos.',
          'Unimate put the two together with a memory. Oil under pressure moved the arm, sensors measured each joint, and the arm corrected itself until it reached the stored position. At General Motors it took hot castings out of a die-casting machine, a dangerous job for people.',
        ],
        stillHard: 'Being strong and light at once. Factory arms usually weigh many times more than they can lift, which is one reason they are bolted to the floor.',
        image: { src: '/robotree/actuation-1.jpg', thumb: '/robotree/thumbs/actuation-1.webp', width: 400, height: 400, alt: 'An orange robot arm reaching into a glowing die-casting machine.', caption: 'A modern arm unloading a die-casting machine, the same kind of job Unimate started with.', credit: 'KUKA Roboter GmbH, Bachmann', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Automation_of_foundry_with_robot.jpg' } },
      { name: 'Gives way on contact', year: 1995, needs: ['compliant', 'force'], image: { src: '/robotree/actuation-2.jpg', thumb: '/robotree/thumbs/actuation-2.webp', width: 948, height: 762, alt: 'Baxter, a red two-armed robot with a screen for a face.', caption: 'Baxter, whose joints have springs in them.', credit: 'Salammbo31', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Baxter_1.jpg' } },
      { name: 'Works safely beside people', needs: [] },
    ],
  },
  {
    id: 'locomotion',
    name: 'Locomotion',
    question: 'How do I move without getting stuck?',
    about: 'Getting through the world on legs, wheels or anything else, without falling over or getting trapped.',
    milestones: [
      { name: 'Walks on flat ground', year: 2000, needs: ['motors', 'zmp'], image: { src: '/robotree/locomotion-1.jpg', thumb: '/robotree/thumbs/locomotion-1.webp', width: 960, height: 1845, alt: 'P2, a tall white Honda humanoid with a dark visor.', caption: 'Honda\'s P2 from 1996, an ancestor of ASIMO.', credit: 'Morio', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Honda_P2_front_Honda_Collection_Hall.jpg' } },
      { name: 'Handles rough terrain', year: 2005, needs: ['footplacement', 'force'], image: { src: '/robotree/locomotion-2.jpg', thumb: '/robotree/thumbs/locomotion-2.webp', width: 462, height: 553, alt: 'BigDog, a four-legged robot carrying backpacks across grass.', caption: 'BigDog carrying packs.', credit: 'DARPA', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Bio-inspired_Big_Dog_quadruped_robot_is_being_developed_as_a_mule_that_can_traverse_difficult_terrain.tiff' } },
      { name: 'Learns to walk in simulation', year: 2019, needs: ['deeprl', 'simtoreal'], image: { src: '/robotree/locomotion-3.jpg', thumb: '/robotree/thumbs/locomotion-3.webp', width: 960, height: 640, alt: 'ANYmal, a red four-legged robot walking through an electrical substation.', caption: 'ANYmal D, from the family of robots used in the 2019 work.', credit: 'Cvoellmy', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Anymal-robot-inspection-power-grid.jpg' } },
      { name: 'Goes anywhere a person can', needs: ['wbc'] },
    ],
  },
  {
    id: 'manipulation',
    name: 'Manipulation',
    question: 'How hard should I push or hold?',
    about: 'Grasping, moving and using objects with the right force, from an egg to a heavy door.',
    milestones: [
      { name: 'Repeats fixed motions', year: 1961, needs: ['playback'],
        about: 'Does the same job the same way, thousands of times, with nobody steering. The date is when Unimate started work.',
        story: [
          'The arm doesn\'t need to know where anything is. A person shows it the positions once, and it only has to get back to them. The rest of the work cell is arranged to suit it: parts arrive in fixtures that hold them in the same place every time.',
          'Getting back to a taught position is much easier than reaching one worked out from a drawing. The arm stores what its own joint sensors read, so small errors in the lengths of its links or the bend of its joints are the same every time and cancel out. Makers list repeatability, how closely the arm returns to the same point, and it is usually far better than its accuracy at reaching a new one.',
        ],
        stillHard: 'Changing the job. Each new part means teaching the positions again and rebuilding the fixtures, which is why these arms pay off on long runs of the same product, such as car bodies.',
        image: { src: '/robotree/manipulation-1.jpg', thumb: '/robotree/thumbs/manipulation-1.webp', width: 960, height: 720, alt: 'A yellow six-axis FANUC robot arm welding in a factory.', caption: 'A FANUC welding arm.', credit: 'Phasmatisnox', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:FANUC_6-axis_welding_robots.jpg' } },
      { name: 'Picks objects by sight', year: 2015, needs: ['suction', 'depthcam', 'estimation', 'feedback'], image: { src: '/robotree/manipulation-2.jpg', thumb: '/robotree/thumbs/manipulation-2.webp', width: 960, height: 1114, alt: 'PR2, a two-armed robot, reaching for cups on a table.', caption: 'Willow Garage\'s PR2.', credit: 'Willow Garage', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:PR2_Tabletop.jpg' } },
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
        image: { src: '/robotree/visibility-graph.png', thumb: '/robotree/thumbs/motionplan-1.webp', width: 1124, height: 595, alt: 'Four coloured shapes with straight lines joining every pair of corners that can see each other.', caption: 'A visibility graph: the shapes are obstacles.', credit: 'Lcmp7', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Grafo_de_visibilidad.png' },
      },
      { name: 'Plans for a whole arm', year: 1996, needs: ['sampling'], image: { src: '/robotree/motionplan-2.jpg', thumb: '/robotree/thumbs/motionplan-2.webp', width: 472, height: 470, alt: 'Blue polygons with thin lines linking random points in the space between them.', caption: 'A probabilistic roadmap: random points joined wherever the way is clear.', credit: 'Eric O. Scott', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:PRM_with_Ob-maps.gif' } },
      { name: 'Avoids things at speed', year: 2018, needs: ['trajopt'] },
      { name: 'Moves safely in a crowd', needs: ['forecast'] },
    ],
  },
  {
    id: 'localization',
    name: 'Localization',
    question: 'Where am I?',
    about: 'Where the robot is and how it is moving, relative to its surroundings.',
    milestones: [
      { name: 'Finds itself on a map', year: 1999, needs: ['filters'], image: { src: '/robotree/localization-1.jpg', thumb: '/robotree/thumbs/localization-1.webp', width: 960, height: 600, alt: 'A cartoon robot in a corridor, looking at a door.', caption: 'A robot that sees a door knows it must be beside one of the doors on its map.', credit: 'Daniel Lu', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Corridorbot_door.png' }, story: [
      'The robot already has a map, and has to work out where on it it is. Its wheels tell it roughly how far it has moved, but wheels slip, so that guess gets worse with distance. Its sensors correct it by matching what they see against the map.',
      'The date is that of Monte Carlo localization. The robot keeps thousands of guesses about where it might be. Each time it moves, every guess moves too. Guesses that match what the sensors see are kept and copied, and the rest die out, until they gather around the true position.',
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
      { name: 'Maps obstacles nearby', year: 1985, needs: ['occgrid'] },
      { name: 'Maps a floor in 2D', year: 1999, needs: ['slam', 'occgrid'], image: { src: '/robotree/mapping-2.jpg', thumb: '/robotree/thumbs/mapping-2.webp', width: 960, height: 640, alt: 'A laptop showing a floor plan drawn by a robot.', caption: 'A map made by a rescue robot at the 2010 RoboCup German Open.', credit: 'Mike1024', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:RoboCup_Rescue_arena_map_generated_by_robot_Hector_from_Darmstadt_at_2010_German_open.jpg' } },
      { name: 'Maps a room in 3D', year: 2011, needs: ['slam', 'stereo'], image: { src: '/robotree/mapping-3.jpg', thumb: '/robotree/thumbs/mapping-3.webp', width: 960, height: 540, alt: 'A street intersection drawn in purple and orange laser points.', caption: 'A San Francisco intersection, from 18 seconds of laser scans.', credit: 'Daniel L. Lu', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Ouster_OS1-64_lidar_point_cloud_of_intersection_of_Folsom_and_Dore_St,_San_Francisco.png' } },
      { name: '3D from a few photos', year: 2023, needs: ['recon3d', 'learneddepth'], image: { src: '/robotree/mapping-4.jpg', thumb: '/robotree/thumbs/mapping-4.webp', width: 960, height: 576, alt: 'A collapsed tiled roof among trees, shown inside a 3D viewer.', caption: 'A collapsed building rebuilt in 3D with Gaussian splatting.', credit: 'Jurdein', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:3dgs_viewer_QIBWA66MsC.jpg' } },
      { name: 'Maps that know what things are', needs: ['openworld'] },
    ],
  },
  {
    id: 'objects',
    name: 'Objects',
    question: 'What shape is it, and exactly where?',
    about: 'Which objects are there, where each one ends, and its exact position and shape, precisely enough to grasp it.',
    milestones: [
      { name: 'Spots a known object', year: 1999, needs: ['features'], image: { src: '/robotree/objects-1.jpg', thumb: '/robotree/thumbs/objects-1.webp', width: 600, height: 600, alt: 'A church photo with small marks on its distinctive points.', caption: 'SIFT features found on a photo.', credit: 'Lukas Mach', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Sift_keypoints_filtering.jpg' } },
      { name: 'Names common objects', year: 2014, needs: ['detect'], image: { src: '/robotree/objects-2.jpg', thumb: '/robotree/thumbs/objects-2.webp', width: 960, height: 617, alt: 'A desk with coloured boxes drawn around a laptop, chair, bag and other objects.', caption: 'Objects found by a neural network.', credit: 'MTheiler', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Detected-with-YOLO--Schreibtisch-mit-Objekten.jpg' } },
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
      { name: 'Tracks moving things', year: 2016, needs: ['tracking'], image: { src: '/robotree/motion-1.jpg', thumb: '/robotree/thumbs/motion-1.webp', width: 960, height: 636, alt: 'A dark floor plan with labelled boxes and trails for each person.', caption: 'People being followed through an airport by laser scanners.', credit: 'Saxotango', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:People_Tracking_with_LiDAR_in_Airport_Passport_Control.jpg' } },
      { name: 'Predicts traffic', year: 2020, needs: ['forecast'], image: { src: '/robotree/motion-2.jpg', thumb: '/robotree/thumbs/motion-2.webp', width: 960, height: 638, alt: 'A small white Google self-driving car at an intersection.', caption: 'A Google self-driving car, before the project became Waymo.', credit: 'Grendelkhan', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Google_driverless_car_at_intersection.gk.jpg' } },
      { name: 'Anticipates people', needs: ['worldmodel'] },
    ],
  },
  {
    id: 'instructions',
    name: 'Instructions',
    question: 'What are you asking me to do?',
    about: 'Understanding a request in plain language, including the parts left unsaid.',
    milestones: [
      { name: 'Follows typed commands', year: 1970, needs: [], image: { src: '/robotree/instructions-1.jpg', thumb: '/robotree/thumbs/instructions-1.webp', width: 500, height: 402, alt: 'Two engineers at a room-sized PDP-6 computer.', caption: 'The PDP-6, the kind of computer that ran SHRDLU, which moved simulated blocks on typed command.', credit: 'Computer History Museum', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Dec_pdp-6.lg.jpg' } },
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
      { name: 'Copes with variation', year: 2017, needs: ['simtoreal', 'synthetic'], image: { src: '/robotree/generalization-1.jpg', thumb: '/robotree/thumbs/generalization-1.webp', width: 960, height: 1440, alt: 'A black robot hand holding a light bulb.', caption: 'The Shadow Hand. OpenAI trained one in simulation to turn a block in its fingers.', credit: 'Richard Greenhill and Hugo Elias, Shadow Robot Company', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Shadow_Hand_Bulb_large.jpg' } },
      { name: 'Same skill, new objects', year: 2023, needs: ['vla', 'pretrained'] },
      { name: 'New task, new place', needs: ['worldmodel'] },
    ],
  },
];

export interface Algorithm {
  name: string;
  /** For the small pill in the tree. */
  short?: string;
  year: number;
  about: string;
}

// Landmark algorithms of each idea, shown under its card. Keyed by idea id.
const ALGORITHMS: Record<string, Algorithm[]> = {
  tactile: [
    { name: 'Photometric stereo', short: 'Photometric', year: 1980, about: 'Robert Woodham. Photographs of a surface lit from several directions give the slope at every pixel, and from that its shape. GelSight applies it to a soft gel pressed against an object.' },
  ],
  feedback: [
    { name: 'PID control', short: 'PID', year: 1922, about: 'Nicolas Minorsky worked it out from watching helmsmen steer ships. It adds up three corrections: one proportional to the error now, one to the error built up over time (its integral), and one to how fast it is changing (its derivative).' },
  ],
  zmp: [
    { name: 'Linear inverted pendulum', short: 'LIPM', year: 1991, about: 'Shuuji Kajita. Treats the robot as a mass on a massless leg held at a fixed height, which turns the balance equations into simple linear ones.' },
    { name: 'Preview control of the ZMP', short: 'ZMP preview', year: 2003, about: 'Shuuji Kajita and colleagues. Looks ahead at the next footsteps and moves the body early, the way a person leans before stepping.' },
  ],
  optimal: [
    { name: 'Convex model predictive control', short: 'Convex MPC', year: 2018, about: 'Jared Di Carlo and colleagues, for the MIT Cheetah 3. Treats the body as a single block and solves for foot forces over the next half second, many times a second.' },
  ],
  deeprl: [
    { name: 'Proximal policy optimization (PPO)', short: 'PPO', year: 2017, about: 'John Schulman and colleagues. A reinforcement learning method that only lets the policy change a little at each update, which makes training stable.' },
  ],
  dynamics: [
    { name: 'Denavit–Hartenberg parameters', short: 'DH parameters', year: 1955, about: 'Jacques Denavit and Richard Hartenberg. Four numbers per joint describe how each link sits relative to the one before, so the hand\'s position follows from the joint angles.' },
    { name: 'Closed-form inverse kinematics', short: 'Inverse kinematics', year: 1968, about: 'Donald Pieper. For arms whose last three joints meet at one point, the joint angles for a given hand pose can be solved exactly instead of searched for.' },
  ],
  estimation: [
    { name: 'RANSAC', year: 1981, about: 'Martin Fischler and Robert Bolles. Fits a shape, such as a plane, by trying many random small samples and keeping the fit most points agree with. Good for finding shelf walls and boxes in depth images.' },
  ],
  hands: [
    { name: 'Grasp quality metric', short: 'Grasp quality', year: 1992, about: 'Carlo Ferrari and John Canny. Scores a grasp by the smallest push from any direction that would break it.' },
  ],
  genpolicy: [
    { name: 'Diffusion Policy', year: 2023, about: 'Cheng Chi and colleagues. Generates actions the way image generators make pictures, starting from noise and refining it, so it can represent several good ways of doing a task.' },
  ],
  markers: [
    { name: 'Perspective-n-Point (PnP)', short: 'PnP', year: 1841, about: 'Given points whose real positions are known and where they appear in the picture, finds where the camera is and which way it points. A square marker\'s four corners are enough. Johann Grunert solved it for three points in 1841; Martin Fischler and Robert Bolles gave the general problem its name in 1981.' },
  ],
  search: [
    { name: 'Dijkstra\'s algorithm', short: 'Dijkstra', year: 1959, about: 'Edsger Dijkstra. Finds the cheapest path in a graph by always expanding the closest point not yet settled.' },
    { name: 'A*', year: 1968, about: 'Peter Hart, Nils Nilsson and Bertram Raphael, for Shakey. Dijkstra\'s algorithm guided by an estimate of the distance still to go.' },
  ],
  tamp: [
    { name: 'Hierarchical planning in the now', short: 'HPN', year: 2011, about: 'Leslie Kaelbling and Tomás Lozano-Pérez. Plans abstractly, commits only to the first step, and fills in the details, including motions, as it goes.' },
  ],
  llm: [
    { name: 'SayCan', year: 2022, about: 'A language model proposes the next step, and a learned value says how likely the robot is to manage it right now. The step with the best combined score is chosen.' },
    { name: 'Code as Policies', year: 2022, about: 'A language model writes a short program that calls the robot\'s perception and motion functions.' },
  ],
  sampling: [
    { name: 'Probabilistic roadmap (PRM)', short: 'PRM', year: 1996, about: 'Lydia Kavraki and colleagues. Sample random arm poses that don\'t collide, link nearby ones when the motion between them is clear, then search the resulting graph.' },
    { name: 'Rapidly-exploring random tree (RRT)', short: 'RRT', year: 1998, about: 'Steven LaValle. Grows a tree from the start towards random points, which makes it spread quickly into unexplored space.' },
  ],
  trajopt: [
    { name: 'CHOMP', year: 2009, about: 'Nathan Ratliff and colleagues. Starts from a rough path and pushes it away from obstacles and towards smoothness by gradient descent.' },
    { name: 'TrajOpt', year: 2013, about: 'John Schulman and colleagues. Solves a sequence of simpler optimization problems, with collision checks along the whole motion, not just at points.' },
  ],
  filters: [
    { name: 'EKF localization', short: 'EKF', year: 1991, about: 'John Leonard and Hugh Durrant-Whyte. A Kalman filter, linearised at each step, tracks the pose by matching sensed features to known landmarks.' },
    { name: 'Monte Carlo localization', short: 'MCL', year: 1999, about: 'Frank Dellaert, Dieter Fox, Wolfram Burgard and Sebastian Thrun. A particle filter: thousands of guesses of the pose, kept or dropped by how well they explain the sensor readings.' },
  ],
  slam: [
    { name: 'EKF-SLAM', year: 1986, about: 'Randall Smith, Matthew Self and Peter Cheeseman. One Kalman filter estimates the robot and every landmark together, including how their errors are related.' },
    { name: 'Iterative closest point (ICP)', short: 'ICP', year: 1992, about: 'Paul Besl and Neil McKay. Aligns two scans by repeatedly pairing each point with its nearest neighbour and moving one scan to fit.' },
    { name: 'ORB-SLAM', year: 2015, about: 'Raúl Mur-Artal and colleagues. A complete visual SLAM system with fast features, relocalisation and loop closing.' },
  ],
  learnedslam: [
    { name: 'DROID-SLAM', year: 2021, about: 'Zachary Teed and Jia Deng. A network predicts how pixels move between frames, and geometric optimisation turns that into poses and depth.' },
  ],
  recon3d: [
    { name: 'Neural radiance fields (NeRF)', short: 'NeRF', year: 2020, about: 'Ben Mildenhall and colleagues. A network learns the colour and density at every point in space from photos, then renders new views.' },
    { name: '3D Gaussian splatting', short: 'Gaussian splats', year: 2023, about: 'Bernhard Kerbl and colleagues. The scene is millions of small coloured blobs, fitted to the photos, which renders much faster than NeRF.' },
  ],
  features: [
    { name: 'SIFT', year: 1999, about: 'David Lowe. Finds distinctive points and describes each by the pattern of edges around it, so they can be matched despite changes in size, angle and lighting.' },
  ],
  detect: [
    { name: 'R-CNN', year: 2014, about: 'Ross Girshick and colleagues. Proposes candidate boxes, then a network decides what, if anything, is in each one.' },
    { name: 'YOLO', year: 2016, about: 'Joseph Redmon and colleagues. Predicts every box and label in a single pass over the image, fast enough for video.' },
  ],
  pretrained: [
    { name: 'CLIP', year: 2021, about: 'Alec Radford and colleagues. Learns to match images with their captions from the web, so it can recognise things described in words.' },
  ],
  openworld: [
    { name: 'Segment Anything', short: 'SAM', year: 2023, about: 'Alexander Kirillov and colleagues. Outlines whatever is clicked or boxed, trained on over a billion masks.' },
    { name: 'Grounding DINO', year: 2023, about: 'Shilong Liu and colleagues. Draws boxes around whatever a phrase describes.' },
  ],
  tracking: [
    { name: 'SORT', year: 2016, about: 'Alex Bewley and colleagues. A Kalman filter per object plus the Hungarian algorithm: simple, and fast enough to track in real time.' },
  ],
  forecast: [
    { name: 'MultiPath', year: 2019, about: 'Yuning Chai and colleagues at Waymo. Predicts several possible futures for each road user, each with a probability.' },
    { name: 'VectorNet', year: 2020, about: 'Jiyang Gao and colleagues at Waymo. Represents lanes and road users as lines and lets a graph network relate them.' },
  ],
  vlm: [
    { name: 'PaLM-E', year: 2023, about: 'Danny Driess and colleagues. Feeds camera images and robot state into a language model as if they were words.' },
  ],
  vla: [
    { name: 'RT-2', year: 2023, about: 'Anthony Brohan and colleagues. A vision-language model fine-tuned to output robot actions as text tokens.' },
  ],
};

// Milestone ids are the ladder's id and a number from 1, such as 'mapping-2'.
const CAPABILITIES: Tech[] = LADDERS.flatMap(({ id, name, question, about, milestones }) =>
  milestones.map((m, i) => ({
    ...m,
    id: `${id}-${i + 1}`,
    lane: 'Abilities' as const,
    track: name,
    after: i > 0 ? [`${id}-${i}`] : [],
    status: 'capability' as const,
    question,
    about: m.about ?? about,
  })),
);

// Milestones along the way: real robots. `uses` and `needs` list only what each one is known to
// have used, which is often simpler than the state of the art. `after` is the robot it grew out of.
const ROBOTS: Tech[] = [
  // First shown working, mostly in labs and competitions.
  {
    id: 'shakey',
    name: 'Shakey',
    type: 'Reasoning mobile robot',
    lane: 'Research robots',
    year: 1969,
    needs: [], uses: { 'taskplan-1': ['search'], 'motionplan-1': ['search'] }, status: 'robot',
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
  { id: 'asimo', name: 'ASIMO', type: 'Walking humanoid', lane: 'Research robots', year: 2000, needs: [], uses: { 'locomotion-1': ['motors', 'zmp'] }, status: 'robot', about: 'ASIMO walked smoothly on two legs by planning its balance ahead of each step.', image: { src: '/robotree/asimo.jpg', thumb: '/robotree/thumbs/asimo.webp', width: 960, height: 1279, alt: 'ASIMO, a white humanoid robot with a dark visor, standing on display.', caption: 'ASIMO from 2001.', credit: 'Liauzh', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:ASIMO-2001.jpg' } },
  { id: 'stanley', name: 'Stanley', type: 'Driverless desert racer', lane: 'Research robots', year: 2005, needs: ['gps', 'filters', 'optimal', 'lidar'], uses: { 'mapping-1': ['occgrid'] }, status: 'robot', about: 'Stanley won the DARPA Grand Challenge by driving itself across the desert.', image: { src: '/robotree/stanley.jpg', thumb: '/robotree/thumbs/stanley.webp', width: 960, height: 625, alt: 'Stanley, a blue off-road car with a row of sensors on its roof.', credit: 'Wikimedia Commons', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Stanley2.JPG' } },
  { id: 'bigdog', name: 'BigDog', type: 'Rough-terrain walker', lane: 'Research robots', year: 2005, needs: [], uses: { 'locomotion-2': ['footplacement', 'force', 'hydraulics'] }, status: 'robot', about: 'BigDog carried loads over hills, mud and snow, and kept its feet when kicked.', image: { src: '/robotree/bigdog.jpg', thumb: '/robotree/thumbs/bigdog.webp', width: 960, height: 707, alt: 'Two four-legged BigDog robots walking across tarmac beside their operator.', credit: 'Lance Cpl. M. L. Meier, U.S. Marine Corps', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Big_dog_military_robots.jpg' } },
  { id: 'labdrone', name: 'Self-navigating drone', lane: 'Research robots', year: 2010, needs: ['optimal'], uses: { 'localization-2': ['slam', 'lidar'], 'mapping-2': ['slam', 'occgrid', 'lidar'], 'motionplan-1': ['search'] }, status: 'robot', about: 'Small lab drones that mapped a building while flying through it, without GPS.' },
  { id: 'picker', name: 'Amazon Picking Challenge', type: 'Bin-picking arm', lane: 'Research robots', year: 2015, needs: [], uses: { 'manipulation-2': ['suction', 'depthcam', 'estimation', 'feedback'] }, status: 'robot', about: 'Vision became good enough to pick mixed items out of a bin. The date is that of the first Amazon Picking Challenge.' },
  { id: 'household', name: 'π0', type: 'Household robot', lane: 'Research robots', year: 2024, needs: [], uses: { 'manipulation-3': ['genpolicy'], 'instructions-3': ['vla'], 'generalization-2': ['vla', 'pretrained'] }, status: 'robot', about: 'A model from Physical Intelligence, run on several robot arms. It folded laundry and cleared tables after learning from demonstrations.' },

  { id: 'atlas', name: 'Atlas', type: 'Disaster-response humanoid', lane: 'Research robots', year: 2013, needs: ['hydraulics', 'lidar', 'stereo'], uses: { 'locomotion-2': ['wbc'] }, status: 'robot', about: 'A hydraulic humanoid from Boston Dynamics, given to teams in the DARPA Robotics Challenge. The teams wrote their own software; MIT\'s solved for every joint\'s torque about once a millisecond, balancing walking, reaching and posture together.', image: { src: '/robotree/atlas.jpg', thumb: '/robotree/thumbs/atlas.webp', width: 960, height: 1322, alt: 'Atlas, a tall dark humanoid robot with exposed hydraulic lines and a sensor head.', caption: 'Atlas as delivered to DARPA Robotics Challenge teams in 2013.', credit: 'DARPA', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Atlas_frontview_2013.jpg' } },
  { id: 'figure', name: 'Figure 02 with Helix', type: 'Humanoid with a VLA', lane: 'Research robots', year: 2025, needs: ['hands'], uses: { 'instructions-3': ['vla'], 'generalization-2': ['vla', 'pretrained'] }, status: 'robot', about: 'A slow vision-language model understands the scene and the request, and a fast policy turns that into motions of the arms, hands and fingers 200 times a second. Two robots running it put away groceries they had never seen.' },

  { id: 'curiosity', name: 'Curiosity', type: 'Mars rover', lane: 'Research robots', year: 2012, needs: ['stereo'], uses: { 'localization-2': ['slam'], 'mapping-1': ['occgrid'] }, status: 'robot', about: 'Mars has no GPS and a radio delay of many minutes, so the rover drives itself between commands. Stereo cameras build a small map of nearby rocks and slopes, and visual odometry tracks features from one stereo pair to the next to measure how far it really moved when its wheels slip. Spirit and Opportunity were the first to do this on another planet, in 2004.', image: { src: '/robotree/curiosity.jpg', thumb: '/robotree/thumbs/curiosity.webp', width: 960, height: 960, alt: 'The Curiosity rover on reddish Martian ground, photographed by its own arm camera.', caption: 'A self-portrait from 2012, stitched from photos taken by a camera on its arm.', credit: 'NASA/JPL-Caltech/Malin Space Science Systems', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:PIA16239_High-Resolution_Self-Portrait_by_Curiosity_Rover_Arm_Camera_square.jpg' } },
  { id: 'cheetah', name: 'MIT Cheetah 3', type: 'Research quadruped', lane: 'Research robots', year: 2018, needs: ['proprio'], uses: { 'locomotion-2': ['optimal'] }, status: 'robot', about: 'Climbs stairs and keeps its balance when kicked, without cameras. Its motors double as force sensors, and a simplified model of its body lets it re-plan the force under each foot many times a second.' },
  // Sold, or run as a service.
  { id: 'arm', name: 'Unimate', type: 'Industrial arm', lane: 'Commercial robots', year: 1961, needs: [], uses: { 'manipulation-1': ['playback'], 'actuation-1': ['hydraulics'] }, status: 'robot', about: 'Unimate went to work at General Motors, repeating taught motions in a workspace arranged around it. It was patented in the 1950s.', story: [
      'Its first job was lifting hot metal parts out of a die-casting machine, work that was dangerous for people. A worker taught it by moving the gripper through the job, and it recorded each position on a rotating magnetic drum. When it played the job back, the drum drove valves on a hydraulic arm running at about 70 times atmospheric pressure. It had no cameras and no sense of touch. Every part had to be in exactly the same place every time.',
    ], image: { src: '/robotree/arm.jpg', thumb: '/robotree/thumbs/arm.webp', width: 960, height: 884, alt: 'A Unimate robot arm pouring coffee into a cup held by a seated woman.', caption: 'Unimate pouring coffee at the Biltmore Hotel, 1967.', credit: 'Frank Q. Brown, Los Angeles Times', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Unimate_pouring_coffee_for_a_woman_at_Biltmore_Hotel,_1967.jpg' } },
  { id: 'warehouse', name: 'Kiva', type: 'Warehouse robot', lane: 'Commercial robots', year: 2003, needs: ['markers', 'feedback'], uses: { 'motionplan-1': ['search'] }, status: 'robot', about: 'Fleets that carry shelves to people, in buildings laid out for them. The date is when its three founders came together.', image: { src: '/robotree/warehouse.jpg', thumb: '/robotree/thumbs/warehouse.webp', width: 960, height: 708, alt: 'A flat orange wheeled robot with a round black lifting plate on top.', caption: 'A later Amazon robot. Amazon bought Kiva in 2012.', credit: 'Geni', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Amazon_warehouse_robot_2020.JPG' }, story: [
      'Mick Mountz had worked at Webvan, an online grocer that went bust in 2001. Filling an order there cost three times what the business plan had assumed. He began to wonder how any item in a warehouse could reach any worker at any time, and decided the items had to "walk and talk on their own".',
      'He called his old MIT roommate Peter Wurman, who worked on software for coordinating many agents. Then he got hooked on videos of robot soccer, and a friend told him to meet "this RoboCup guy at Cornell". That was Raffaello D\'Andrea, whose team had won the world championship four times. They planned to talk for half an hour and talked for three. D\'Andrea joined in late 2003.',
      'The robots find their way with stickers. Two-dimensional bar codes sit on the floor in a grid, one metre apart, and a camera under each robot reads them. Each sticker says where the robot is, and how far off centre it appears says how to steer. Between stickers it goes by how far its wheels have turned, which is called dead reckoning. Routes across the grid come from ordinary A*, the algorithm invented for Shakey. When Staples moved its robots to the other end of a building, engineers just laid stickers along the hallway between.',
      'Feedback keeps each robot on its grid. If a floor sticker appears off to one side, the robot steers back towards its centre. That let Kiva use ordinary motors and gearboxes, because the control software made up for their differences.',
      'To lift a shelf, the robot turns a big screw underneath it. That would spin the shelf too, so the robot rotates the opposite way at exactly the same speed, and the shelf stays still. From outside it looks like a pirouette.',
      'People still did the picking. Items vary too much in size and shape, and D\'Andrea said in 2008 that robot hands couldn\'t yet match human ones. Amazon bought the company in 2012 for about $775 million.',
    ], stillHard: 'Anything outside the grid. The floor is flat, marked and mostly free of people, and grasping the items themselves is a separate problem.' },
  { id: 'cobot', name: 'UR5', type: 'Collaborative arm', lane: 'Commercial robots', year: 2008, needs: ['collision'], uses: { 'manipulation-1': ['playback'] }, after: ['arm'], status: 'robot', about: 'An arm that can work next to people without a cage, because it stops when it bumps into something. The date is that of the first Universal Robots arm.', image: { src: '/robotree/cobot.jpg', thumb: '/robotree/thumbs/cobot.webp', width: 960, height: 1975, alt: 'A UR5 arm mounted on a wheeled case with a control tablet.', credit: 'GrowSkills Robotics', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Cobot.jpg' } },
  { id: 'roomba', name: 'Roomba', type: 'Robot vacuum', lane: 'Commercial robots', year: 2002, needs: ['reactive'], status: 'robot', about: 'Cleaned floors with no map at all. It starts in a spiral, then drives straight until its bumper hits something, turns to a new direction, and sometimes follows a wall. Enough passes cover most of the room. The date is its launch.', image: { src: '/robotree/roomba.jpg', thumb: '/robotree/thumbs/roomba.webp', width: 800, height: 737, alt: 'A first-generation Roomba, a round grey robot vacuum with a black bumper.', caption: 'The first Roomba.', credit: 'Larry D. Moore', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Roomba_original.jpg' } },
  { id: 'vacuum', name: 'Neato XV-11', type: 'Mapping robot vacuum', lane: 'Commercial robots', year: 2010, needs: [], uses: { 'mapping-2': ['slam', 'occgrid', 'lidar'], 'localization-2': ['slam'], 'motionplan-1': ['search'] }, after: ['roomba'], status: 'robot', about: 'Cheap laser scanners brought SLAM into the home. Earlier vacuums bounced around by simple rules.', image: { src: '/robotree/vacuum.jpg', thumb: '/robotree/thumbs/vacuum.webp', width: 960, height: 720, alt: 'A grey Neato XV-11 vacuum with its raised round laser scanner.', credit: 'Autopilot', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Neato_XV-11.jpg' } },
  { id: 'drone', name: 'Skydio R1', type: 'Camera drone', lane: 'Commercial robots', year: 2018, needs: [], uses: { 'localization-2': ['slam', 'camgeo'], 'mapping-3': ['slam', 'stereo'], 'motionplan-3': ['trajopt'], 'motion-1': ['tracking'] }, after: ['labdrone'], status: 'robot', about: 'Follows a subject while avoiding obstacles, using only cameras. The date is that of the Skydio R1.', image: { src: '/robotree/drone.jpg', thumb: '/robotree/thumbs/drone.webp', width: 960, height: 638, alt: 'A small four-rotor Skydio drone in flight against a blue sky.', caption: 'A later model, the Skydio X10.', credit: 'Alexander Kubitza, U.S. Navy', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Skydio_X10_in_flight.jpg' } },
  { id: 'legged', name: 'Spot', type: 'Legged inspection robot', lane: 'Commercial robots', year: 2019, needs: ['stereo'], uses: { 'locomotion-2': ['optimal', 'motors'], 'localization-1': ['markers'] }, after: ['bigdog'], status: 'robot', about: 'Walks stairs and rough ground at industrial sites to take readings. The date is that of the first commercial Spot.', image: { src: '/robotree/legged.jpg', thumb: '/robotree/thumbs/legged.webp', width: 960, height: 640, alt: 'Spot, a yellow four-legged robot, walking on a forest path.', credit: 'Jonte', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Spot_by_Boston_Dynamics.jpg' } },
  { id: 'pickerpro', name: 'Covariant', type: 'Warehouse picking arm', lane: 'Commercial robots', year: 2020, needs: [], uses: { 'manipulation-2': ['suction', 'cnn', 'imitation', 'deeprl'], 'generalization-1': ['simtoreal'] }, status: 'robot', about: 'Covariant made arms that pick a wide range of items all day in working warehouses. The date is approximate.' },
  { id: 'car', name: 'Waymo One', type: 'Robotaxi', lane: 'Commercial robots', year: 2020, needs: [], uses: { 'localization-1': ['lidar'], 'objects-2': ['detect'], 'motion-1': ['tracking'], 'motion-2': ['forecast'], 'motionplan-3': ['trajopt'] }, after: ['stanley'], status: 'robot', about: 'Drives with nobody at the wheel in mapped areas. The date is when Waymo opened driverless rides to the public.', image: { src: '/robotree/car.jpg', thumb: '/robotree/thumbs/car.webp', width: 960, height: 519, alt: 'A white Waymo minivan with a sensor dome on its roof, driving on a street.', caption: 'A Waymo minivan in testing, 2017.', credit: 'Dllu', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Waymo_Chrysler_Pacifica_in_Los_Altos,_2017.jpg' } },
  { id: 'digit', name: 'Digit', type: 'Warehouse humanoid', lane: 'Commercial robots', year: 2024, needs: ['motors'], uses: { 'locomotion-3': ['deeprl', 'simtoreal'] }, status: 'robot', about: 'Moves totes in warehouses, under the first robots-as-a-service deal for a humanoid. Its walking is trained in simulation with reinforcement learning. The date is that of the GXO deployment.' },
  { id: 'g1', name: 'Unitree G1', type: 'Low-cost humanoid', lane: 'Commercial robots', year: 2024, needs: ['motors'], uses: { 'locomotion-3': ['deeprl', 'simtoreal'] }, status: 'robot', about: 'A small humanoid that listed for $16,000 at launch, a fraction of earlier ones. Its walking comes from policies trained in simulation, and Unitree publishes its training code.', image: { src: '/robotree/g1.jpg', thumb: '/robotree/thumbs/g1.webp', width: 960, height: 1618, alt: 'A grey Unitree G1 humanoid with a glowing blue face band, standing in a crowd.', credit: 'Sayanesy', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Unitree_G1.jpg' } },
  { id: 'davinci', name: 'da Vinci', type: 'Surgical robot', lane: 'Commercial robots', year: 2000, needs: ['teleop', 'motors'], after: ['arm'], status: 'robot', about: 'Makes no decisions of its own. A surgeon at a console moves the controls, and the arms copy them inside the patient, scaled down and with hand tremor filtered out. The date is its FDA clearance.', image: { src: '/robotree/davinci.jpg', thumb: '/robotree/thumbs/davinci.webp', width: 960, height: 640, alt: 'The arms of a da Vinci surgical robot over a draped training dummy, with the surgeon\'s console behind.', credit: 'Cmglee', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Science_Festival_2015_da_Vinci.jpg' } },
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
    image: { src: '/robotree/astar.gif', thumb: '/robotree/thumbs/search.webp', width: 210, height: 210, alt: 'Animation of A* spreading across a grid from one corner and finding a path around an obstacle to the other.', caption: 'A* finding its way around an obstacle.', credit: 'Subh83', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Astar_progress_animation.gif' },
  },
  { id: 'sampling', name: 'Sampling-based planning', lane: 'Planning', year: 1996, needs: ['search', 'dynamics'], about: 'PRM and RRT find paths for arms with many joints by sampling random configurations instead of mapping every obstacle.' },
  { id: 'trajopt', name: 'Trajectory optimization', lane: 'Planning', year: 2009, needs: ['optimal', 'dynamics'], about: 'Improves a whole motion at once, trading off smoothness, effort and distance from obstacles. The date is that of CHOMP.' },
  { id: 'tamp', name: 'Task and motion planning', lane: 'Planning', year: 2011, needs: ['sampling', 'trajopt'], about: 'Chooses the steps and the motions together, because a step that looks fine on paper may be impossible to reach.' },

  // Classical perception
  { id: 'estimation', name: 'Statistical estimation', lane: 'Perception', year: 1805, needs: [], about: 'Combines noisy measurements into a best guess. Least squares and Bayesian inference are the two main tools.', story: [
      'Every measurement is a little wrong. Estimation asks which answer best explains all of them together.',
      'Least squares picks the answer that makes the sum of the squared errors as small as possible. Adrien-Marie Legendre published it in 1805, for working out the orbits of comets. Carl Friedrich Gauss then said he had been using it since 1795, which started a famous argument over who came first.',
      'Gauss had the best story. The dwarf planet Ceres was found in January 1801 and lost behind the Sun after only a few weeks of sightings. From those few positions, Gauss worked out its orbit and said where it would reappear, and astronomers found it there at the end of that year. In 1809 he showed that least squares gives the most likely answer when errors follow the bell curve, now called the normal or Gaussian distribution.',
      'Bayesian inference starts from what you believed before, called the prior, and updates it with each measurement according to how likely that measurement would be. The result is a probability for every possible answer, not just one best guess. Thomas Bayes\'s essay on it was published in 1763, after his death, and Pierre-Simon Laplace worked out the general rule on his own in 1774.',
      'The two meet when errors follow the bell curve: the most probable answer under Bayes is then the least squares answer, with each measurement weighted by how much it can be trusted. The Kalman filter rests on exactly this.',
    ], image: { src: '/robotree/estimation.jpg', thumb: '/robotree/thumbs/estimation.webp', width: 960, height: 531, alt: 'A printed table of dates and angles in old German type, headed with Piazzi\'s name and 1 January 1801.', caption: 'Piazzi\'s sightings of Ceres, January to February 1801, as printed in September 1801. Gauss worked out its orbit from these.', credit: 'Franz Xaver von Zach, Monatliche Correspondenz', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Ceres-Beobachtung_von_Piazzi.png' } },
  { id: 'markers', name: 'Printed markers', lane: 'Perception', year: 1999, needs: [], about: 'Patterns made to be easy for a camera to read, placed where the robot will look. The date is that of ARToolKit, which made them popular.', story: [
      'A marker does two jobs. Its code says which marker it is, and where it appears in the picture says how the camera is placed relative to it.',
      'If you already know where each marker is, reading one tells the robot where it is. It needs no map of walls and furniture to match against, and small errors do not build up, because every new marker gives a fresh fix.',
      'Kiva put one every metre on the warehouse floor. Changing the building was simpler than making the robot understand it.',
    ], stillHard: 'It only works where someone has put markers, and they have to stay clean and in place.',
    image: { src: '/robotree/markers.png', thumb: '/robotree/thumbs/markers.webp', width: 960, height: 686, alt: 'A black and white chessboard with a small square ArUco marker in each white square.', caption: 'A ChArUco board, used to calibrate cameras. Each marker says which square it is in, and the chessboard corners give exact positions.', credit: 'Made with OpenCV for this page', license: 'Public domain', source: 'https://docs.opencv.org/4.x/df/d4a/tutorial_charuco_detection.html' } },
  { id: 'camgeo', name: 'Multi-view geometry', lane: 'Perception', year: 1981, needs: [], about: 'How 3D points project into cameras, and how several views of a scene constrain each other.' },
  { id: 'features', name: 'Image features', lane: 'Perception', year: 1999, needs: [], about: 'Finds points that can be recognised again from another viewpoint. SIFT and ORB are designed by hand; SuperPoint is learned.' },
  { id: 'filters', name: 'Kalman and particle filters', lane: 'Perception', year: 1960, needs: ['estimation'], about: 'Track a changing state over time, weighting a motion model against noisy measurements.', story: [
      'Both filters repeat two steps. Predict: use the last estimate and the motion to guess the new state. Update: correct that guess with a new measurement. The more certain of the two counts for more.',
      'The Kalman filter, published by Rudolf Kálmán in 1960, stores the estimate as a mean, which is the best guess, and a covariance, which says how uncertain it is. It is the best possible estimator when the system is linear and the noise is Gaussian. A version for nonlinear systems helped navigate the Apollo spacecraft to the Moon.',
      'A particle filter, from 1993, stores many separate guesses instead. It can hold several possibilities at once, such as being in one of two identical corridors, which a single mean cannot. The cost is more computation.',
    ] },
  { id: 'occgrid', name: 'Occupancy grids', lane: 'Perception', year: 1985, needs: ['estimation'], about: 'Divides the ground into small squares and estimates from sensor readings whether each one is blocked, free or unknown.' },
  { id: 'gps', name: 'Satellite positioning', lane: 'Perception', year: 1995, needs: [], about: 'Works out a position on Earth from the timing of satellite signals. The date is when GPS became fully operational.' },
  { id: 'slam', name: 'SLAM and odometry', lane: 'Perception', year: 1986, needs: ['filters'], about: 'Tracks the robot while mapping its surroundings, using cameras, LiDAR and inertial sensors. Modern systems optimise a graph of constraints.' },
  { id: 'stereo', name: 'Stereo matching', lane: 'Perception', year: 2005, needs: ['camgeo'], about: 'Gets depth by matching pixels between two cameras. The date is that of semi-global matching, still widely used.' },

  // Learned perception
  { id: 'cnn', name: 'Deep visual recognition', lane: 'Perception', year: 2012, needs: ['backprop'], about: 'Networks learn visual features from data. AlexNet made this the default approach.' },
  { id: 'detect', name: 'Detection and segmentation', lane: 'Perception', year: 2014, needs: ['cnn'], about: 'Finds, labels and outlines objects from a fixed list of categories, as in R-CNN and its successors.' },
  { id: 'openworld', name: 'Open-world recognition', lane: 'Perception', year: 2022, needs: ['pretrained', 'detect'], about: 'Finds or outlines things outside any fixed list, from a phrase or a click. Grounding DINO and Segment Anything are examples.' },
  { id: 'learneddepth', name: 'Learned depth', lane: 'Perception', year: 2017, needs: ['stereo', 'cnn', 'synthetic'], status: 'frontier', about: 'Predicts depth from one or two cameras. FoundationStereo combines learned stereo matching with a single-image depth prior to work on new scenes.' },
  { id: 'pose', name: '6D object pose', lane: 'Perception', year: 2017, needs: ['camgeo', 'cnn', 'synthetic'], status: 'frontier', about: 'Finds the position and rotation of an object. Classical methods match a CAD model; FoundationPose handles unseen objects from a CAD model or a few reference images.' },
  { id: 'recon3d', name: 'Learned 3D reconstruction', lane: 'Perception', year: 2020, needs: ['camgeo', 'transformer'], status: 'frontier', about: 'Networks that represent or predict 3D scenes from images, from NeRF to feed-forward models such as DUSt3R and VGGT.' },
  { id: 'learnedslam', name: 'Learned SLAM', lane: 'Perception', year: 2021, needs: ['slam', 'camgeo', 'features', 'cnn'], status: 'frontier', about: 'Replaces hand-designed matching with networks while keeping geometric optimisation, as in DROID-SLAM.' },
  { id: 'tracking', name: 'Tracking', lane: 'Perception', year: 2016, needs: ['filters', 'detect'], about: 'Follows objects or points through a video, from Kalman filters over detections to learned trackers such as CoTracker and SAM 2.' },
  { id: 'forecast', name: 'Motion forecasting', lane: 'Perception', year: 2020, needs: ['tracking', 'transformer'], status: 'frontier', about: 'Predicts where people and vehicles will go next. Most of the work so far comes from self-driving.' },

  // Hardware
  { id: 'hydraulics', name: 'Hydraulic actuators', lane: 'Hardware', year: 1951, needs: ['feedback'], about: 'Oil under high pressure pushes a piston, and a fast valve controls the flow. They are very strong for their size. The date is that of the Moog servo valve.', story: [
      'A pump raises the oil to a high pressure, and the pressure is the same throughout the oil. The force on a piston is that pressure times the piston\'s area. Unimate ran at about 6.9 megapascals; at that pressure a piston 5 cm across pushes with about 13.5 kilonewtons, the weight of 1.4 tonnes.',
      'The hard part is control. William Moog\'s servo valve, made for aircraft and missiles, lets a small electric current steer the flow of oil quickly and precisely. That made hydraulic power something an electronic controller could position.',
      'Oil leaks, the pumps are loud, and they need constant upkeep. Factory arms moved to electric motors from the 1970s, starting with ASEA\'s all-electric IRB 6 in 1974. Hydraulics came back in legged robots such as BigDog and Atlas, which needed a lot of force from light limbs, until Boston Dynamics made Atlas electric in 2024.',
    ], image: { src: '/robotree/hydraulics.png', thumb: '/robotree/thumbs/hydraulics.webp', width: 960, height: 720, alt: 'Diagram of two oil-filled cylinders joined by a pipe. A rod pushes down a small piston on the left, and a larger piston on the right lifts a weight.', caption: 'The same pressure acts on both pistons, so the larger one pushes harder.', credit: '電工石火', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Hydraulic_Cylinder.svg' } },
  { id: 'suction', name: 'Suction grippers', lane: 'Hardware', year: 1654, needs: [], about: 'A cup and a vacuum pump. It only needs one good patch of surface, so there are no fingers to place. The date is that of Otto von Guericke\'s vacuum demonstration in Magdeburg, where teams of horses could not pull apart two emptied half-spheres.', story: [
      'The cup doesn\'t pull; the air outside pushes. Pump the air out of the cup and the atmosphere presses on it with about 101 kilopascals, the weight of 10 tonnes on every square metre. The holding force is the difference in pressure times the area of the cup. A cup 3 cm across holds at most about 70 newtons, the weight of 7 kg, and real grippers, which pump out only part of the air, hold less.',
    ], image: { src: '/robotree/suction.jpg', thumb: '/robotree/thumbs/suction.webp', width: 960, height: 773, alt: 'Engraving of two teams of horses pulling in opposite directions on a sealed metal sphere, with the two half-spheres drawn above.', caption: 'Guericke\'s half-spheres and the horses that failed to separate them.', credit: 'Gaspar Schott', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Magdeburg.jpg' } },
  { id: 'lidar', name: 'Laser scanners', lane: 'Hardware', year: 1996, needs: [], about: 'Sweep a laser beam around and measure the distance to whatever it hits. The date is that of the SICK LMS 200 series, once common on research robots.' },
  { id: 'depthcam', name: 'Depth cameras', lane: 'Hardware', year: 2010, needs: [], about: 'Give a distance for every pixel as well as a colour. The date is that of the Microsoft Kinect, which made them cheap.' },
  { id: 'motors', name: 'Electric actuators', lane: 'Hardware', year: 1972, needs: ['feedback'], about: 'Brushless motors with precise torque control. The date is that of field-oriented control, which made smooth torque possible.', story: [
      'In a brushless motor, permanent magnets sit on the part that turns, and coils sit on the part that stays still. Electronics switch the current between the coils to keep pulling the magnets round. There are no brushes rubbing, so there is less to wear out.',
      'Field-oriented control measures the angle of the rotor and splits the current into two parts: one that produces torque, and one that only strengthens or weakens the magnetic field. Controlling them separately makes torque nearly proportional to a single current, so it can be set smoothly and precisely.',
    ] },
  { id: 'compliant', name: 'Compliant actuation', lane: 'Hardware', year: 1995, needs: ['motors'], about: 'Joints that give on contact and can sense force, using springs in series with the motor or strong motors with low gearing.' },
  { id: 'proprio', name: 'Proprioceptive actuators', lane: 'Hardware', year: 2012, needs: ['motors'], about: 'Big, flat electric motors with very little gearing, so the leg can be pushed back easily and the motor current tells how hard the foot is pressing. No separate force sensor or spring is needed, and impacts don\'t break the gears. The date is that of the first MIT Cheetah actuator; most cheap legged robots now use the same design.' },
  { id: 'hands', name: 'Robot hands', lane: 'Hardware', year: 1982, needs: ['motors', 'dynamics'], about: 'From simple two-finger grippers to hands with enough joints to move an object within the grasp. The date is that of early multi-finger hands.' },
  { id: 'tactile', name: 'Tactile sensors', lane: 'Hardware', year: 2009, needs: [], about: 'Measure contact shape, force and slip at the fingertips. GelSight does it with a camera behind soft gel.' },

  // Control
  { id: 'feedback', name: 'Feedback control', lane: 'Control', year: 1868, needs: [], about: 'Measures the output, compares it with the target and corrects the error. PID, its simplest common form, still runs inside most robot joints.', story: [
      'Steam engines had feedback before there was a theory for it. In a governor, two heavy balls spin with the engine. If it runs too fast, they swing outwards and close the steam valve. If it slows, they drop and open it.',
      'Some governors made the engine\'s speed swing up and down instead of settling. In 1868 James Clerk Maxwell worked out why, in a paper called On Governors, by asking when a small disturbance dies away and when it grows. The date is that of his paper.',
    ], image: { src: '/robotree/governor.png', thumb: '/robotree/thumbs/feedback.webp', width: 960, height: 798, alt: 'Engraving of two heavy balls hanging from a spinning shaft, linked by a lever to a valve in a steam pipe.', caption: 'A governor (left) linked to the steam valve (right).', credit: 'R. Routledge', license: 'public domain', source: 'https://commons.wikimedia.org/wiki/File:Centrifugal_governor.png' } },
  { id: 'reactive', name: 'Reactive behaviours', lane: 'Control', year: 1986, needs: [], about: 'Simple rules that turn sensor readings straight into actions, with no map or plan: back away when the bumper hits, keep a wall on one side. The date is that of Rodney Brooks\'s subsumption architecture, which layered such rules. He later co-founded iRobot.' },
  { id: 'teleop', name: 'Teleoperation', lane: 'Control', year: 1949, needs: ['feedback'], about: 'A person moves one arm, and a robot arm somewhere else copies it. The date is that of Ray Goertz\'s master-slave arms for handling radioactive material at Argonne.' },
  { id: 'playback', name: 'Record and replay', lane: 'Control', year: 1954, needs: ['feedback'], about: 'Someone moves the arm through the job once. It stores the position of each joint and goes back to them in order. The date is when George Devol filed the patent behind Unimate.', story: [
      'Devol called his patent Programmed Article Transfer. Instead of building a special machine for every job, one general arm would follow a stored program, and a new job would only need a new recording.',
      'Later arms are taught with a hand-held box called a teach pendant. The operator moves the arm with its buttons, presses record at each pose, and the controller plays the poses back in order. Painting robots were taught differently: a painter led the arm by hand through a whole stroke, and it recorded the path continuously.',
    ], image: { src: '/robotree/playback.jpg', thumb: '/robotree/thumbs/playback.webp', width: 960, height: 880, alt: 'A hand-held robot controller with a keypad, joint buttons, a record key and a red emergency stop button.', caption: 'A teach pendant for a Stäubli arm.', credit: 'Red Sunset', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Staubli_Teach_pendant.jpg' } },
  { id: 'zmp', name: 'Zero moment point', lane: 'Control', year: 1968, needs: ['dynamics'], about: 'The point on the ground where the push of the floor balances the robot. While it stays inside the area of the feet, the robot does not start to tip.' },
  { id: 'footplacement', name: 'Balance by foot placement', lane: 'Control', year: 1986, needs: ['feedback'], about: 'Marc Raibert\'s simple rules for legs: bounce, keep the body level, and choose where each foot lands to stay balanced. The date is that of his book, Legged Robots That Balance.' },
  { id: 'collision', name: 'Collision detection', lane: 'Control', year: 2005, needs: ['motors', 'dynamics'], about: 'Compares the current in each motor with what the motion should need. A mismatch means the arm has hit something, so no touch sensor is required.' },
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

for (const t of TECHS) t.algorithms = ALGORITHMS[t.id];
