import type {
  CardSrsState,
  Course,
  CourseCertificate,
  DailyChallengeState,
  Learner,
  LearnerNote,
  LearningPath,
} from '../types';

const LEARNER_KEY = 'curio-learner';
const PATHS_KEY = 'curio-learning-paths';
const SRS_KEY = 'curio-flashcard-srs';
const DAILY_CHALLENGE_KEY = 'curio-daily-challenge';
const ENROLLED_KEY = 'curio-enrolled';
const PROGRESS_KEY = 'curio-progress';
const CUSTOM_COURSES_KEY = 'curio-custom-courses';
const QUIZ_ANSWERS_KEY = 'curio-quiz-answers';
const NOTES_KEY = 'curio-learner-notes';
const CERTIFICATES_KEY = 'curio-certificates';
const SYNC_META_KEY = 'curio-sync-meta';
const TOMBSTONES_KEY = 'curio-sync-tombstones';

// Snapshot collection name -> localStorage key, for everything that syncs
export const SYNCED_KEYS = {
  learner: LEARNER_KEY,
  enrolled: ENROLLED_KEY,
  progress: PROGRESS_KEY,
  customCourses: CUSTOM_COURSES_KEY,
  quizAnswers: QUIZ_ANSWERS_KEY,
  notes: NOTES_KEY,
  certificates: CERTIFICATES_KEY,
  paths: PATHS_KEY,
  srs: SRS_KEY,
  dailyChallenge: DAILY_CHALLENGE_KEY,
} as const;
export const SYNC_META_STORAGE_KEY = SYNC_META_KEY;
export const TOMBSTONES_STORAGE_KEY = TOMBSTONES_KEY;
export const LOCAL_CHANGE_EVENT = 'curio-local-change';

const COLLECTION_BY_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(SYNCED_KEYS).map(([collection, key]) => [key, collection])
);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Every app write goes through here so sync knows which collections changed
// on this device, and when.
function writeKey(key: string, value: string): void {
  // XP and streak updates rewrite the learner record constantly; only a real
  // profile edit should make this device's name/avatar/grade win a merge.
  const isProfileEdit = key !== LEARNER_KEY || profileChanged(localStorage.getItem(key), value);
  localStorage.setItem(key, value);
  const collection = COLLECTION_BY_KEY[key];
  if (!collection) return;
  if (isProfileEdit) {
    const meta = readJson<Record<string, string>>(SYNC_META_KEY, {});
    meta[collection] = new Date().toISOString();
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  }
  window.dispatchEvent(new Event(LOCAL_CHANGE_EVENT));
}

function profileChanged(prevRaw: string | null, nextRaw: string): boolean {
  try {
    if (!prevRaw) return true;
    const prev = JSON.parse(prevRaw) as Partial<Learner>;
    const next = JSON.parse(nextRaw) as Partial<Learner>;
    return prev.name !== next.name || prev.avatar !== next.avatar || prev.grade !== next.grade;
  } catch {
    return true;
  }
}

function addTombstone(tombstone: string): void {
  const all = readJson<string[]>(TOMBSTONES_KEY, []);
  if (!all.includes(tombstone)) {
    localStorage.setItem(TOMBSTONES_KEY, JSON.stringify([...all, tombstone]));
  }
}

export const STARTER_COURSES: Course[] = [
{
    id: 'space-solar-system',
    title: 'Our Solar System: Cosmic Neighbours',
    subject: 'Space & Science',
    grade: 'Grade 5',
    description: 'Meet the planets, explore orbital physics, and discover the mysterious worlds revolving around our Sun.',
    color: 'violet',
    icon: '🪐',
    difficulty: 'Explorer',
    estimatedMinutes: 45,
    tags: ['Astronomy', 'Planets', 'Gravity', 'Space Exploration'],
    creatorId: 'curio-official',
    createdAt: '2026-01-01T00:00:00Z',
    sourceNote: 'Curio Foundation Curriculum',
    isCommunity: true,
    learningObjectives: [
      'Understand the gravitational dynamics that keep planetary systems in stable elliptical orbits',
      'Distinguish the geological and atmospheric differences between terrestrial and gas giant worlds',
      'Examine the solar wind, magnetic heliosphere, and their role in shielding life on Earth',
      'Analyze the chemical composition and extreme thermal conditions across the eight major planets',
    ],
    skillsGained: ['Planetary Science', 'Orbital Mechanics Intuition', 'Comparative Planetology', 'Scientific Reasoning'],
    prerequisites: ['Foundational curiosity in physical science'],
    instructorRole: 'Curio Senior Science Faculty & Curio AI',
    modules: [
      {
        id: 'mod-1',
        title: 'Module 1: The Sun & Rocky Worlds',
        description: 'Discover the heart of our system and the four terrestrial planets closest to the Sun.',
        lessonIds: ['space-l1', 'space-l2'],
      },
      {
        id: 'mod-2',
        title: 'Module 2: Gas Giants & Deep Frontiers',
        description: 'Venture past the asteroid belt into the colossal worlds of swirling gas and icy rings.',
        lessonIds: ['space-l3'],
      },
    ],
    lessons: [
      {
        id: 'space-l1',
        title: 'A Neighbourhood in Space',
        moduleId: 'mod-1',
        moduleTitle: 'Module 1: The Sun & Rocky Worlds',
        category: 'THE COSMIC FAMILY',
        icon: '☀️',
        summary: 'Our solar system is a vast family of worlds bound together by the Sun’s immense gravitational pull.',
        readingMinutes: 8,
        learningObjectives: [
          'Identify the Sun as the primary gravitational anchor of the solar system',
          'Explain how forward orbital velocity balances inward gravitational attraction',
          'Describe how the solar wind and heliosphere interact with planetary magnetic fields',
        ],
        vocabulary: [
          {
            term: 'Nuclear Fusion',
            definition: 'The atomic reaction in the Sun’s core where hydrogen nuclei fuse into helium, releasing radiant energy.',
            pronunciation: 'NOO-klee-er FYOO-zhun',
            exampleSentence: 'Nuclear fusion fuels our Sun at temperatures exceeding 15 million degrees Celsius.',
          },
          {
            term: 'Heliosphere',
            definition: 'The expansive magnetic bubble inflated by solar wind that shields our solar system from interstellar radiation.',
            pronunciation: 'HEE-lee-oh-sfeer',
          },
          {
            term: 'Orbital Velocity',
            definition: 'The precise forward speed needed for an object to continuously fall around a central body without crashing into it.',
            pronunciation: 'OR-bih-tuhl veh-LAH-suh-tee',
          },
        ],
        slides: [
          {
            title: '1. Welcome to the Cosmic Backyard',
            content:
              'Our solar system is an incredible family of worlds travelling together through the Milky Way galaxy at over 800,000 kilometres per hour! At the very center sits our **Sun**—a giant, glowing ball of hydrogen and helium plasma undergoing nuclear fusion.',
            keyPoints: [
              'The Sun contains more than 99.8% of all mass in our entire solar system.',
              'Eight major planets, dwarf planets, and millions of asteroids orbit around it.',
            ],
            example: 'If our Sun were the size of a standard basketball, Earth would be as small as a sesame seed 26 meters away!',
          },
          {
            title: '2. The Invisible Tether: Gravity',
            content:
              'Why don’t the planets fly off into deep space? The answer is **gravity**. Gravity acts like an invisible tether, continuously pulling each planet toward the Sun while the planet’s forward speed keeps it in a stable, elliptical orbit.',
            keyPoints: [
              'Greater mass creates a stronger gravitational attraction.',
              'Inner planets must travel much faster in their orbits than distant outer worlds.',
            ],
          },
          {
            title: '3. The Solar Wind and Heliosphere',
            content:
              'The Sun does not just radiate light; it emits a continuous stream of charged particles called the **solar wind**. This wind creates a protective bubble around our whole planetary system called the heliosphere, shielding us from harsh interstellar cosmic rays.',
            keyPoints: [
              'Earth’s magnetic field deflects the solar wind, creating beautiful auroras at the poles.',
              'Without our atmosphere and magnetic shield, life on Earth could not survive.',
            ],
          },
        ],
        fact: 'It takes light from the Sun about 8 minutes and 20 seconds to travel 150 million kilometres to reach your eyes on Earth!',
        video: {
          title: 'Solar System 101: National Geographic',
          youtubeId: 'libKVRa01L8',
          channel: 'National Geographic',
          description: 'A visual overview of how the solar system formed and the orbital dance of its eight major planets.',
        },
        quiz: [
          {
            id: 'space-q1',
            question: 'What fundamental force keeps the planets in stable orbits around the Sun?',
            options: ['Magnetic attraction', 'Gravitational pull', 'Solar radiation pressure', 'Cosmic wind currents'],
            correctIndex: 1,
            explanation: 'The immense gravity of the Sun pulls on each planet, bending their straight-line momentum into stable elliptical orbits.',
            difficulty: 'Foundational',
            conceptTested: 'Gravitational Force',
          },
          {
            id: 'space-q2',
            question: 'Approximately how much of our solar system’s total mass is concentrated in the Sun?',
            options: ['About 50%', 'Around 75%', 'Over 99.8%', 'Roughly 35%'],
            correctIndex: 2,
            explanation: 'The Sun accounts for more than 99.8% of all the mass in the entire solar system!',
            difficulty: 'Foundational',
            conceptTested: 'Solar System Mass Distribution',
          },
          {
            id: 'space-q1-app',
            question: 'If Earth’s forward orbital velocity suddenly stopped, what would immediately occur according to orbital physics?',
            options: [
              'Earth would drift into interstellar space',
              'Earth would plunge directly inward into the Sun due to unbalanced gravity',
              'Earth would instantly reverse its rotational spin',
              'Earth would remain stationary in place indefinitely',
            ],
            correctIndex: 1,
            explanation: 'An orbit is a continuous free-fall where forward velocity balances the inward gravitational pull. Without forward velocity, the inward force of gravity pulls the body directly into the central star.',
            difficulty: 'Analytical',
            conceptTested: 'Orbital Dynamics & Velocity Equilibrium',
          },
        ],
        activity: {
          title: 'Solar System Concept Matcher & Word Puzzle',
          instruction: 'Match the astronomical terms with their definitions, then unscramble the key space word below!',
          prompt: 'If you could travel anywhere in our solar system, where would you go first and why?',
          matchingPairs: [
            { id: 'sm1', term: 'Orbit', definition: 'The curved path a celestial object takes around a star' },
            { id: 'sm2', term: 'Gravity', definition: 'The attractive force that pulls objects toward one another' },
            { id: 'sm3', term: 'Heliosphere', definition: 'The vast protective magnetic bubble created by the Sun' },
          ],
          wordPuzzles: [
            {
              id: 'sw1',
              targetWord: 'GRAVITY',
              hint: 'The invisible force pulling all planets toward the Sun',
              category: 'Physics',
            },
          ],
        },
      },
      {
        id: 'space-l2',
        title: 'Meet the Rocky Inner Worlds',
        moduleId: 'mod-1',
        moduleTitle: 'Module 1: The Sun & Rocky Worlds',
        category: 'TERRESTRIAL PLANETS',
        icon: '🪨',
        summary: 'Explore Mercury, Venus, Earth, and Mars—the four planets with solid rock surfaces and metal cores.',
        slides: [
          {
            title: '1. The Four Terrestrial Planets',
            content:
              'Closest to the Sun lie the **inner planets**: Mercury, Venus, Earth, and Mars. Unlike the giant outer gas planets, these four have solid, rocky crusts, rocky mantles, and metallic iron cores.',
            keyPoints: [
              'Mercury has virtually no atmosphere and experiences extreme temperature swings.',
              'Venus has runaway greenhouse gases, making it the hottest planet in the solar system.',
              'Earth is the only planet currently known to support living organisms and liquid water oceans.',
              'Mars, the Red Planet, is home to ancient riverbeds and the tallest volcano in the solar system.',
            ],
            example: 'Mars’s giant volcano, Olympus Mons, is three times higher than Mount Everest on Earth!',
          },
          {
            title: '2. The Runaway Greenhouse on Venus',
            content:
              'Even though Mercury is closer to the Sun, **Venus is hotter** (over 465°C / 870°F)! This is because Venus has an ultra-thick carbon dioxide atmosphere that traps heat like an inescapable planetary blanket.',
            keyPoints: [
              'The greenhouse effect on Venus gives scientists crucial data on climate science.',
              'The atmospheric pressure on Venus is 90 times heavier than on Earth—equivalent to being 1 km under the ocean!',
            ],
          },
        ],
        fact: 'A day on Venus (one full rotation on its axis) is longer than its year! It takes Venus 243 Earth days to rotate once, but only 225 Earth days to orbit the Sun.',
        video: {
          title: 'The Rocky Planets Explained',
          youtubeId: 'kJqp04BlIES',
          channel: 'Crash Course Kids',
          description: 'Explore the landscapes of Mercury, Venus, Earth, and Mars with vivid animations.',
        },
        quiz: [
          {
            id: 'space-q3',
            question: 'Which planet is the hottest in our solar system, and why?',
            options: [
              'Mercury, because it is closest to the Sun',
              'Venus, because its thick CO2 atmosphere creates a runaway greenhouse effect',
              'Mars, because its red soil absorbs maximum solar heat',
              'Jupiter, because of internal friction',
            ],
            correctIndex: 1,
            explanation: 'Venus is the hottest planet because its dense carbon dioxide atmosphere traps intense solar heat.',
          },
        ],
        activity: {
          title: 'Terrestrial Matcher & Mars Puzzle',
          instruction: 'Match the inner world with its distinguishing feature, then unscramble the red planet clue!',
          prompt: 'What three scientific instruments would you install on a rover searching for ancient life on Mars?',
          matchingPairs: [
            { id: 'rm1', term: 'Mercury', definition: 'The smallest planet with extreme temperature swings' },
            { id: 'rm2', term: 'Venus', definition: 'Hottest planet with dense greenhouse atmosphere' },
            { id: 'rm3', term: 'Mars', definition: 'The Red Planet containing Olympus Mons volcano' },
          ],
          wordPuzzles: [
            {
              id: 'rw1',
              targetWord: 'CRATER',
              hint: 'A bowl-shaped impression made by an asteroid impact',
              category: 'Geology',
            },
          ],
        },
      },
      {
        id: 'space-l3',
        title: 'The Gas and Ice Giants',
        moduleId: 'mod-2',
        moduleTitle: 'Module 2: Gas Giants & Deep Frontiers',
        category: 'OUTER REALMS',
        icon: '🌀',
        summary: 'Journey past the asteroid belt to meet Jupiter, Saturn, Uranus, and Neptune.',
        slides: [
          {
            title: '1. Colossal Worlds of Swirling Gas',
            content:
              'Beyond Mars lies the main asteroid belt, followed by four colossal worlds: the gas giants **Jupiter** and **Saturn**, and the ice giants **Uranus** and **Neptune**. They have no solid ground—if you tried to stand on them, you would sink right through their thick atmospheres!',
            keyPoints: [
              'Jupiter is so massive that all other planets could fit inside it combined.',
              'Saturn is encircled by magnificent rings made of ice crystals and rock fragments.',
              'Uranus rotates tilted on its side (98 degrees), rolling like a bowling ball around the Sun.',
              'Neptune features supersonic winds blowing over 2,000 kilometres per hour.',
            ],
          },
          {
            title: '2. The Moons of Ocean & Ice',
            content:
              'The outer planets host fascinating moons that may harbor life! Jupiter’s moon **Europa** and Saturn’s moon **Enceladus** both have global liquid water oceans hidden beneath thick ice crusts, kept warm by gravitational tidal friction.',
            keyPoints: [
              'Enceladus sprays water geysers directly into space from hydrothermal vents.',
              'Titan, Saturn’s largest moon, has a dense atmosphere and lakes of liquid methane and ethane.',
            ],
          },
        ],
        fact: 'Jupiter’s Great Red Spot is a monstrous storm bigger than the entire Earth, and it has been swirling for at least 350 years!',
        video: {
          title: 'Jupiter and the Outer Gas Giants',
          youtubeId: 'PtkqwslbLY8',
          channel: 'Crash Course Astronomy',
          description: 'Phil Plait journeys to Jupiter and Saturn, uncovering their storms, rings, and ocean-bearing moons.',
        },
        quiz: [
          {
            id: 'space-q4',
            question: 'What are Saturn’s rings primarily made of?',
            options: [
              'Solid diamond rings',
              'Billions of particles of water ice, dust, and rock',
              'Glowing neon gas rings',
              'Hardened volcanic magma',
            ],
            correctIndex: 1,
            explanation: 'Saturn’s rings are composed of billions of pieces of water ice and rock ranging from tiny dust grains to house-sized chunks.',
          },
        ],
        activity: {
          title: 'Giant World Matcher & Moon Puzzle',
          instruction: 'Match each outer giant with its famous feature, then unscramble the moon mystery word!',
          prompt: 'If humans build a research base in the outer solar system, which moon would you choose and why?',
          matchingPairs: [
            { id: 'gm1', term: 'Jupiter', definition: 'The largest planet, featuring the Great Red Spot' },
            { id: 'gm2', term: 'Saturn', definition: 'Famous for its wide, breathtaking rings of ice' },
            { id: 'gm3', term: 'Uranus', definition: 'An ice giant that rotates completely on its side' },
            { id: 'gm4', term: 'Neptune', definition: 'The windiest planet, glowing deep azure blue' },
          ],
          wordPuzzles: [
            {
              id: 'gw1',
              targetWord: 'RINGS',
              hint: 'Bands of orbiting ice and rock circling Saturn',
              category: 'Astronomy',
            },
          ],
        },
      },
    ],
  },
{
  "id": "math-fractions",
  "title": "Fraction Quest: Pizza, Portions & Proportional Reasoning",
  "subject": "Maths",
  "grade": "Grade 5",
  "description": "An adventurous journey into the world of fractions where students explore equal parts, equivalent slices, comparing portions, and adding fractions using pizzas, chocolate bars, and real-world proportional reasoning.",
  "color": "orange",
  "icon": "🍕",
  "difficulty": "Explorer",
  "estimatedMinutes": 60,
  "tags": [
    "Fractions",
    "Equivalent Fractions",
    "Comparing Fractions",
    "Adding Fractions",
    "Proportional Reasoning"
  ],
  "creatorId": "curio-faculty",
  "createdAt": "2026-01-01T00:00:00Z",
  "sourceNote": "Curio AI Adaptive Curriculum",
  "isCommunity": true,
  "learningObjectives": [
    "Master fundamental principles and frameworks of Fraction Quest: Pizza, Portions & Proportional Reasoning",
    "Analyze key real-world case studies and structural mechanisms",
    "Apply conceptual knowledge through scenario problem solving",
    "Demonstrate accredited mastery on graded evaluations"
  ],
  "skillsGained": [
    "Maths",
    "Grade 5 Science",
    "Critical Analysis",
    "Conceptual Problem Solving"
  ],
  "prerequisites": [
    "Foundational curiosity in Maths"
  ],
  "instructorRole": "Curio Senior Faculty & Curio AI",
  "modules": [
    {
      "id": "mod-1",
      "title": "Module 1: Understanding Fractions as Equal Parts",
      "description": "Students discover what fractions mean, how to name them, and how to find equivalent fractions using pizza slices and visual models.",
      "lessonIds": [
        "lesson-1",
        "lesson-2"
      ]
    },
    {
      "id": "mod-2",
      "title": "Module 2: Comparing, Ordering & Adding Fractions",
      "description": "Learners compare different-sized portions, order fractions from smallest to largest, and add fractions together using common denominators and real-world scenarios.",
      "lessonIds": [
        "lesson-3"
      ]
    }
  ],
  "lessons": [
    {
      "id": "lesson-1",
      "title": "What Is a Fraction? Slicing the Pizza",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: Understanding Fractions as Equal Parts",
      "category": "Fraction Foundations",
      "icon": "🍕",
      "summary": "Students learn that a fraction represents equal parts of a whole, identify numerators and denominators, and read and write fractions using pizza and chocolate bar models.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Imagine you and your friends order a giant pizza. To share it fairly, you cut the pizza into equal slices. Each slice is a fraction of the whole pizza! A fraction tells us how many equal parts we have out of the total number of equal parts. The top number, called the numerator, shows how many slices we are talking about. The bottom number, called the denominator, shows how many equal slices the whole was cut into. If a pizza is cut into 8 equal slices and you eat 3, the fraction is 3/8. Just like LEGO bricks must be the same size to build a strong tower, fraction pieces must be equal-sized to be fair shares.",
          "keyPoints": [
            "A fraction names equal parts of a whole or a group.",
            "The numerator is the top number showing selected parts.",
            "The denominator is the bottom number showing total equal parts."
          ],
          "example": "If a chocolate bar is divided into 6 equal rectangles and you share 2 with a friend, the fraction is 2/6."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "To write a fraction from a model, follow these steps: Step 1: Count how many equal parts the whole is divided into. This becomes your denominator. Step 2: Count how many of those parts are shaded, colored, or selected. This becomes your numerator. Step 3: Write the numerator over the denominator with a fraction bar between them. Always check that all parts are the same size before calling it a fraction!",
          "keyPoints": [
            "Denominator = total number of equal parts.",
            "Numerator = number of parts being counted or shaded.",
            "All parts must be equal in size for a true fraction."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "At a birthday party, a rectangular cake is cut into 10 equal square pieces. Maya eats 1 piece, Leo eats 2 pieces, and Sam eats 3 pieces. Together they ate 6 out of 10 pieces, or 6/10 of the cake. The remaining cake is 4 out of 10 pieces, or 4/10. This shows how fractions describe real portions of food at parties, picnics, and family dinners.",
          "keyPoints": []
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "Fractions only work when the whole is split into equal parts. If one slice is bigger than another, it is not a fair fraction. The denominator can never be zero because you cannot divide something into zero parts. Fractions help us measure, share, and compare amounts in everyday life.",
          "keyPoints": [
            "Equal-sized parts are required for a valid fraction.",
            "Fractions describe real-world sharing and measuring situations.",
            "The denominator tells us the total number of equal pieces."
          ]
        }
      ],
      "readingMinutes": 12,
      "learningObjectives": [
        "Identify the numerator and denominator in a fraction.",
        "Write fractions to represent shaded parts of a whole.",
        "Explain why fraction pieces must be equal in size."
      ],
      "vocabulary": [
        {
          "term": "Fraction",
          "definition": "A number that names equal parts of a whole or a group.",
          "pronunciation": "FRAK-shun",
          "exampleSentence": "We ate 3 out of 8 pizza slices, which is the fraction 3/8."
        },
        {
          "term": "Numerator",
          "definition": "The top number in a fraction that shows how many parts are being counted.",
          "pronunciation": "NOO-mer-ay-ter",
          "exampleSentence": "In the fraction 5/12, the numerator is 5."
        },
        {
          "term": "Denominator",
          "definition": "The bottom number in a fraction that shows how many equal parts the whole is divided into.",
          "pronunciation": "deh-NOM-ih-nay-ter",
          "exampleSentence": "In the fraction 5/12, the denominator is 12."
        }
      ],
      "fact": "The word fraction comes from the Latin word fractio, which means to break into pieces.",
      "video": {
        "title": "Fractions for Kids | Homeschool Pop",
        "youtubeId": "p33BYf1NDAE",
        "channel": "Homeschool Pop",
        "description": "Learn how fractions represent parts of a whole with colorful, easy-to-understand pizza and cookie visual examples."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "If a pizza is cut into 8 equal slices and you eat 5 slices, what fraction of the pizza did you eat?",
          "options": [
            "5/8",
            "8/5",
            "3/8",
            "1/8"
          ],
          "correctIndex": 0,
          "explanation": "You ate 5 slices out of 8 total equal slices, so the numerator is 5 and the denominator is 8, making the fraction 5/8.",
          "difficulty": "Foundational",
          "conceptTested": "What Is a Fraction? Slicing the Pizza Core Mechanism"
        },
        {
          "id": "q2",
          "question": "Which number is the denominator in the fraction 7/10?",
          "options": [
            "7",
            "10",
            "17",
            "70"
          ],
          "correctIndex": 1,
          "explanation": "The denominator is always the bottom number, which tells us the total equal parts. In 7/10, the bottom number is 10.",
          "difficulty": "Application",
          "conceptTested": "What Is a Fraction? Slicing the Pizza Core Mechanism"
        }
      ],
      "activity": {
        "title": "Fraction Pizza Artist",
        "instruction": "Draw a circle (pizza) and divide it into equal slices. Color some slices to show a fraction, then write the fraction and label the numerator and denominator.",
        "prompt": "Why is it important that every pizza slice is the same size when we write a fraction?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Fraction",
            "definition": "A number that names equal parts of a whole or a group."
          },
          {
            "id": "m2",
            "term": "Numerator",
            "definition": "The top number showing how many parts are counted."
          },
          {
            "id": "m3",
            "term": "Denominator",
            "definition": "The bottom number showing total equal parts."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "EQUAL",
            "hint": "All pieces must be the same size to be fair shares.",
            "category": "Maths"
          },
          {
            "id": "w2",
            "targetWord": "PART",
            "hint": "One piece of a whole pizza or chocolate bar.",
            "category": "Maths"
          }
        ]
      }
    },
    {
      "id": "lesson-2",
      "title": "Equivalent Fractions: Same Amount, Different Slices",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: Understanding Fractions as Equal Parts",
      "category": "Equivalent Fractions",
      "icon": "🔄",
      "summary": "Students discover that different fractions can name the same amount by cutting pizzas into different numbers of equal pieces, and learn to find equivalent fractions using multiplication and division.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Imagine two pizzas of the same size. One is cut into 2 equal halves, and the other is cut into 4 equal quarters. If you eat 1 half of the first pizza, you have eaten the same amount as eating 2 quarters of the second pizza! Even though the fractions look different (1/2 and 2/4), they represent the same portion. These are called equivalent fractions. It is like trading two small LEGO bricks for one bigger brick that takes up the same space.",
          "keyPoints": [
            "Equivalent fractions name the same amount or portion.",
            "Different denominators can still show equal amounts.",
            "Equivalent fractions are like different names for the same value."
          ],
          "example": "1/2 is the same amount as 2/4, 3/6, and 4/8."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "To find equivalent fractions, multiply or divide both the numerator and denominator by the same number. Step 1: Choose a number to multiply by, such as 2. Step 2: Multiply the numerator by that number. Step 3: Multiply the denominator by the same number. Step 4: Write the new fraction. To simplify, divide both numbers by their greatest common factor. Never add or subtract to find equivalent fractions—only multiply or divide!",
          "keyPoints": [
            "Multiply numerator and denominator by the same number.",
            "Divide both by the same number to simplify.",
            "The value of the fraction stays the same."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "A recipe calls for 1/2 cup of sugar, but your only measuring cup is marked in fourths. You can fill the 1/4 cup twice to get the same amount as 1/2 cup. Since 2/4 equals 1/2, the recipe still turns out delicious. Bakers use equivalent fractions all the time when they do not have the exact measuring tool they need.",
          "keyPoints": []
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "Equivalent fractions always represent the same point on a number line and the same area in a picture. You cannot find equivalent fractions by adding the same number to the top and bottom. For example, 1/2 is not equal to 2/3 just because you added 1 to both numbers. The multiplier must be the same for both numerator and denominator.",
          "keyPoints": [
            "Equivalent fractions show the same portion of a whole.",
            "Use multiplication or division, never addition or subtraction.",
            "Equivalent fractions help when measuring with different tools."
          ]
        }
      ],
      "readingMinutes": 12,
      "learningObjectives": [
        "Identify equivalent fractions using visual models.",
        "Generate equivalent fractions by multiplying or dividing.",
        "Explain why equivalent fractions represent the same amount."
      ],
      "vocabulary": [
        {
          "term": "Equivalent Fractions",
          "definition": "Different fractions that name the same amount or part of a whole.",
          "pronunciation": "ee-KWIV-uh-lent FRAK-shuns",
          "exampleSentence": "The fractions 1/2 and 3/6 are equivalent because they show the same amount."
        },
        {
          "term": "Simplify",
          "definition": "To write a fraction in its smallest form by dividing the numerator and denominator by the same number.",
          "pronunciation": "SIM-pluh-fy",
          "exampleSentence": "We can simplify 4/8 to 1/2 by dividing both numbers by 4."
        }
      ],
      "fact": "There are infinite equivalent fractions for every single fraction because you can multiply by any number!",
      "video": {
        "title": "Fractions for Kids | Homeschool Pop",
        "youtubeId": "p33BYf1NDAE",
        "channel": "Homeschool Pop",
        "description": "Learn how fractions represent parts of a whole with colorful, easy-to-understand pizza and cookie visual examples."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which fraction is equivalent to 1/3?",
          "options": [
            "2/6",
            "2/4",
            "3/4",
            "1/6"
          ],
          "correctIndex": 0,
          "explanation": "If you multiply both the numerator (1) and denominator (3) by 2, you get 2/6. Both fractions name the same amount.",
          "difficulty": "Foundational",
          "conceptTested": "Equivalent Fractions: Same Amount, Different Slices Core Mechanism"
        },
        {
          "id": "q2",
          "question": "What is the simplest form of 4/8?",
          "options": [
            "1/2",
            "2/4",
            "1/4",
            "1/8"
          ],
          "correctIndex": 0,
          "explanation": "Divide both 4 and 8 by their greatest common factor, which is 4. This gives 1/2, the simplest form.",
          "difficulty": "Application",
          "conceptTested": "Equivalent Fractions: Same Amount, Different Slices Core Mechanism"
        }
      ],
      "activity": {
        "title": "Equivalent Fraction Detective",
        "instruction": "Use fraction strips or draw pizzas to find three fractions equivalent to 1/2. Write them down and explain how you know they are equal.",
        "prompt": "If two fractions look different but cover the same amount of pizza, what can you conclude about them?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Equivalent Fractions",
            "definition": "Different fractions that name the same amount."
          },
          {
            "id": "m2",
            "term": "Simplify",
            "definition": "To write a fraction in its smallest form."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "SAME",
            "hint": "Equivalent fractions have this amount even if they look different.",
            "category": "Maths"
          }
        ]
      }
    },
    {
      "id": "lesson-3",
      "title": "Comparing & Adding Fractions: Portion Wars",
      "moduleId": "mod-2",
      "moduleTitle": "Module 2: Comparing, Ordering & Adding Fractions",
      "category": "Operations & Comparison",
      "icon": "⚖️",
      "summary": "Students compare fractions with like and unlike denominators, order fractions from smallest to largest, and add fractions with common denominators using pizza portions and word problems.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Not all fractions are the same size! When fractions have the same denominator, the one with the bigger numerator is the larger fraction. It is like comparing 3 slices of an 8-slice pizza to 5 slices of the same 8-slice pizza—5 slices is clearly more. When denominators are different, we need to find a common denominator so we are comparing equal-sized slices. Adding fractions works the same way: the pieces must be the same size before we can combine them.",
          "keyPoints": [
            "With like denominators, compare numerators to see which is larger.",
            "Unlike denominators require a common denominator to compare or add.",
            "Only the numerators are added when denominators are the same."
          ],
          "example": "3/8 is less than 5/8 because 3 is less than 5."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "To compare fractions with like denominators: look at the numerators and the bigger numerator wins. To compare fractions with unlike denominators: Step 1: Find a common denominator by finding a multiple both denominators share. Step 2: Convert both fractions to equivalent fractions with that denominator. Step 3: Compare the new numerators. To add fractions with like denominators: Step 1: Keep the denominator the same. Step 2: Add the numerators. Step 3: Write the sum over the common denominator. Simplify if needed.",
          "keyPoints": [
            "Same denominator: compare or add numerators only.",
            "Different denominators: find common denominator first.",
            "Denominator stays the same when adding like fractions."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "At a pizza party, Marco eats 2/8 of a pizza and Ana eats 3/8 of the same pizza. Since both pizzas were cut into 8 equal slices, we can simply add the numerators: 2 + 3 = 5. Together they ate 5/8 of the pizza. Later, Marco claims he ate more than Ana because 2 is bigger than 3? No! Ana ate more because 3/8 is greater than 2/8. This shows how comparing and adding help us track portions at parties.",
          "keyPoints": []
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "When adding fractions, the denominator never changes if the fractions already have the same denominator. You are adding slices, not creating new-sized slices. A common mistake is adding both numerators and denominators, which gives the wrong answer. Also, a bigger denominator does not mean a bigger fraction—8/10 is larger than 8/100 because the pieces are much bigger.",
          "keyPoints": [
            "Denominators stay the same when adding like fractions.",
            "Never add denominators together.",
            "Larger denominators mean smaller pieces, not larger amounts."
          ]
        }
      ],
      "readingMinutes": 12,
      "learningObjectives": [
        "Compare fractions with like denominators using numerators.",
        "Add fractions with common denominators.",
        "Order fractions from least to greatest."
      ],
      "vocabulary": [
        {
          "term": "Common Denominator",
          "definition": "A shared bottom number that allows fractions to be compared or added.",
          "pronunciation": "KOM-mun deh-NOM-ih-nay-ter",
          "exampleSentence": "To compare 1/2 and 1/4, we can use 4 as a common denominator."
        },
        {
          "term": "Like Denominators",
          "definition": "Fractions that have the same bottom number.",
          "pronunciation": "lyke deh-NOM-ih-nay-ters",
          "exampleSentence": "The fractions 3/8 and 5/8 have like denominators."
        },
        {
          "term": "Sum",
          "definition": "The result of adding two or more numbers.",
          "pronunciation": "sum",
          "exampleSentence": "The sum of 2/8 and 3/8 is 5/8."
        }
      ],
      "fact": "If you keep adding fractions with the same denominator, the numerator can grow larger than the denominator, creating an improper fraction like 9/8!",
      "video": {
        "title": "Fractions for Kids | Homeschool Pop",
        "youtubeId": "p33BYf1NDAE",
        "channel": "Homeschool Pop",
        "description": "Learn how fractions represent parts of a whole with colorful, easy-to-understand pizza and cookie visual examples."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which is greater: 3/8 or 5/8?",
          "options": [
            "3/8",
            "5/8",
            "They are equal",
            "Cannot tell"
          ],
          "correctIndex": 1,
          "explanation": "Both fractions have the same denominator (8), so we compare numerators. Since 5 is greater than 3, 5/8 is greater.",
          "difficulty": "Foundational",
          "conceptTested": "Comparing & Adding Fractions: Portion Wars Core Mechanism"
        },
        {
          "id": "q2",
          "question": "What is 1/6 + 2/6?",
          "options": [
            "3/6",
            "3/12",
            "2/6",
            "1/12"
          ],
          "correctIndex": 0,
          "explanation": "With like denominators, keep the denominator 6 and add the numerators: 1 + 2 = 3. The sum is 3/6.",
          "difficulty": "Application",
          "conceptTested": "Comparing & Adding Fractions: Portion Wars Core Mechanism"
        }
      ],
      "activity": {
        "title": "Fraction Portion Challenge",
        "instruction": "Draw two pizzas cut into 6 equal slices. Shade 2 slices on one and 4 slices on the other. Write the fractions, compare them using < or >, and then add them together.",
        "prompt": "Why can we add the numerators directly when the denominators are the same, but not when they are different?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Like Denominators",
            "definition": "Fractions that have the same bottom number."
          },
          {
            "id": "m2",
            "term": "Common Denominator",
            "definition": "A shared bottom number used to compare or add fractions."
          },
          {
            "id": "m3",
            "term": "Sum",
            "definition": "The result of adding numbers together."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "ORDER",
            "hint": "To arrange fractions from smallest to largest.",
            "category": "Maths"
          },
          {
            "id": "w2",
            "targetWord": "PART",
            "hint": "A piece of a whole that fractions describe.",
            "category": "Maths"
          }
        ]
      }
    }
  ]
},
{
  "id": "astrophysics-solar-system",
  "title": "Astrophysics & Orbital Mechanics",
  "subject": "Space & Science",
  "grade": "Grade 10",
  "description": "A rigorous three-lesson exploration of gravitational dynamics, orbital trajectories, stellar evolution, and cosmological principles designed for Grade 10 students. Learners will analyze Newtonian gravitation, Kepler's laws, orbital energy, the life cycles of stars, and the large-scale structure of the universe through academic prose, quantitative models, and analytical problem-solving.",
  "color": "blue",
  "icon": "🚀",
  "difficulty": "Explorer",
  "estimatedMinutes": 90,
  "tags": [
    "Astrophysics",
    "Orbital Mechanics",
    "Gravitation",
    "Stellar Evolution",
    "Cosmology"
  ],
  "creatorId": "curio-faculty",
  "createdAt": "2026-01-01T00:00:00Z",
  "sourceNote": "Curio AI University Series",
  "isCommunity": true,
  "learningObjectives": [
    "Master fundamental principles and frameworks of Astrophysics & Orbital Mechanics",
    "Analyze key real-world case studies and structural mechanisms",
    "Apply conceptual knowledge through scenario problem solving",
    "Demonstrate accredited mastery on graded evaluations"
  ],
  "skillsGained": [
    "Space & Science",
    "Grade 10 Science",
    "Critical Analysis",
    "Conceptual Problem Solving"
  ],
  "prerequisites": [
    "Foundational curiosity in Space & Science"
  ],
  "instructorRole": "Curio Senior Faculty & Curio AI",
  "modules": [
    {
      "id": "mod-1",
      "title": "Module 1: Gravitation and Orbital Mechanics",
      "description": "Foundations of orbital dynamics including Newton's law of universal gravitation, Kepler's laws of planetary motion, orbital energy, and trajectory analysis.",
      "lessonIds": [
        "lesson-1",
        "lesson-2"
      ]
    },
    {
      "id": "mod-2",
      "title": "Module 2: Astrophysics and Cosmic Evolution",
      "description": "Stellar structure and evolution, electromagnetic radiation, the Hertzsprung-Russell diagram, and an introduction to cosmology and the expansion of the universe.",
      "lessonIds": [
        "lesson-3"
      ]
    }
  ],
  "lessons": [
    {
      "id": "lesson-1",
      "title": "Newtonian Gravitation and Kepler's Laws",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: Gravitation and Orbital Mechanics",
      "category": "Gravitational Dynamics",
      "icon": "☀️",
      "summary": "Students examine Newton's law of universal gravitation and Kepler's three laws of planetary motion, learning how gravitational force governs elliptical orbits, orbital periods, and the relationship between distance and velocity in celestial systems.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Every object with mass exerts a gravitational attraction on every other object. Isaac Newton quantified this with the inverse-square law: F = G(m₁m₂)/r², where the force weakens rapidly as distance increases. Johannes Kepler, analyzing Tycho Brahe's planetary observations, discovered that planets move in ellipses with the Sun at one focus, sweep out equal areas in equal times, and that the square of a planet's orbital period is proportional to the cube of its semi-major axis (T² ∝ a³). Together, these principles explain why Earth remains bound to the Sun and why comets travel vast distances before returning.",
          "keyPoints": [
            "Gravitational force is directly proportional to the product of two masses and inversely proportional to the square of their separation.",
            "Planetary orbits are elliptical, not circular, with the central star at one focus.",
            "The harmonic law T² ∝ a³ links orbital period to orbital size across all planets in a system."
          ],
          "example": "Think of Earth's orbit as a slightly flattened circle around the Sun. Because the orbit is elliptical, Earth is closest to the Sun in early January (perihelion) and farthest in early July (aphelion), yet the gravitational pull continuously bends Earth's path into a closed loop rather than allowing it to drift into deep space."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "1. Identify the two interacting masses (e.g., Sun and planet) and measure their center-to-center distance r. 2. Apply Newton's law F = G(m₁m₂)/r² to calculate the gravitational force vector pointing toward the more massive body. 3. Recognize that this force acts as a centripetal force, continuously changing the direction of the planet's velocity without necessarily changing its speed in a circular approximation. 4. For elliptical orbits, apply Kepler's second law: a line segment joining the planet and the Sun sweeps equal areas during equal time intervals, meaning the planet moves fastest at perihelion and slowest at aphelion. 5. Use Kepler's third law T² = (4π²/GM)a³ to compare orbital periods of different bodies orbiting the same central mass.",
          "keyPoints": [
            "Gravitational force provides the centripetal acceleration required for curved orbital paths.",
            "Angular momentum conservation explains the variable orbital speed described by Kepler's second law.",
            "The gravitational parameter GM determines the scale of orbital periods for a given central body."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "The International Space Station (ISS) orbits Earth at approximately 400 km altitude. Engineers use Newtonian gravitation to calculate its orbital velocity (~7.66 km/s) and period (~92 minutes). If the ISS were to slow down significantly, Earth's gravity would pull it into a lower orbit or cause atmospheric reentry. Conversely, to reach the Moon, spacecraft must achieve escape velocity or perform precise Hohmann transfer burns, demonstrating how gravitational potential energy and kinetic energy trade off along a trajectory.",
          "keyPoints": [
            "Orbital velocity depends on the mass of the central body and the orbital radius.",
            "Changing orbits requires delta-v, or changes in velocity, to alter mechanical energy.",
            "Escape velocity from Earth's surface is approximately 11.2 km/s."
          ],
          "example": "Launching a satellite is like throwing a ball so hard that it keeps falling around the Earth forever rather than hitting the ground."
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "Newtonian gravity is an excellent approximation for most solar system mechanics but breaks down in extreme fields near black holes or at cosmological scales, where general relativity is required. Kepler's laws apply strictly to two-body systems; multi-body interactions introduce perturbations. Students should distinguish between bound orbits (elliptical or circular, negative total energy) and unbound trajectories (parabolic or hyperbolic, non-negative total energy).",
          "keyPoints": [
            "Total orbital energy E = -GMm/(2a) for bound elliptical orbits determines whether an object remains gravitationally trapped.",
            "Perturbations from other planets cause real orbits to deviate slightly from perfect Keplerian ellipses.",
            "General relativity modifies Newtonian predictions in strong gravitational fields, such as the precession of Mercury's orbit."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Calculate gravitational force between two masses using Newton's universal law.",
        "Apply Kepler's three laws to describe planetary motion and compare orbital periods.",
        "Distinguish between bound and unbound orbital trajectories based on total mechanical energy."
      ],
      "vocabulary": [
        {
          "term": "Universal Gravitation",
          "definition": "The physical law stating that every mass attracts every other mass with a force proportional to their masses and inversely proportional to the square of their separation.",
          "pronunciation": "YOO-ni-VER-sal GRAV-i-TAY-shun",
          "exampleSentence": "Universal gravitation explains why the Moon orbits Earth and why Earth orbits the Sun."
        },
        {
          "term": "Semi-Major Axis",
          "definition": "Half the length of the major axis of an ellipse; it represents the average distance of an orbiting body from the focus.",
          "pronunciation": "SEM-ee MAY-jur AK-sis",
          "exampleSentence": "Earth's semi-major axis is approximately 149.6 million kilometers."
        },
        {
          "term": "Escape Velocity",
          "definition": "The minimum speed an object must reach to break free from a celestial body's gravitational influence without further propulsion.",
          "pronunciation": "es-KAYP veh-LOH-sih-tee",
          "exampleSentence": "A rocket must achieve Earth's escape velocity to travel beyond the planet's gravitational sphere of influence."
        }
      ],
      "fact": "Mercury's orbit precesses slightly more than Newtonian physics predicts, and this anomaly was one of the first pieces of evidence supporting Einstein's general theory of relativity.",
      "video": {
        "title": "Birth of the Solar System | National Geographic",
        "youtubeId": "B1AXbpYndGc",
        "channel": "National Geographic",
        "description": "Explore the gravitational collapse of the solar nebula and how planetary accretion formed the rocky and gas worlds."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "If the distance between two celestial bodies is doubled while their masses remain constant, how does the gravitational force between them change?",
          "options": [
            "It becomes one-fourth as strong",
            "It becomes one-half as strong",
            "It doubles",
            "It quadruples"
          ],
          "correctIndex": 0,
          "explanation": "Because gravitational force follows an inverse-square law (F ∝ 1/r²), doubling the distance (r → 2r) makes the denominator four times larger, reducing the force to one-fourth of its original value.",
          "difficulty": "Foundational",
          "conceptTested": "Newtonian Gravitation and Kepler's Laws Core Mechanism"
        },
        {
          "id": "q2",
          "question": "According to Kepler's third law, if Planet A has a semi-major axis four times larger than Planet B orbiting the same star, what is the ratio of their orbital periods (T_A/T_B)?",
          "options": [
            "2",
            "4",
            "8",
            "16"
          ],
          "correctIndex": 2,
          "explanation": "Kepler's third law states T² ∝ a³. If a_A = 4a_B, then (T_A/T_B)² = (4)³ = 64, so T_A/T_B = √64 = 8.",
          "difficulty": "Application",
          "conceptTested": "Newtonian Gravitation and Kepler's Laws Core Mechanism"
        }
      ],
      "activity": {
        "title": "Orbital Mapping Lab",
        "instruction": "Using the provided orbital data for Earth and Mars, calculate the ratio of their orbital periods using Kepler's third law and verify it against observed values. Then sketch an elliptical orbit with the Sun at one focus and mark perihelion and aphelion.",
        "prompt": "Why do planets farther from the Sun move more slowly on average than inner planets, even though gravity is weaker at greater distances?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Newton's Law of Universal Gravitation",
            "definition": "Force between two masses is proportional to their product and inversely proportional to the square of their separation."
          },
          {
            "id": "m2",
            "term": "Kepler's Second Law",
            "definition": "A line joining a planet and the Sun sweeps out equal areas during equal intervals of time."
          },
          {
            "id": "m3",
            "term": "Escape Velocity",
            "definition": "Minimum speed needed for an object to escape a celestial body's gravitational pull without additional propulsion."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "GRAVITATION",
            "hint": "The attractive force between all masses in the universe",
            "category": "Space & Science"
          },
          {
            "id": "w2",
            "targetWord": "KEPLERIAN",
            "hint": "Relating to the laws of planetary motion discovered by Johannes Kepler",
            "category": "Space & Science"
          }
        ]
      }
    },
    {
      "id": "lesson-2",
      "title": "Orbital Energy, Trajectories, and Spaceflight",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: Gravitation and Orbital Mechanics",
      "category": "Spaceflight Dynamics",
      "icon": "🚀",
      "summary": "Students analyze specific orbital energy, escape conditions, Hohmann transfer orbits, and the mechanics of gravitational slingshots, connecting quantitative energy relationships to real interplanetary mission design.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "An orbiting object possesses two forms of mechanical energy: kinetic energy from its motion and gravitational potential energy from its position in a gravity well. The sum, called specific orbital energy, determines the type of trajectory: negative energy produces bound elliptical orbits, zero energy produces a parabolic escape trajectory, and positive energy produces a hyperbolic path. To move between orbits, spacecraft perform burns that change velocity (delta-v), trading kinetic energy for potential energy or vice versa. The Hohmann transfer is the most fuel-efficient method to move between two circular orbits, using two engine impulses to coast along an elliptical transfer path.",
          "keyPoints": [
            "Specific orbital energy ε = v²/2 - GM/r classifies orbits as bound, parabolic, or hyperbolic.",
            "Hohmann transfers minimize fuel use by exploiting an elliptical path tangent to both initial and final orbits.",
            "Gravity assists use a planet's motion to change a spacecraft's velocity relative to the Sun without expending fuel."
          ],
          "example": "Imagine a swing at its lowest point moving fastest; as it rises, speed converts to height. Similarly, a spacecraft moving from low Earth orbit to a higher orbit must speed up at perigee to enter an ellipse, then speed up again at apogee to circularize at the new altitude."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "1. Calculate the specific orbital energy of the initial circular orbit using ε = -GM/(2r). 2. Determine the required transfer ellipse semi-major axis a_t = (r₁ + r₂)/2 for a Hohmann transfer between radii r₁ and r₂. 3. Compute the velocity on the initial circular orbit v₁ = √(GM/r₁) and the velocity needed at perigee of the transfer ellipse using the vis-viva equation v² = GM(2/r - 1/a). 4. The first burn delta-v₁ is the difference between transfer perigee velocity and initial circular velocity. 5. Coast along the transfer ellipse until reaching apogee at radius r₂. 6. Compute the circular velocity at r₂ and the transfer apogee velocity; the second burn delta-v₂ circularizes the orbit. 7. For gravity assists, analyze the spacecraft's velocity vector relative to the moving planet and how the planet's orbital motion adds or subtracts energy in the heliocentric frame.",
          "keyPoints": [
            "The vis-viva equation v² = GM(2/r - 1/a) relates speed, distance, and semi-major axis for any Keplerian orbit.",
            "Total delta-v budget determines mission feasibility given rocket propulsion limits.",
            "Gravity assist is an elastic interaction in the planet's frame that appears as a velocity boost in the Sun's frame."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "The Voyager missions utilized gravity assists at Jupiter and Saturn to gain sufficient velocity to exit the solar system. Voyager 2's Grand Tour trajectory took advantage of a rare planetary alignment to visit Jupiter, Saturn, Uranus, and Neptune. Each flyby bent the spacecraft's path and transferred a small fraction of the planet's orbital momentum to the spacecraft, accelerating it without fuel. Similarly, the Apollo missions used a translunar injection burn to leave low Earth orbit on a free-return trajectory toward the Moon, demonstrating precise orbital energy management.",
          "keyPoints": [
            "Voyager 1 is now in interstellar space, having achieved solar escape velocity through gravity assists.",
            "Free-return trajectories ensure a spacecraft can return to Earth without major course corrections if systems fail.",
            "Interplanetary launch windows occur when planetary alignment minimizes required delta-v."
          ],
          "example": "A gravity assist is like a tennis ball bouncing off a moving train: the ball leaves with much greater speed relative to the ground because the train's motion transfers energy during the elastic encounter."
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "Real missions must account for non-ideal factors: atmospheric drag in low Earth orbit, solar radiation pressure, the oblateness of planets (J2 effect), and the gravitational influence of multiple bodies (the restricted three-body problem). Lagrange points are positions where gravitational and centrifugal forces balance, allowing spacecraft to maintain stable positions relative to two large bodies, such as the James Webb Space Telescope at Sun-Earth L₂. Students should understand that while two-body Keplerian mechanics provides the foundation, mission design requires perturbation analysis and numerical integration.",
          "keyPoints": [
            "Lagrange points L₁ through L₅ offer gravitationally balanced parking spots for observatories and satellites.",
            "The J2 effect from Earth's equatorial bulge causes orbital precession and must be modeled for precise satellite tracking.",
            "Patched conic approximation simplifies interplanetary travel by treating each phase as a two-body problem patched together at sphere-of-influence boundaries."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Classify orbital trajectories using specific orbital energy and eccentricity.",
        "Calculate delta-v requirements for Hohmann transfers between circular orbits.",
        "Explain the mechanics and mission value of gravity-assist maneuvers and Lagrange points."
      ],
      "vocabulary": [
        {
          "term": "Specific Orbital Energy",
          "definition": "The sum of kinetic and potential energy per unit mass for an orbiting body; its sign determines whether the orbit is bound or unbound.",
          "pronunciation": "spuh-SIF-ik OR-bih-tul EN-er-jee",
          "exampleSentence": "A satellite with negative specific orbital energy remains trapped in a closed orbit around Earth."
        },
        {
          "term": "Hohmann Transfer",
          "definition": "An orbital maneuver that moves a spacecraft between two circular orbits using an elliptical transfer orbit tangent to both, requiring two impulsive burns.",
          "pronunciation": "HOH-man TRANS-fur",
          "exampleSentence": "The Hohmann transfer is the most fuel-efficient path for raising a satellite from low Earth orbit to geostationary altitude."
        },
        {
          "term": "Gravity Assist",
          "definition": "A maneuver in which a spacecraft uses the relative motion and gravity of a planet to alter its trajectory and velocity without using propellant.",
          "pronunciation": "GRAV-ih-tee uh-SIST",
          "exampleSentence": "The Cassini spacecraft used multiple gravity assists at Venus, Earth, and Jupiter to reach Saturn."
        }
      ],
      "fact": "The James Webb Space Telescope orbits the Sun-Earth L₂ Lagrange point, about 1.5 million kilometers from Earth, where it remains aligned with Earth as both orbit the Sun.",
      "video": {
        "title": "Birth of the Solar System | National Geographic",
        "youtubeId": "B1AXbpYndGc",
        "channel": "National Geographic",
        "description": "Explore the gravitational collapse of the solar nebula and how planetary accretion formed the rocky and gas worlds."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which of the following best describes the specific orbital energy of a spacecraft in a stable circular orbit around Earth?",
          "options": [
            "Positive",
            "Zero",
            "Negative",
            "Undefined"
          ],
          "correctIndex": 2,
          "explanation": "Bound orbits, including circular and elliptical orbits, have negative total specific orbital energy because the gravitational potential energy (negative) exceeds the kinetic energy (positive).",
          "difficulty": "Foundational",
          "conceptTested": "Orbital Energy, Trajectories, and Spaceflight Core Mechanism"
        },
        {
          "id": "q2",
          "question": "During a Hohmann transfer from a lower circular orbit to a higher circular orbit, when does the spacecraft perform the second burn?",
          "options": [
            "At perigee of the transfer ellipse",
            "At apogee of the transfer ellipse",
            "Immediately after launch",
            "When crossing the equator"
          ],
          "correctIndex": 1,
          "explanation": "The second burn occurs at apogee (the highest point) of the transfer ellipse to raise the perigee and circularize the orbit at the new, higher altitude.",
          "difficulty": "Application",
          "conceptTested": "Orbital Energy, Trajectories, and Spaceflight Core Mechanism"
        }
      ],
      "activity": {
        "title": "Mission Design Challenge",
        "instruction": "Calculate the delta-v required for a Hohmann transfer from low Earth orbit (r = 6,678 km) to geostationary orbit (r = 42,164 km) using Earth's gravitational parameter GM = 3.986 × 10¹⁴ m³/s². Then identify one Lagrange point where a space telescope could operate stably.",
        "prompt": "Why can't a spacecraft simply point its engines toward a distant planet and fire continuously to reach it faster?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Specific Orbital Energy",
            "definition": "Kinetic plus potential energy per unit mass; negative for bound orbits, zero for escape, positive for hyperbolic trajectories."
          },
          {
            "id": "m2",
            "term": "Hohmann Transfer",
            "definition": "Fuel-efficient two-burn orbital maneuver between circular orbits using an elliptical transfer path."
          },
          {
            "id": "m3",
            "term": "Lagrange Point",
            "definition": "A position in space where gravitational forces and orbital motion balance, allowing a spacecraft to maintain a fixed position relative to two large bodies."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "VELOCITY",
            "hint": "Speed in a specific direction; crucial for determining orbital trajectories",
            "category": "Space & Science"
          },
          {
            "id": "w2",
            "targetWord": "TRAJECTORY",
            "hint": "The path followed by a projectile or spacecraft through space",
            "category": "Space & Science"
          }
        ]
      }
    },
    {
      "id": "lesson-3",
      "title": "Stellar Evolution and Cosmology",
      "moduleId": "mod-2",
      "moduleTitle": "Module 2: Astrophysics and Cosmic Evolution",
      "category": "Stars and the Universe",
      "icon": "⭐",
      "summary": "Students investigate the physical processes governing stellar structure, the Hertzsprung-Russell diagram, stellar nucleosynthesis, and the end states of stars (white dwarfs, neutron stars, black holes), concluding with Hubble's law, cosmic expansion, and the Big Bang model.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Stars are massive spheres of plasma held in hydrostatic equilibrium, where the inward crush of gravity is exactly balanced by outward pressure from nuclear fusion in the core. A star's position on the Hertzsprung-Russell (H-R) diagram—plotting luminosity against surface temperature—reveals its evolutionary stage and mass. Main sequence stars like the Sun fuse hydrogen into helium; as fuel depletes, stars evolve into red giants or supergiants. Low-mass stars end as white dwarfs, while massive stars explode as supernovae, leaving neutron stars or black holes. On the largest scale, Edwin Hubble discovered that galaxies recede from us at speeds proportional to their distance (v = H₀d), indicating an expanding universe that originated in a hot, dense state known as the Big Bang.",
          "keyPoints": [
            "Hydrostatic equilibrium balances gravitational contraction against thermal pressure from fusion.",
            "The H-R diagram classifies stars by luminosity and temperature, revealing main sequence, giants, and white dwarfs.",
            "Hubble's law v = H₀d provides observational evidence for cosmic expansion and the Big Bang."
          ],
          "example": "A star is like a pressure cooker: gravity tries to collapse it inward, while the heat from fusion pushes outward. As long as these forces balance, the star remains stable; when fuel runs out, the balance breaks and the star evolves or collapses."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "1. In a protostar, gravitational contraction heats the core until hydrogen fusion begins via the proton-proton chain or CNO cycle, marking entry onto the main sequence. 2. The star remains stable for billions of years as hydrostatic equilibrium maintains constant radius and temperature. 3. When core hydrogen is exhausted, the core contracts and heats while the outer layers expand and cool, forming a red giant. 4. For low-mass stars, helium fusion begins in a flash, followed by ejection of outer layers as a planetary nebula, leaving a carbon-oxygen white dwarf supported by electron degeneracy pressure. 5. For high-mass stars, successive fusion stages create heavier elements up to iron; once iron accumulates, fusion stops producing energy, the core collapses, and a supernova explosion disperses elements into space. 6. The remnant becomes a neutron star (supported by neutron degeneracy pressure) or, if mass exceeds roughly 3 solar masses, a black hole. 7. Cosmologically, the expansion of space stretches light wavelengths (cosmological redshift), and the cosmic microwave background is the cooled afterglow of the Big Bang.",
          "keyPoints": [
            "Electron degeneracy pressure supports white dwarfs against gravity; neutron degeneracy pressure supports neutron stars.",
            "Iron is the end product of stellar fusion because fusing iron consumes rather than releases energy.",
            "Cosmological redshift z = Δλ/λ indicates how much the universe has expanded since light was emitted."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "Betelgeuse, a red supergiant in Orion, has exhausted its core hydrogen and is fusing heavier elements. It is expected to explode as a Type II supernova within the next 100,000 years, briefly outshining its entire galaxy. The Crab Nebula (M1) is the remnant of a supernova observed in 1054 CE, now containing a rapidly spinning pulsar (neutron star) at its center. The Hubble Space Telescope's observations of distant Type Ia supernovae revealed that cosmic expansion is accelerating, attributed to dark energy. These observations refine the value of the Hubble constant and the estimated age of the universe (~13.8 billion years).",
          "keyPoints": [
            "Type Ia supernovae serve as standard candles for measuring cosmic distances due to their consistent peak luminosity.",
            "Pulsars are rotating neutron stars emitting beams of electromagnetic radiation detected as regular pulses.",
            "Dark energy constitutes approximately 68% of the universe's energy density and drives accelerated expansion."
          ],
          "example": "A white dwarf is roughly Earth-sized but contains a mass comparable to the Sun; a teaspoon of its material would weigh several tons on Earth."
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "The Chandrasekhar limit (~1.44 solar masses) defines the maximum mass of a stable white dwarf; exceeding it leads to collapse or Type Ia supernova if accreting matter. The Tolman-Oppenheimer-Volkoff limit similarly constrains neutron star masses. Students should distinguish between apparent brightness (observed flux) and absolute luminosity (intrinsic output), and understand that the universe has no center—expansion occurs everywhere simultaneously. Current cosmology includes dark matter (invisible mass detected gravitationally) and dark energy, neither of which is fully understood, representing frontier research questions.",
          "keyPoints": [
            "The cosmic microwave background provides a snapshot of the universe approximately 380,000 years after the Big Bang.",
            "Stellar nucleosynthesis produces essentially all elements heavier than helium, including those in planets and living organisms.",
            "The ultimate fate of the universe depends on the density parameter Ω and the behavior of dark energy."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Explain hydrostatic equilibrium and the role of nuclear fusion in stellar stability.",
        "Interpret the Hertzsprung-Russell diagram to classify stars and predict evolutionary paths.",
        "Describe the evidence for cosmic expansion, the Big Bang, and the roles of dark matter and dark energy."
      ],
      "vocabulary": [
        {
          "term": "Hertzsprung-Russell Diagram",
          "definition": "A scatter plot of stars showing the relationship between absolute luminosity and spectral type or surface temperature, used to classify stellar evolutionary stages.",
          "pronunciation": "HERTS-sprung ROO-sul DYE-uh-gram",
          "exampleSentence": "Most stars, including the Sun, fall along the diagonal band called the main sequence on the Hertzsprung-Russell diagram."
        },
        {
          "term": "Nucleosynthesis",
          "definition": "The process by which stars create new atomic nuclei through nuclear fusion, producing elements from helium up to iron and beyond during supernovae.",
          "pronunciation": "noo-klee-oh-SIN-theh-sis",
          "exampleSentence": "The calcium in your bones and the iron in your blood were forged by nucleosynthesis inside ancient stars."
        },
        {
          "term": "Cosmological Redshift",
          "definition": "The stretching of light wavelengths due to the expansion of space, observed as a shift toward the red end of the spectrum for distant galaxies.",
          "pronunciation": "koz-moh-LOJ-ih-kul RED-shift",
          "exampleSentence": "The greater the cosmological redshift of a galaxy, the farther away it is and the faster the universe has expanded since its light was emitted."
        }
      ],
      "fact": "The atoms in your body—except for hydrogen—were manufactured inside stars that lived and died billions of years before the solar system formed.",
      "video": {
        "title": "Birth of the Solar System | National Geographic",
        "youtubeId": "B1AXbpYndGc",
        "channel": "National Geographic",
        "description": "Explore the gravitational collapse of the solar nebula and how planetary accretion formed the rocky and gas worlds."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which force balances gravity to maintain hydrostatic equilibrium in a main-sequence star?",
          "options": [
            "Electromagnetic force",
            "Thermal pressure from nuclear fusion",
            "Dark energy",
            "Centrifugal force"
          ],
          "correctIndex": 1,
          "explanation": "Outward thermal pressure generated by nuclear fusion in the core balances the inward pull of gravity, keeping the star stable.",
          "difficulty": "Foundational",
          "conceptTested": "Stellar Evolution and Cosmology Core Mechanism"
        },
        {
          "id": "q2",
          "question": "According to Hubble's law, if Galaxy A is twice as far from Earth as Galaxy B, how do their recessional velocities compare?",
          "options": [
            "Galaxy A moves twice as fast",
            "Galaxy A moves half as fast",
            "They move at the same speed",
            "Galaxy A moves four times as fast"
          ],
          "correctIndex": 0,
          "explanation": "Hubble's law states v = H₀d, meaning recessional velocity is directly proportional to distance. Doubling the distance doubles the velocity.",
          "difficulty": "Application",
          "conceptTested": "Stellar Evolution and Cosmology Core Mechanism"
        }
      ],
      "activity": {
        "title": "Stellar Classification Lab",
        "instruction": "Plot five stars with given temperature and luminosity values on a blank Hertzsprung-Russell diagram. Identify which are main sequence, red giants, supergiants, or white dwarfs. Then estimate the age of the universe using a simplified Hubble constant value.",
        "prompt": "If all elements heavier than hydrogen were created in stars, what does that imply about the origin of the material that formed Earth and human beings?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Hydrostatic Equilibrium",
            "definition": "The balance between inward gravitational force and outward thermal pressure that keeps a star stable."
          },
          {
            "id": "m2",
            "term": "Chandrasekhar Limit",
            "definition": "The maximum mass (about 1.44 solar masses) of a stable white dwarf supported by electron degeneracy pressure."
          },
          {
            "id": "m3",
            "term": "Cosmic Microwave Background",
            "definition": "The faint afterglow of the Big Bang, observed as microwave radiation filling the universe."
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "SUPERNOVA",
            "hint": "A catastrophic stellar explosion that can outshine an entire galaxy",
            "category": "Space & Science"
          },
          {
            "id": "w2",
            "targetWord": "DISCOVERY",
            "hint": "The stretching of light to longer wavelengths due to the expansion of the universe",
            "category": "Space & Science"
          }
        ]
      }
    }
  ]
},
{
  "id": "biology-photosynthesis",
  "title": "Photosynthesis & Molecular Machinery of Life",
  "subject": "Nature & Biology",
  "grade": "Grade 7",
  "description": "A comprehensive three-lesson course exploring how plant cells capture sunlight, convert it into chemical energy, and build the sugar molecules that power nearly all life on Earth. Students investigate chloroplast structure, the light-dependent reactions, the Calvin cycle, and the interdependent relationship between photosynthesis and cellular respiration.",
  "color": "green",
  "icon": "🌿",
  "difficulty": "Explorer",
  "estimatedMinutes": 90,
  "tags": [
    "Photosynthesis",
    "Chloroplast",
    "Light Energy",
    "Carbon Cycle",
    "Cellular Respiration",
    "Glucose"
  ],
  "creatorId": "curio-faculty",
  "createdAt": "2026-01-01T00:00:00Z",
  "sourceNote": "Curio AI Life Sciences Series",
  "isCommunity": true,
  "learningObjectives": [
    "Master fundamental principles and frameworks of Photosynthesis & Molecular Machinery of Life",
    "Analyze key real-world case studies and structural mechanisms",
    "Apply conceptual knowledge through scenario problem solving",
    "Demonstrate accredited mastery on graded evaluations"
  ],
  "skillsGained": [
    "Nature & Biology",
    "Grade 7 Science",
    "Critical Analysis",
    "Conceptual Problem Solving"
  ],
  "prerequisites": [
    "Foundational curiosity in Nature & Biology"
  ],
  "instructorRole": "Curio Senior Faculty & Curio AI",
  "modules": [
    {
      "id": "mod-1",
      "title": "Module 1: The Solar Power Plant - Capturing Light Energy",
      "description": "Students explore the architecture of the chloroplast and the light-dependent reactions, learning how pigment molecules trap photons and convert solar energy into ATP and NADPH.",
      "lessonIds": [
        "lesson-1",
        "lesson-2"
      ]
    },
    {
      "id": "mod-2",
      "title": "Module 2: The Molecular Assembly Line - Building Sugar from Air",
      "description": "Students investigate the Calvin cycle, the chemical equation of photosynthesis, and how the sugar produced connects to cellular respiration and the global carbon cycle.",
      "lessonIds": [
        "lesson-3"
      ]
    }
  ],
  "lessons": [
    {
      "id": "lesson-1",
      "title": "The Chloroplast: Nature's Solar Panel",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: The Solar Power Plant - Capturing Light Energy",
      "category": "Cellular Organelles",
      "icon": "🔬",
      "summary": "Students learn the internal structure of the chloroplast, including thylakoids, stroma, grana, and chlorophyll, and how these components work together like a solar power plant to capture light energy.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "Imagine a leaf as a city filled with thousands of tiny solar power plants called chloroplasts. Inside each chloroplast, stacks of disc-shaped sacs called thylakoids are piled up like coins in columns named grana. These thylakoid membranes contain chlorophyll, a green pigment that acts like a solar panel, absorbing red and blue light while reflecting green light, which is why leaves look green to our eyes. The fluid-filled space surrounding the grana is called the stroma, where the factory's assembly work happens. Just as a power plant needs a building to house its turbines, the chloroplast uses its membrane system to organize the machinery that converts sunlight into chemical energy.",
          "keyPoints": [
            "Chloroplasts are the organelles where photosynthesis occurs in plant cells.",
            "Thylakoids are disc-shaped sacs stacked into grana within the chloroplast.",
            "Chlorophyll is the green pigment that absorbs sunlight for energy conversion.",
            "The stroma is the fluid space outside the thylakoids where sugar is built."
          ],
          "example": "Think of the chloroplast as a solar-powered factory: the thylakoid membranes are the solar panels on the roof, and the stroma is the factory floor where products are assembled."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "Light energy enters the chloroplast and strikes chlorophyll molecules embedded in the thylakoid membrane. This energy excites electrons, boosting them to a higher energy level. These high-energy electrons travel through an electron transport chain embedded in the membrane, similar to electrons moving through wires in a circuit. As electrons move, their energy is used to pump hydrogen ions across the membrane, creating a concentration gradient. When hydrogen ions flow back through an enzyme called ATP synthase, the enzyme spins like a waterwheel and produces ATP, an energy-carrying molecule. Meanwhile, water molecules are split apart to replace the lost electrons, releasing oxygen gas as a byproduct. The captured energy is stored temporarily in ATP and another carrier called NADPH, which are then shipped to the stroma for the next stage of photosynthesis.",
          "keyPoints": [
            "Chlorophyll absorbs light energy and excites electrons to a higher energy state.",
            "An electron transport chain moves electrons through the thylakoid membrane.",
            "ATP synthase uses hydrogen ion flow to manufacture ATP energy molecules.",
            "Water is split during this process, releasing oxygen gas into the atmosphere."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "Consider a cornfield on a sunny summer morning. Each corn plant contains millions of chloroplasts in its leaves. As sunlight strikes the field, chlorophyll molecules in every leaf begin capturing photons simultaneously. The collective output of these microscopic power plants is enormous: an acre of corn can absorb enough solar energy to power dozens of homes while releasing tons of oxygen into the air. Farmers understand this machinery so well that they plant crops in rows to maximize sunlight exposure, knowing that shaded leaves cannot power their chloroplasts efficiently.",
          "keyPoints": [
            "Crop yield depends on how efficiently chloroplasts capture available sunlight.",
            "Agricultural practices like row spacing are designed to optimize light capture.",
            "Photosynthesis in fields produces oxygen at a scale that affects local air quality."
          ]
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "Not all light is equal for photosynthesis. Chlorophyll absorbs red and blue wavelengths most effectively but reflects green wavelengths. Accessory pigments like carotenoids can capture some additional wavelengths and protect the plant from excess light damage. The light-dependent reactions must happen in the thylakoid membranes because the membrane creates the compartment needed to build up hydrogen ion concentration. Without this membrane structure, the energy from sunlight could not be converted into chemical energy efficiently.",
          "keyPoints": [
            "Chlorophyll reflects green light, giving plants their characteristic color.",
            "The thylakoid membrane is essential for creating the proton gradient that powers ATP synthase.",
            "Light-dependent reactions produce ATP, NADPH, and oxygen using water and sunlight.",
            "ATP and NADPH are energy carriers that transport captured energy to the Calvin cycle."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Identify the major structures of the chloroplast and their functions",
        "Explain how chlorophyll captures light energy and initiates electron flow",
        "Describe how ATP synthase converts ion flow into chemical energy"
      ],
      "vocabulary": [
        {
          "term": "Chloroplast",
          "definition": "The organelle in plant cells where photosynthesis takes place, containing thylakoids and stroma.",
          "pronunciation": "KLOR-oh-plast",
          "exampleSentence": "The chloroplast captures sunlight to produce food for the plant cell."
        },
        {
          "term": "Thylakoid",
          "definition": "A disc-shaped sac inside the chloroplast where light-dependent reactions occur.",
          "pronunciation": "THY-lah-koyd",
          "exampleSentence": "Stacks of thylakoids form grana within the chloroplast."
        },
        {
          "term": "Chlorophyll",
          "definition": "The green pigment in chloroplasts that absorbs light energy for photosynthesis.",
          "pronunciation": "KLOR-oh-fill",
          "exampleSentence": "Chlorophyll makes leaves appear green because it reflects green light."
        },
        {
          "term": "Stroma",
          "definition": "The fluid-filled space surrounding the thylakoids inside a chloroplast.",
          "pronunciation": "STROH-mah",
          "exampleSentence": "The Calvin cycle takes place in the stroma of the chloroplast."
        }
      ],
      "fact": "A single square millimeter of leaf can contain half a million chloroplasts.",
      "video": {
        "title": "Photosynthesis: Crash Course Biology #8",
        "youtubeId": "sQK3Yr4Sc_k",
        "channel": "CrashCourse",
        "description": "Hank Green explains the light reactions and Calvin cycle, demonstrating how solar energy is converted into chemical energy."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which part of the chloroplast contains chlorophyll and functions like a solar panel?",
          "options": [
            "Stroma",
            "Thylakoid membrane",
            "Cell wall",
            "Mitochondria"
          ],
          "correctIndex": 1,
          "explanation": "The thylakoid membrane contains chlorophyll molecules embedded within it, where light energy is absorbed and converted into chemical energy during the light-dependent reactions.",
          "difficulty": "Foundational",
          "conceptTested": "The Chloroplast: Nature's Solar Panel Core Mechanism"
        },
        {
          "id": "q2",
          "question": "What gas is released as a byproduct when water molecules are split during the light-dependent reactions?",
          "options": [
            "Carbon dioxide",
            "Nitrogen",
            "Oxygen",
            "Hydrogen"
          ],
          "correctIndex": 2,
          "explanation": "When water is split to replace electrons lost by chlorophyll, oxygen gas is released as a byproduct, which exits the leaf and enters the atmosphere.",
          "difficulty": "Application",
          "conceptTested": "The Chloroplast: Nature's Solar Panel Core Mechanism"
        }
      ],
      "activity": {
        "title": "Build a Chloroplast Model",
        "instruction": "Draw or construct a model of a chloroplast showing the outer membrane, stroma, grana, thylakoids, and chlorophyll. Label where light energy enters and where oxygen is released.",
        "prompt": "If a plant is kept in complete darkness, what happens to its chloroplasts and why?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Chloroplast",
            "definition": "Organelle where photosynthesis occurs in plant cells"
          },
          {
            "id": "m2",
            "term": "Thylakoid",
            "definition": "Disc-shaped sac stacked into grana where light reactions happen"
          },
          {
            "id": "m3",
            "term": "Stroma",
            "definition": "Fluid-filled space surrounding thylakoids inside the chloroplast"
          },
          {
            "id": "m4",
            "term": "Chlorophyll",
            "definition": "Green pigment that absorbs sunlight for energy conversion"
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "ORGANELLE",
            "hint": "A specialized structure inside a cell, like a chloroplast",
            "category": "Nature & Biology"
          },
          {
            "id": "w2",
            "targetWord": "PIGMENT",
            "hint": "A colored substance that absorbs light, such as chlorophyll",
            "category": "Nature & Biology"
          }
        ]
      }
    },
    {
      "id": "lesson-2",
      "title": "Light-Dependent Reactions: Converting Sunlight to Chemical Energy",
      "moduleId": "mod-1",
      "moduleTitle": "Module 1: The Solar Power Plant - Capturing Light Energy",
      "category": "Energy Conversion",
      "icon": "⚡",
      "summary": "Students trace the exact sequence of the light-dependent reactions, including photon absorption, electron transport, ATP synthesis, NADPH formation, and oxygen release from water splitting.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "The light-dependent reactions are like a hydroelectric dam built inside the chloroplast. Sunlight is the rain that fills the reservoir. Chlorophyll molecules act as the intake gates, capturing photons and releasing energetic electrons. These electrons flow through a series of protein complexes in the thylakoid membrane, just as water flows through turbines. The flow of electrons pumps hydrogen ions into the thylakoid interior, creating pressure like water behind a dam. When these ions rush back out through ATP synthase, they spin the enzyme and generate ATP, the cell's rechargeable battery. At the end of the chain, electrons combine with NADP+ to form NADPH, another energy carrier. Oxygen bubbles out as waste when water molecules are split to replenish the electrons.",
          "keyPoints": [
            "Light-dependent reactions occur in the thylakoid membranes of chloroplasts.",
            "Sunlight energy is converted into chemical energy stored in ATP and NADPH.",
            "Water is split, releasing oxygen gas as a byproduct.",
            "These reactions require light and cannot happen in darkness."
          ],
          "example": "Think of ATP as a rechargeable battery and NADPH as an energy-rich delivery truck. Both are produced in the light reactions and delivered to the Calvin cycle to power sugar production."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "Step 1: Photon Absorption. Light strikes photosystem II, and chlorophyll absorbs a photon, exciting an electron to a higher energy level. Step 2: Electron Transport Chain. The high-energy electron passes through a chain of proteins embedded in the thylakoid membrane. As it moves, energy is released and used to pump hydrogen ions (H+) from the stroma into the thylakoid space. Step 3: Water Splitting. To replace the electron lost by photosystem II, an enzyme splits a water molecule into electrons, hydrogen ions, and oxygen gas. Step 4: ATP Formation. Hydrogen ions flow back out of the thylakoid space through ATP synthase, spinning the enzyme and producing ATP from ADP and phosphate. Step 5: Photosystem I and NADPH. Light re-energizes electrons at photosystem I, which are then passed to NADP+ reductase, an enzyme that combines electrons with NADP+ and hydrogen to form NADPH. The products ATP and NADPH leave the thylakoid and enter the stroma.",
          "keyPoints": [
            "Photosystem II absorbs light first and passes excited electrons to the transport chain.",
            "Water splitting provides replacement electrons and releases oxygen gas.",
            "Hydrogen ions accumulate inside the thylakoid and flow through ATP synthase to make ATP.",
            "Photosystem I re-energizes electrons to produce NADPH from NADP+."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "Scientists studying algae in bioreactors measure oxygen production to calculate how fast the light-dependent reactions are running. By adjusting light intensity and color, they can maximize ATP and NADPH output, which increases the algae's growth rate. Some biofuel companies grow algae specifically because their chloroplasts efficiently convert sunlight into chemical energy stored as oils. Understanding the light reactions helps engineers design artificial photosynthesis systems that could one day generate clean fuel from sunlight and water.",
          "keyPoints": [
            "Oxygen production rate indicates how quickly light-dependent reactions occur.",
            "Light intensity and wavelength affect the efficiency of energy capture.",
            "Algae bioreactors apply photosynthesis principles to produce biofuels."
          ]
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "There are two photosystems working together: photosystem II and photosystem I. Despite the numbering, photosystem II actually acts first in the electron flow. The light-dependent reactions do not produce sugar directly; they only produce energy carriers (ATP and NADPH) and oxygen. The actual sugar building happens later in the Calvin cycle. Also, these reactions stop immediately in darkness because they require a constant supply of photons to energize electrons.",
          "keyPoints": [
            "Photosystem II operates before photosystem I in the electron transport sequence.",
            "ATP and NADPH are temporary energy carriers, not final food products.",
            "Oxygen released comes from water molecules, not from carbon dioxide.",
            "Light-dependent reactions require continuous light to function."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Trace the path of electrons through photosystems and the electron transport chain",
        "Explain how water splitting produces oxygen and replacement electrons",
        "Describe how ATP synthase generates ATP using a hydrogen ion gradient"
      ],
      "vocabulary": [
        {
          "term": "Photosystem",
          "definition": "A group of chlorophyll molecules and proteins that capture light energy in the thylakoid membrane.",
          "pronunciation": "FOH-toh-sis-tem",
          "exampleSentence": "Photosystem II captures light energy to begin the electron transport chain."
        },
        {
          "term": "ATP",
          "definition": "Adenosine triphosphate, the energy-carrying molecule cells use to power their activities.",
          "pronunciation": "A-T-P",
          "exampleSentence": "The chloroplast produces ATP during the light-dependent reactions."
        },
        {
          "term": "NADPH",
          "definition": "An electron-carrying molecule that transports energy to the Calvin cycle for sugar production.",
          "pronunciation": "en-AY-dih-PEE-en-H",
          "exampleSentence": "NADPH delivers high-energy electrons to help build glucose."
        },
        {
          "term": "Electron Transport Chain",
          "definition": "A series of proteins in the thylakoid membrane that move electrons and pump hydrogen ions.",
          "pronunciation": "ih-LEK-tron trans-port chayn",
          "exampleSentence": "Energy released by the electron transport chain pumps hydrogen ions into the thylakoid."
        }
      ],
      "fact": "The oxygen you breathe today was split from water molecules by photosynthesis in plants and phytoplankton.",
      "video": {
        "title": "Photosynthesis: Crash Course Biology #8",
        "youtubeId": "sQK3Yr4Sc_k",
        "channel": "CrashCourse",
        "description": "Hank Green explains the light reactions and Calvin cycle, demonstrating how solar energy is converted into chemical energy."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which molecule is split to provide replacement electrons during the light-dependent reactions?",
          "options": [
            "Carbon dioxide",
            "Glucose",
            "Water",
            "ATP"
          ],
          "correctIndex": 2,
          "explanation": "Water molecules are split by an enzyme to replace electrons lost by chlorophyll, releasing hydrogen ions and oxygen gas as products.",
          "difficulty": "Foundational",
          "conceptTested": "Light-Dependent Reactions: Converting Sunlight to Chemical Energy Core Mechanism"
        },
        {
          "id": "q2",
          "question": "What is the direct role of ATP synthase in the light-dependent reactions?",
          "options": [
            "Splitting water molecules",
            "Absorbing sunlight photons",
            "Producing ATP as hydrogen ions flow through it",
            "Transporting electrons to NADPH"
          ],
          "correctIndex": 2,
          "explanation": "ATP synthase is an enzyme that allows hydrogen ions to flow back across the membrane, using that flow to spin and manufacture ATP from ADP and phosphate.",
          "difficulty": "Application",
          "conceptTested": "Light-Dependent Reactions: Converting Sunlight to Chemical Energy Core Mechanism"
        }
      ],
      "activity": {
        "title": "Energy Carrier Relay",
        "instruction": "Create a flowchart showing the sequence: photon hits chlorophyll → electron excited → electron transport chain → water split → ATP made → NADPH made → oxygen released. Use arrows and labels for each step.",
        "prompt": "Why can't a plant make ATP in its chloroplasts during the night, even if water is available?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "ATP synthase",
            "definition": "Enzyme that produces ATP using hydrogen ion flow"
          },
          {
            "id": "m2",
            "term": "NADPH",
            "definition": "Energy carrier that delivers electrons to the Calvin cycle"
          },
          {
            "id": "m3",
            "term": "Oxygen",
            "definition": "Gas released when water molecules are split"
          },
          {
            "id": "m4",
            "term": "Photosystem II",
            "definition": "First photosystem to absorb light in the electron flow"
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "PHOTON",
            "hint": "A tiny packet of light energy",
            "category": "Nature & Biology"
          },
          {
            "id": "w2",
            "targetWord": "GRADIENT",
            "hint": "A difference in concentration across a space",
            "category": "Nature & Biology"
          }
        ]
      }
    },
    {
      "id": "lesson-3",
      "title": "The Calvin Cycle: Building Sugar from Thin Air",
      "moduleId": "mod-2",
      "moduleTitle": "Module 2: The Molecular Assembly Line - Building Sugar from Air",
      "category": "Carbon Fixation",
      "icon": "🍬",
      "summary": "Students explore the Calvin cycle in the stroma, learning how carbon dioxide is fixed into sugar using ATP and NADPH, and how photosynthesis connects to cellular respiration and the carbon cycle.",
      "slides": [
        {
          "title": "1. Big Picture & Intuition",
          "content": "The Calvin cycle is like an assembly line in the stroma that builds sugar molecules using raw materials from the air. The factory receives shipments of ATP and NADPH from the light-dependent reactions, which serve as power and parts. Carbon dioxide gas enters the leaf through tiny pores called stomata and diffuses into the stroma. An enzyme called RuBisCO grabs carbon dioxide and attaches it to a five-carbon sugar, starting a chain of reactions. Through a series of steps powered by ATP and NADPH, the factory produces glyceraldehyde-3-phosphate, a three-carbon sugar that can be combined to make glucose. For every six turns of the cycle, one glucose molecule is produced. The cycle is named after Melvin Calvin, who mapped out these reactions using radioactive carbon.",
          "keyPoints": [
            "The Calvin cycle occurs in the stroma of the chloroplast.",
            "Carbon dioxide from the air is the raw material for sugar production.",
            "ATP and NADPH from the light reactions power the Calvin cycle.",
            "RuBisCO is the enzyme that captures carbon dioxide to start the cycle."
          ],
          "example": "Imagine the Calvin cycle as a bakery: carbon dioxide is the flour delivered from outside, ATP and NADPH are the electricity and mixing bowls, and glucose is the finished loaf of bread."
        },
        {
          "title": "2. Step-by-Step Mechanisms",
          "content": "The Calvin cycle has three main phases. Phase 1: Carbon Fixation. RuBisCO attaches a carbon dioxide molecule to ribulose bisphosphate (RuBP), a five-carbon sugar, creating an unstable six-carbon compound that splits into two molecules of 3-phosphoglycerate. Phase 2: Reduction. ATP and NADPH from the light reactions convert 3-phosphoglycerate into glyceraldehyde-3-phosphate (G3P), a high-energy three-carbon sugar. Some G3P leaves the cycle to make glucose and other carbohydrates. Phase 3: Regeneration. The remaining G3P molecules are converted back into RuBP using more ATP, so the cycle can begin again. The cycle must turn six times to fix six carbon dioxide molecules and produce one glucose molecule (C6H12O6). The overall chemical equation for photosynthesis is: 6CO2 + 6H2O + light energy → C6H12O6 + 6O2.",
          "keyPoints": [
            "Carbon fixation attaches CO2 to RuBP using the enzyme RuBisCO.",
            "Reduction uses ATP and NADPH to produce G3P sugar molecules.",
            "Regeneration rebuilds RuBP so the cycle can continue.",
            "Six turns of the Calvin cycle produce one glucose molecule."
          ]
        },
        {
          "title": "3. Real-World Case Study",
          "content": "Greenhouse farmers sometimes pump extra carbon dioxide into their growing rooms to increase photosynthesis rates. Because carbon dioxide is the raw material for the Calvin cycle, adding more CO2 lets plants run the cycle faster and produce more sugar, leading to bigger tomatoes, lettuce, and flowers. This practice, called CO2 enrichment, shows how the availability of raw materials directly affects the output of the molecular assembly line. However, if light is limited, extra carbon dioxide cannot help because the light reactions cannot produce enough ATP and NADPH to power the cycle.",
          "keyPoints": [
            "Carbon dioxide enrichment increases plant growth in greenhouses.",
            "The Calvin cycle rate depends on both CO2 supply and energy from light reactions.",
            "Commercial agriculture applies photosynthesis knowledge to improve crop yields."
          ]
        },
        {
          "title": "4. Nuance & Key Takeaways",
          "content": "The Calvin cycle is sometimes called the light-independent reactions because it does not directly require light, but it depends on the ATP and NADPH produced by the light reactions. RuBisCO is the most abundant protein on Earth because plants need so much of it to capture carbon dioxide efficiently. Photosynthesis and cellular respiration are opposite processes: photosynthesis builds glucose and releases oxygen, while cellular respiration breaks down glucose and uses oxygen to release energy. The carbon atoms in your body were once carbon dioxide in the air, fixed by photosynthesis in plants or algae.",
          "keyPoints": [
            "The Calvin cycle uses ATP and NADPH but does not directly use light.",
            "RuBisCO is the most abundant protein on Earth.",
            "Photosynthesis and cellular respiration form a complementary cycle.",
            "Carbon from atmospheric CO2 becomes part of living organisms through photosynthesis."
          ]
        }
      ],
      "readingMinutes": 25,
      "learningObjectives": [
        "Describe the three phases of the Calvin cycle: fixation, reduction, and regeneration",
        "Write and interpret the overall equation for photosynthesis",
        "Explain the relationship between photosynthesis and cellular respiration"
      ],
      "vocabulary": [
        {
          "term": "Calvin Cycle",
          "definition": "The set of reactions in the stroma that uses ATP and NADPH to convert carbon dioxide into sugar.",
          "pronunciation": "KAL-vin sy-kul",
          "exampleSentence": "The Calvin cycle builds glucose using carbon dioxide from the air."
        },
        {
          "term": "Carbon Dioxide",
          "definition": "A gas in the atmosphere that plants use as a carbon source for photosynthesis.",
          "pronunciation": "KAR-bon dy-OK-side",
          "exampleSentence": "Plants take in carbon dioxide through stomata in their leaves."
        },
        {
          "term": "RuBisCO",
          "definition": "The enzyme that captures carbon dioxide and starts the Calvin cycle.",
          "pronunciation": "roo-BIS-koh",
          "exampleSentence": "RuBisCO attaches carbon dioxide to a five-carbon sugar during fixation."
        },
        {
          "term": "Glucose",
          "definition": "A simple sugar with the formula C6H12O6 that stores chemical energy.",
          "pronunciation": "GLOO-kose",
          "exampleSentence": "Glucose is the main product of photosynthesis and food for the plant."
        }
      ],
      "fact": "RuBisCO is considered the most abundant protein on Earth because of the massive amount of photosynthesis happening globally.",
      "video": {
        "title": "Photosynthesis: Crash Course Biology #8",
        "youtubeId": "sQK3Yr4Sc_k",
        "channel": "CrashCourse",
        "description": "Hank Green explains the light reactions and Calvin cycle, demonstrating how solar energy is converted into chemical energy."
      },
      "quiz": [
        {
          "id": "q1",
          "question": "Which enzyme captures carbon dioxide to begin the Calvin cycle?",
          "options": [
            "ATP synthase",
            "RuBisCO",
            "Chlorophyll",
            "NADPH"
          ],
          "correctIndex": 1,
          "explanation": "RuBisCO is the enzyme that attaches carbon dioxide to RuBP during the carbon fixation phase of the Calvin cycle.",
          "difficulty": "Foundational",
          "conceptTested": "The Calvin Cycle: Building Sugar from Thin Air Core Mechanism"
        },
        {
          "id": "q2",
          "question": "What is the overall chemical equation for photosynthesis?",
          "options": [
            "C6H12O6 + 6O2 → 6CO2 + 6H2O + energy",
            "6CO2 + 6H2O + light → C6H12O6 + 6O2",
            "6O2 + 6H2O → C6H12O6 + 6CO2",
            "C6H12O6 → 6CO2 + 6H2O + ATP"
          ],
          "correctIndex": 1,
          "explanation": "Photosynthesis uses carbon dioxide, water, and light energy to produce glucose and oxygen, as shown in the equation 6CO2 + 6H2O + light → C6H12O6 + 6O2.",
          "difficulty": "Application",
          "conceptTested": "The Calvin Cycle: Building Sugar from Thin Air Core Mechanism"
        }
      ],
      "activity": {
        "title": "Carbon Journey Map",
        "instruction": "Draw the path of a carbon atom from carbon dioxide in the air through the Calvin cycle to become part of a glucose molecule. Label where ATP and NADPH are used.",
        "prompt": "How are photosynthesis and cellular respiration like opposite sides of the same coin?",
        "matchingPairs": [
          {
            "id": "m1",
            "term": "Calvin Cycle",
            "definition": "Stroma reactions that build sugar from carbon dioxide"
          },
          {
            "id": "m2",
            "term": "RuBisCO",
            "definition": "Enzyme that fixes carbon dioxide in the Calvin cycle"
          },
          {
            "id": "m3",
            "term": "Glucose",
            "definition": "Six-carbon sugar produced by photosynthesis"
          },
          {
            "id": "m4",
            "term": "Stroma",
            "definition": "Fluid space where the Calvin cycle occurs"
          }
        ],
        "wordPuzzles": [
          {
            "id": "w1",
            "targetWord": "CARBON",
            "hint": "Element that forms the backbone of sugar molecules",
            "category": "Nature & Biology"
          },
          {
            "id": "w2",
            "targetWord": "CYCLE",
            "hint": "A repeating series of reactions, like the Calvin cycle",
            "category": "Nature & Biology"
          }
        ]
      }
    }
  ]
}
];

export function generateLearnerId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join('');
}

export function getSavedLearner(): Learner | null {
  try {
    const raw = localStorage.getItem(LEARNER_KEY);
    return raw ? (JSON.parse(raw) as Learner) : null;
  } catch {
    return null;
  }
}

export function saveLearner(learner: Learner): void {
  try {
    writeKey(LEARNER_KEY, JSON.stringify(learner));
  } catch (err) {
    console.error('Failed to save learner:', err);
  }
}

export function createDefaultLearner(grade = 'Grade 5'): Learner {
  const learner: Learner = {
    id: generateLearnerId(),
    name: 'Curious Explorer',
    grade,
    avatar: '🌈',
    xp: 120,
    streak: 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
    badges: ['First Spark'],
    createdAt: new Date().toISOString(),
  };
  saveLearner(learner);
  return learner;
}

export function updateLearnerStreak(learner: Learner): Learner {
  const today = new Date().toISOString().split('T')[0];
  if (learner.lastActiveDate === today) {
    return learner;
  }

  const lastDate = new Date(learner.lastActiveDate);
  const currentDate = new Date(today);
  const diffDays = Math.round((currentDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));

  let newStreak = learner.streak;
  if (diffDays === 1) {
    newStreak += 1;
  } else if (diffDays > 1) {
    newStreak = 1;
  }

  const updated: Learner = {
    ...learner,
    streak: newStreak,
    lastActiveDate: today,
  };
  saveLearner(updated);
  return updated;
}

export function addLearnerXp(amount: number, reason?: string): { learner: Learner; newBadges: string[] } {
  let learner = getSavedLearner() || createDefaultLearner();
  const nextXp = learner.xp + amount;
  const newBadges: string[] = [];

  const checkBadge = (name: string, condition: boolean) => {
    if (condition && !learner.badges.includes(name)) {
      newBadges.push(name);
    }
  };

  checkBadge('Curious Mind', nextXp >= 200);
  checkBadge('Puzzle Master', nextXp >= 350);
  checkBadge('Quiz Champion', nextXp >= 500);
  checkBadge('Star Scholar', nextXp >= 800);
  checkBadge('Streak Legend', learner.streak >= 3);

  learner = {
    ...learner,
    xp: nextXp,
    badges: [...learner.badges, ...newBadges],
  };
  saveLearner(learner);
  return { learner, newBadges };
}

export function getEnrolledCourseIds(): string[] {
  try {
    const raw = localStorage.getItem(ENROLLED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : ['space-solar-system'];
  } catch {
    return ['space-solar-system'];
  }
}

export function saveEnrolledCourseIds(ids: string[]): void {
  try {
    writeKey(ENROLLED_KEY, JSON.stringify(ids));
  } catch (err) {
    console.error('Failed to save enrolled courses:', err);
  }
}

export function getCourseProgress(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : { 'space-solar-system': 1 };
  } catch {
    return { 'space-solar-system': 1 };
  }
}

export function saveCourseProgress(progress: Record<string, number>): void {
  try {
    writeKey(PROGRESS_KEY, JSON.stringify(progress));
  } catch (err) {
    console.error('Failed to save progress:', err);
  }
}

// Courses saved by older versions carry the underlying model's name in their
// attribution fields; show the product name instead.
const MODEL_NAME_RE = /nvidia\/[\w.:-]+|Nemotron(?: \d+(?:\.\d+)?)?(?:[ -]Super-VL)?/gi;

function scrubModelNames(course: Course): Course {
  const clean = (s?: string) => (s ? s.replace(MODEL_NAME_RE, 'Curio AI') : s);
  return { ...course, sourceNote: clean(course.sourceNote), instructorRole: clean(course.instructorRole) };
}

export function getCustomCourses(): Course[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_KEY);
    return raw ? (JSON.parse(raw) as Course[]).map(scrubModelNames) : [];
  } catch {
    return [];
  }
}

export function saveCustomCourse(course: Course): void {
  try {
    const existing = getCustomCourses();
    const filtered = existing.filter((c) => c.id !== course.id);
    const updated = [course, ...filtered];
    writeKey(CUSTOM_COURSES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save custom course:', err);
  }
}

export function getAllCourses(): Course[] {
  const custom = getCustomCourses();
  const customIds = new Set(custom.map((c) => c.id));
  const starters = STARTER_COURSES.filter((c) => !customIds.has(c.id));
  return [...custom, ...starters];
}

export function getQuizAnswers(): Record<string, Record<string, number>> {
  try {
    const raw = localStorage.getItem(QUIZ_ANSWERS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {};
  } catch {
    return {};
  }
}

export function saveQuizAnswer(courseId: string, questionId: string, selectedOptionIndex: number): void {
  try {
    const all = getQuizAnswers();
    if (!all[courseId]) all[courseId] = {};
    all[courseId][questionId] = selectedOptionIndex;
    writeKey(QUIZ_ANSWERS_KEY, JSON.stringify(all));
  } catch (err) {
    console.error('Failed to save quiz answer:', err);
  }
}

// -------------------------------------------------------------
// LEARNER NOTES STORAGE (COURSERA / UPGRAD NOTEBOOK)
// -------------------------------------------------------------
export function getLearnerNotes(courseId?: string): LearnerNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    const notes: LearnerNote[] = raw ? (JSON.parse(raw) as LearnerNote[]) : [];
    if (courseId) {
      return notes.filter((n) => n.courseId === courseId);
    }
    return notes;
  } catch {
    return [];
  }
}

export function saveLearnerNote(note: Omit<LearnerNote, 'id' | 'createdAt'> & { id?: string }): LearnerNote {
  const existing = getLearnerNotes();
  const newNote: LearnerNote = {
    id: note.id || 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    courseId: note.courseId,
    lessonId: note.lessonId,
    lessonTitle: note.lessonTitle,
    content: note.content,
    createdAt: new Date().toISOString(),
  };

  const filtered = existing.filter((n) => n.id !== newNote.id);
  const updated = [newNote, ...filtered];
  try {
    writeKey(NOTES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save learner note:', err);
  }
  return newNote;
}

export function deleteLearnerNote(noteId: string): void {
  try {
    addTombstone(`note:${noteId}`);
    const existing = getLearnerNotes();
    const updated = existing.filter((n) => n.id !== noteId);
    writeKey(NOTES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to delete learner note:', err);
  }
}

// -------------------------------------------------------------
// COURSE CERTIFICATES (COURSERA-STYLE VERIFIED CREDENTIALS)
// -------------------------------------------------------------
export function getAllCertificates(): CourseCertificate[] {
  try {
    const raw = localStorage.getItem(CERTIFICATES_KEY);
    return raw ? (JSON.parse(raw) as CourseCertificate[]) : [];
  } catch {
    return [];
  }
}

export function getCourseCertificate(courseId: string): CourseCertificate | null {
  const all = getAllCertificates();
  return all.find((c) => c.courseId === courseId) || null;
}

export function saveCourseCertificate(cert: CourseCertificate): void {
  try {
    const all = getAllCertificates();
    const filtered = all.filter((c) => c.courseId !== cert.courseId);
    const updated = [cert, ...filtered];
    writeKey(CERTIFICATES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save certificate:', err);
  }
}

// ---------------------------------------------------------------
// AI LEARNING PATHS
// ---------------------------------------------------------------

export function getLearningPaths(): LearningPath[] {
  try {
    const raw = localStorage.getItem(PATHS_KEY);
    return raw ? (JSON.parse(raw) as LearningPath[]) : [];
  } catch {
    return [];
  }
}

export function saveLearningPath(path: LearningPath): void {
  try {
    const all = getLearningPaths();
    const filtered = all.filter((p) => p.id !== path.id);
    writeKey(PATHS_KEY, JSON.stringify([path, ...filtered]));
  } catch (err) {
    console.error('Failed to save learning path:', err);
  }
}

export function deleteLearningPath(pathId: string): void {
  try {
    addTombstone(`path:${pathId}`);
    const all = getLearningPaths();
    writeKey(PATHS_KEY, JSON.stringify(all.filter((p) => p.id !== pathId)));
  } catch (err) {
    console.error('Failed to delete learning path:', err);
  }
}

export function markBlueprintGenerated(pathId: string, blueprintId: string, courseId: string): LearningPath[] {
  try {
    const all = getLearningPaths();
    const updated = all.map((p) =>
      p.id === pathId
        ? {
            ...p,
            blueprints: p.blueprints.map((b) => (b.id === blueprintId ? { ...b, generatedCourseId: courseId } : b)),
          }
        : p
    );
    writeKey(PATHS_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to update learning path blueprint:', err);
    return getLearningPaths();
  }
}

// ---------------------------------------------------------------
// FLASHCARD SRS STATE
// ---------------------------------------------------------------

export function getSrsStates(): Record<string, CardSrsState> {
  try {
    const raw = localStorage.getItem(SRS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, CardSrsState>) : {};
  } catch {
    return {};
  }
}

export function saveSrsState(state: CardSrsState): Record<string, CardSrsState> {
  try {
    const all = getSrsStates();
    const updated = { ...all, [state.cardId]: state };
    writeKey(SRS_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to save SRS state:', err);
    return getSrsStates();
  }
}

// ---------------------------------------------------------------
// DAILY CHALLENGE STATE
// ---------------------------------------------------------------

export function getDailyChallengeState(): DailyChallengeState | null {
  try {
    const raw = localStorage.getItem(DAILY_CHALLENGE_KEY);
    return raw ? (JSON.parse(raw) as DailyChallengeState) : null;
  } catch {
    return null;
  }
}

export function saveDailyChallengeState(state: DailyChallengeState): void {
  try {
    writeKey(DAILY_CHALLENGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save daily challenge state:', err);
  }
}
