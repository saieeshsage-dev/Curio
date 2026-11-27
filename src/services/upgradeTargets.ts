import type { GenerationRequest } from '../types';

// Starter courses that "AI Upgrade All Courses" regenerates in full depth.
// Each keeps its id so the upgraded version replaces the starter in place.
export const UPGRADE_TARGETS: Array<{ id: string; request: GenerationRequest }> = [
  {
    id: 'space-solar-system',
    request: {
      topic: 'Our Solar System: Cosmic Neighbours',
      grade: 'Grade 5',
      subject: 'Space & Science',
      lessonCount: 3,
      text: 'The Solar System consists of our central star, the Sun, and eight major planets bound by gravity: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune, plus dwarf planets like Pluto, moons, and the asteroid belt. The inner rocky worlds have solid silicate surfaces, while the outer gas and ice giants possess colossal atmospheres and ring systems.',
    },
  },
  {
    id: 'math-fractions',
    request: {
      topic: 'Fraction Quest: Pizza, Portions & Proportional Reasoning',
      grade: 'Grade 5',
      subject: 'Maths',
      lessonCount: 2,
      text: 'A fraction represents an equal part of a whole unit. The denominator reveals the total equal divisions, while the numerator enumerates the selected parts. Equivalent fractions represent identical magnitudes through scaling. Fractional arithmetic powers culinary scaling, engineering proportions, and financial reasoning.',
    },
  },
  {
    id: 'astrophysics-solar-system',
    request: {
      topic: 'Astrophysics & Orbital Mechanics',
      grade: 'Grade 10',
      subject: 'Space & Science',
      lessonCount: 3,
      text: 'Keplers three laws of planetary motion govern elliptical celestial mechanics, equal areas swept in equal time intervals, and harmonic period-distance relationships. Newtons universal gravitation unifies these dynamics with gravitational potential energy, orbital velocities, escape velocities, and gravitational slingshots.',
    },
  },
  {
    id: 'biology-photosynthesis',
    request: {
      topic: 'Photosynthesis & Molecular Machinery of Life',
      grade: 'Grade 7',
      subject: 'Nature & Biology',
      lessonCount: 3,
      text: 'Photosynthesis transforms electromagnetic solar radiation into bio-available chemical potential within plant chloroplasts. Thylakoid light reactions utilize chlorophyll to photolyze water, producing ATP, NADPH, and molecular oxygen. In the stroma, the Calvin cycle fixes atmospheric carbon dioxide into glucose molecules.',
    },
  },
];
