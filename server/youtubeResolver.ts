import type { VideoResource } from '../src/types';

interface CuratedVideoEntry {
  keywords: string[];
  tiers?: ('primary' | 'elementary' | 'secondary' | 'advanced')[];
  video: VideoResource;
}

export function getGradeTier(grade: string): 'primary' | 'elementary' | 'secondary' | 'advanced' {
  const g = (grade || '').trim().toLowerCase();

  // 1. High School & Beyond / Advanced (Check first so 'grade 10', '11', '12' don't match 'grade 1')
  if (
    /\b(grade\s*(9|10|11|12)|9th|10th|11th|12th|high\s*school|advanced|college|university|adult)\b/i.test(g) ||
    g.includes('grade 9') ||
    g.includes('grade 10') ||
    g.includes('grade 11') ||
    g.includes('grade 12') ||
    g.includes('high school')
  ) {
    return 'advanced';
  }

  // 2. Middle School (Grades 6-8)
  if (
    /\b(grade\s*[6-8]|6th|7th|8th|middle\s*school)\b/i.test(g) ||
    g.includes('grade 6') ||
    g.includes('grade 7') ||
    g.includes('grade 8') ||
    g.includes('middle school')
  ) {
    return 'secondary';
  }

  // 3. Elementary (Grades 3-5)
  if (
    /\b(grade\s*[3-5]|3rd|4th|5th|elementary)\b/i.test(g) ||
    g.includes('grade 3') ||
    g.includes('grade 4') ||
    g.includes('grade 5') ||
    g.includes('elementary')
  ) {
    return 'elementary';
  }

  // 4. Early Primary (Kindergarten to Grade 2)
  if (
    /\b(kindergarten|preschool|pre-k|kinder|grade\s*[1-2](?!\d)|1st|2nd|primary)\b/i.test(g) ||
    g.includes('kindergarten') ||
    g.includes('grade 1') ||
    g.includes('grade 2') ||
    g.includes('primary')
  ) {
    return 'primary';
  }

  return 'elementary';
}

const CURATED_VIDEOS: CuratedVideoEntry[] = [
  // --- SPACE & SOLAR SYSTEM ---
  // Primary (K-2)
  {
    keywords: ['solar system', 'planet', 'planets', 'space', 'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'],
    tiers: ['primary'],
    video: {
      title: 'The Planet Song - 8 Planets of the Solar System',
      youtubeId: 'mQrlgH97v94',
      channel: 'Kids Learning Tube',
      description: 'A fun musical journey introducing the names, sizes, and order of the eight planets in our solar system.',
    },
  },
  // Elementary (3-5)
  {
    keywords: ['solar system', 'planet', 'planets', 'space', 'orbit', 'sun', 'mercury', 'venus', 'earth', 'mars'],
    tiers: ['elementary'],
    video: {
      title: 'Exploring Our Solar System: Planets and Space for Kids',
      youtubeId: 'Qd6nLM2QlWw',
      channel: 'FreeSchool',
      description: 'Journey through all eight planets of our solar system, learning their sizes, orbits, and unique surface features.',
    },
  },
  // Secondary (6-8)
  {
    keywords: ['solar system', 'astronomy', 'planet', 'orbit', 'space'],
    tiers: ['secondary'],
    video: {
      title: 'Solar System 101 | National Geographic',
      youtubeId: 'libKVRa01L8',
      channel: 'National Geographic',
      description: 'An authoritative scientific overview of the formation, physics, and scale of our planetary neighborhood.',
    },
  },
  // Advanced (9-12)
  {
    keywords: ['solar system', 'sun', 'star', 'gravity', 'astrophysics', 'formation', 'planetary science'],
    tiers: ['advanced'],
    video: {
      title: 'Birth of the Solar System | National Geographic',
      youtubeId: 'B1AXbpYndGc',
      channel: 'National Geographic',
      description: 'Explore the gravitational collapse of the solar nebula and how planetary accretion formed the rocky and gas worlds.',
    },
  },

  // --- BIOLOGY & PHOTOSYNTHESIS ---
  // Primary & Elementary (K-5)
  {
    keywords: ['photosynthesis', 'plant', 'plants', 'leaves', 'leaf', 'sunlight', 'chlorophyll', 'how plants grow'],
    tiers: ['primary', 'elementary'],
    video: {
      title: 'Photosynthesis | The Dr. Binocs Show',
      youtubeId: 'D1Ymc311XS8',
      channel: 'Peekaboo Kidz',
      description: 'Dr. Binocs explains how plants use sunlight, water, and air to make food through an engaging animated story.',
    },
  },
  // Secondary & Advanced (6-12)
  {
    keywords: ['photosynthesis', 'plant', 'chloroplast', 'chlorophyll', 'glucose', 'calvin cycle', 'cellular respiration'],
    tiers: ['secondary', 'advanced'],
    video: {
      title: 'Photosynthesis: Crash Course Biology #8',
      youtubeId: 'sQK3Yr4Sc_k',
      channel: 'CrashCourse',
      description: 'Hank Green explains the light reactions and Calvin cycle, demonstrating how solar energy is converted into chemical energy.',
    },
  },

  // --- WATER CYCLE & EARTH SCIENCE ---
  // Primary & Elementary (K-5)
  {
    keywords: ['water cycle', 'rain', 'clouds', 'evaporation', 'precipitation', 'condensation', 'water'],
    tiers: ['primary', 'elementary'],
    video: {
      title: 'The Water Cycle | The Dr. Binocs Show',
      youtubeId: 'ncORPosDrjI',
      channel: 'Peekaboo Kidz',
      description: 'Follow water droplets on their journey through evaporation, condensation, precipitation, and collection.',
    },
  },
  // Secondary & Advanced (6-12)
  {
    keywords: ['water cycle', 'hydrology', 'evaporation', 'precipitation', 'atmosphere', 'groundwater', 'transpiration'],
    tiers: ['secondary', 'advanced'],
    video: {
      title: 'How the Hydrologic Water Cycle Works',
      youtubeId: 'al-do-HGuIk',
      channel: 'National Science Foundation News',
      description: 'A scientific visualization of global water movement, atmospheric currents, and ecological water reservoirs.',
    },
  },

  // --- MATHEMATICS & FRACTIONS ---
  // Primary & Elementary (K-5)
  {
    keywords: ['fraction', 'fractions', 'numerator', 'denominator', 'equal parts', 'half', 'quarter', 'math'],
    tiers: ['primary', 'elementary'],
    video: {
      title: 'Fractions for Kids | Homeschool Pop',
      youtubeId: 'p33BYf1NDAE',
      channel: 'Homeschool Pop',
      description: 'Learn how fractions represent parts of a whole with colorful, easy-to-understand pizza and cookie visual examples.',
    },
  },
  // Secondary & Advanced (6-12)
  {
    keywords: ['fraction', 'fractions', 'math', 'ratios', 'proportions', 'algebra'],
    tiers: ['secondary', 'advanced'],
    video: {
      title: 'Math Antics: Adding and Subtracting Fractions',
      youtubeId: '5juto2ze8Lg',
      channel: 'mathantics',
      description: 'Master common denominators, simplifying fractions, and combining rational quantities with visual models.',
    },
  },

  // --- HISTORY & ANCIENT CIVILIZATIONS ---
  {
    keywords: ['ancient egypt', 'egypt', 'nile', 'pyramid', 'pyramids', 'pharaoh', 'hieroglyphics', 'history', 'civilization'],
    video: {
      title: 'Ancient Egypt 101 | National Geographic',
      youtubeId: 'hO1tzmi1V5g',
      channel: 'National Geographic',
      description: 'Explore the monumental pyramids, pharaohs, Nile flooding, and daily life along the ancient Nile River.',
    },
  },

  // --- ENERGY, FORCES & PHYSICS ---
  {
    keywords: ['energy', 'force', 'physics', 'motion', 'kinetic', 'potential', 'electricity', 'heat', 'power'],
    video: {
      title: "World's Most Asked Questions: What Is Energy?",
      youtubeId: 'CW0_S5YpYVo',
      channel: 'SciShow',
      description: 'Discover what energy actually is, how it transforms between potential and kinetic states, and why it powers everything.',
    },
  },

  // --- COMPUTER SCIENCE & AI ---
  {
    keywords: ['artificial intelligence', 'ai', 'machine learning', 'computer', 'code', 'coding', 'algorithm', 'robot', 'tech'],
    video: {
      title: 'Machine Learning & Artificial Intelligence: Crash Course',
      youtubeId: 'z-EtmaFJieY',
      channel: 'CrashCourse',
      description: 'Learn how computers learn from data, train neural networks, and make intelligent predictions in our modern world.',
    },
  },
];

export function resolveCuratedVideo(topic: string, lessonTitle = '', subject = '', grade = 'Grade 5'): VideoResource {
  const query = `${topic} ${lessonTitle} ${subject}`.toLowerCase();
  const targetTier = getGradeTier(grade);

  // 1. Try to find an entry matching BOTH keywords AND the grade tier
  for (const entry of CURATED_VIDEOS) {
    const matchesKeyword = entry.keywords.some((k) => query.includes(k));
    const matchesTier = !entry.tiers || entry.tiers.includes(targetTier);
    if (matchesKeyword && matchesTier) {
      return entry.video;
    }
  }

  // 2. Fall back to keyword match regardless of tier
  for (const entry of CURATED_VIDEOS) {
    if (entry.keywords.some((k) => query.includes(k))) {
      return entry.video;
    }
  }

  // 3. Fallback based on grade tier
  if (targetTier === 'primary') {
    return {
      title: 'The Planet Song - Solar System for Kids',
      youtubeId: 'mQrlgH97v94',
      channel: 'Kids Learning Tube',
      description: 'An engaging musical introduction to space and the worlds in our solar system.',
    };
  }

  if (targetTier === 'elementary') {
    return {
      title: 'Exploring Our Solar System: Planets and Space for Kids',
      youtubeId: 'Qd6nLM2QlWw',
      channel: 'FreeSchool',
      description: 'A visual journey exploring space, science, and the natural mechanics of our universe.',
    };
  }

  return {
    title: 'Solar System 101 | National Geographic',
    youtubeId: 'libKVRa01L8',
    channel: 'National Geographic',
    description: 'An authoritative scientific guide to the solar system, planetary formation, and cosmic physics.',
  };
}
