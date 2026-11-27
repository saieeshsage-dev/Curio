import type { Course, GenerationRequest } from './types.ts';
import { getGradeTier, resolveCuratedVideo } from './youtubeResolver.ts';

// Offline preview course, used only by the local dev server when no AI key is
// configured. Not deployed to Supabase, which always has the key.
// Content-Aware Multi-Module, Multi-Slide, Grade-Adaptive Fallback Generator
export function generateSampleCourse(req: GenerationRequest): Course {
  const { grade, subject, topic = '', fileName = 'Your Study Material', text = '' } = req;
  const courseTitle = topic.trim() || (fileName ? fileName.replace(/\.[^/.]+$/, '') : `${subject} Adventure`);
  const safeTitle = courseTitle.charAt(0).toUpperCase() + courseTitle.slice(1);

  const tier = getGradeTier(grade);
  const isPrimary = tier === 'primary';
  const isElementary = tier === 'elementary';
  const isMiddle = tier === 'secondary';
  const isAdvanced = tier === 'advanced';

  const combinedContent = (courseTitle + ' ' + text).toLowerCase();
  const isSolar = /solar|planet|space|astronomy|sun|orbit|mars|earth|jupiter|saturn/i.test(combinedContent);

  // SOLAR SYSTEM GROUNDED COURSE WITH GRADE-ADAPTIVE SLIDES & ACTIVITIES
  if (isSolar) {
    if (isPrimary) {
      // KINDERGARTEN - GRADE 2 (Primary)
      return {
        id: 'course-' + Date.now().toString(36),
        title: 'Our Solar System: Magic Worlds in the Sky',
        subject: 'Space & Science',
        grade,
        description: `Come travel through space! Meet the warm yellow Sun and eight friendly planets in your ${grade} adventure.`,
        color: 'violet',
        icon: '🪐',
        difficulty: 'Beginner',
        estimatedMinutes: 15,
        tags: ['Space', 'Sun', 'Planets', grade],
        creatorId: 'curio-learner',
        createdAt: new Date().toISOString(),
        sourceNote: `Transformed from ${fileName}`,
        isCommunity: false,
        modules: [
          {
            id: 'mod-1',
            title: 'Module 1: The Bright Sun & Our Home',
            description: 'Meet the big, warm Sun and the planet we live on!',
            lessonIds: ['sol-p1', 'sol-p2'],
          },
        ],
        lessons: [
          {
            id: 'sol-p1',
            title: 'Meet Our Big Warm Sun',
            moduleId: 'mod-1',
            moduleTitle: 'Module 1: The Bright Sun & Our Home',
            category: 'THE GIANT STAR',
            icon: '☀️',
            summary: 'The Sun is a giant, bright star that gives us light, warmth, and smiles every day.',
            slides: [
              {
                title: '1. Hello, Big Bright Sun!',
                content:
                  'Look up at the daytime sky! That bright glowing circle is our **Sun**. The Sun is actually a star, just like the twinkling stars you see at bedtime, but it is much closer to us. It gives us cozy warm heat and bright daylight so plants can grow and we can play outside!',
                keyPoints: [
                  'The Sun is a huge star at the center of our space family.',
                  'It brings light and warmth to Earth every morning.',
                ],
                example: 'Think of the Sun like a giant cozy campfire in the middle of space!',
              },
              {
                title: '2. We Spin Around the Sun!',
                content:
                  'Did you know our Earth is constantly moving? Earth travels around the Sun in a giant circle called an **orbit (OR-bit)**. An invisible space power called **gravity (GRAV-ih-tee)** gently holds all the planets so they do not float away into the dark!',
                keyPoints: [
                  'Earth takes one whole year (365 days) to walk around the Sun.',
                  'Gravity holds our feet safely on the ground!',
                ],
              },
            ],
            fact: 'The Sun is so big that you could fit one million Earths inside it like bouncy balls in a giant toy chest!',
            video: resolveCuratedVideo('solar system', 'Meet Our Big Warm Sun', 'Space & Science', grade),
            quiz: [
              {
                id: 'pq-1',
                question: 'What is the Sun?',
                options: ['A big glowing star', 'A cold ice cube', 'A giant rock', 'A flying kite'],
                correctIndex: 0,
                explanation: 'The Sun is a huge star made of glowing, hot gas that lights up our sky!',
              },
            ],
            activity: {
              title: 'Sun Explorer Pairing Lab',
              instruction: 'Tap a word on the left, then tap its picture meaning on the right!',
              prompt: 'Draw a picture of the Sun smiling over Earth!',
              matchingPairs: [
                { id: 'sp1', term: 'Sun', definition: 'The big warm star giving us daylight' },
                { id: 'sp2', term: 'Earth', definition: 'Our home planet with blue oceans and green grass' },
                { id: 'sp3', term: 'Star', definition: 'A twinkling light far away in space' },
              ],
              wordPuzzles: [
                { id: 'pw1', targetWord: 'SUN', hint: 'The big bright star in our daytime sky', category: 'Space' },
              ],
            },
          },
          {
            id: 'sol-p2',
            title: 'The Rocky Friends: Mercury, Venus & Mars',
            moduleId: 'mod-1',
            moduleTitle: 'Module 1: The Bright Sun & Our Home',
            category: 'ROCKY PLANETS',
            icon: '🪨',
            summary: 'Meet Mercury the speedster, Venus the hot cooker, and red dusty Mars!',
            slides: [
              {
                title: '1. The Four Rocky Friends',
                content:
                  'Closest to the Sun live four rocky planets. They have solid ground you could step on! **Mercury** is super speedy and small. **Venus** is the hottest planet of all—hotter than a pizza oven! **Earth** is our blue water planet. And **Mars** is covered in rusty red dust!',
                keyPoints: [
                  'Mercury, Venus, Earth, and Mars are made of hard solid rock.',
                  'Mars is famous for having giant red dust storms and cool robot rovers.',
                ],
                example: 'Mars looks like a giant red sandy beach under a salmon-pink sky!',
              },
            ],
            fact: 'Robot rovers with camera eyes and wheel feet are rolling across Mars right now, taking pictures for us!',
            video: resolveCuratedVideo('planets', 'The Rocky Friends', 'Space & Science', grade),
            quiz: [
              {
                id: 'pq-2',
                question: 'Which planet is called the Red Planet?',
                options: ['Mars', 'Venus', 'Earth', 'Neptune'],
                correctIndex: 0,
                explanation: 'Mars is covered in reddish-brown iron dust that looks like rust!',
              },
            ],
            activity: {
              title: 'Planet Color Matcher',
              instruction: 'Pair the planet with its special color!',
              prompt: 'What would your Martian robot rover look like?',
              matchingPairs: [
                { id: 'pm1', term: 'Mars', definition: 'The dusty Red Planet' },
                { id: 'pm2', term: 'Earth', definition: 'The blue and green ocean world' },
                { id: 'pm3', term: 'Venus', definition: 'The hottest golden-yellow planet' },
              ],
              wordPuzzles: [
                { id: 'pw2', targetWord: 'MARS', hint: 'The red neighbor planet next to Earth', category: 'Space' },
              ],
            },
          },
        ],
      };
    }

    if (isMiddle || isAdvanced) {
      // GRADE 6 - 12 (Middle & High School)
      return {
        id: 'course-' + Date.now().toString(36),
        title: 'Astrophysics & Dynamics of the Solar System',
        subject: 'Space & Science',
        grade,
        description: `A rigorous exploration of solar nebular collapse, gravitational orbital mechanics, planetary geology, and outer system dynamics adapted for ${grade}.`,
        color: 'violet',
        icon: '🪐',
        difficulty: 'Advanced',
        estimatedMinutes: 35,
        tags: ['Astrophysics', 'Gravitation', 'Planetary Geology', 'Orbits', grade],
        creatorId: 'curio-learner',
        createdAt: new Date().toISOString(),
        sourceNote: `Transformed from ${fileName}`,
        isCommunity: false,
        modules: [
          {
            id: 'mod-1',
            title: 'Module 1: Nebular Accretion & Gravitational Equilibrium',
            description: 'The thermodynamics of the solar nebula and Keplerian orbital mechanics.',
            lessonIds: ['sol-adv1', 'sol-adv2'],
          },
          {
            id: 'mod-2',
            title: 'Module 2: Planetary Geophysics & Outer Volatiles',
            description: 'Comparative planetology of terrestrial worlds and outer volatile-rich gas giants.',
            lessonIds: ['sol-adv3'],
          },
        ],
        lessons: [
          {
            id: 'sol-adv1',
            title: 'The Solar Nebula & Hydrostatic Equilibrium',
            moduleId: 'mod-1',
            moduleTitle: 'Module 1: Nebular Accretion & Gravitational Equilibrium',
            category: 'STELLAR ASTROPHYSICS',
            icon: '☀️',
            summary: 'How gravitational collapse of an interstellar molecular cloud triggered nuclear fusion and formed our planetary disk.',
            slides: [
              {
                title: '1. Nebular Hypothesis & Disk Conservation',
                content:
                  'Approximately 4.6 billion years ago, a shockwave triggered the gravitational collapse of a giant molecular cloud of hydrogen and helium. Due to the **conservation of angular momentum**, as the cloud contracted inward, its rotation rate accelerated, flattening the material into a protoplanetary accretion disk centered around a dense proto-star.',
                keyPoints: [
                  'Angular momentum conservation flattened the rotating cloud into a disk with a shared ecliptic plane.',
                  'Core temperatures reached 15 million Kelvin, initiating proton-proton chain nuclear fusion.',
                ],
                example: 'Like a spinning ice skater pulling in their arms to rotate faster, the contracting nebula spun up rapidly.',
              },
              {
                title: '2. Hydrostatic Equilibrium in the Sun',
                content:
                  'The Sun maintains **hydrostatic equilibrium**—a stable balance where the inward crush of gravitational force is precisely counteracted by the outward thermal gas and radiation pressure generated by core nuclear fusion. This equilibrium has sustained our Sun in the main sequence phase for 4.6 billion years.',
                keyPoints: [
                  'Inward gravity = Outward radiation pressure.',
                  'The Sun accounts for 99.86% of all mass in the solar system, dominating the local spacetime curvature.',
                ],
              },
            ],
            fact: 'The Sun fuses approximately 600 million tons of hydrogen into helium every single second in its core!',
            video: resolveCuratedVideo('sun astrophysics', 'Nebular Accretion & Equilibrium', 'Space & Science', grade),
            quiz: [
              {
                id: 'adv-q1',
                question: 'What physical law explains why the collapsing solar nebula flattened into a spinning protoplanetary disk?',
                options: [
                  'Conservation of angular momentum',
                  'Coulomb’s electrostatic law',
                  'Archimedes buoyancy principle',
                  'Bernoulli fluid dynamics',
                ],
                correctIndex: 0,
                explanation: 'As the collapsing mass contracted inward, conservation of angular momentum accelerated its rotation and flattened it into an accretion disk.',
              },
            ],
            activity: {
              title: 'Astrophysical Concept Matching Lab',
              instruction: 'Match each astrophysical mechanism with its physical definition!',
              prompt: 'How will the breakdown of hydrostatic equilibrium affect the Sun when core hydrogen depletes in 5 billion years?',
              matchingPairs: [
                { id: 'am1', term: 'Hydrostatic Equilibrium', definition: 'Balance between inward gravitational pull and outward radiation pressure' },
                { id: 'am2', term: 'Angular Momentum', definition: 'Rotational quantity preserved during nebular gravitational collapse' },
                { id: 'am3', term: 'Accretion Disk', definition: 'Flattened rotating disk of gas and dust from which planets condensed' },
              ],
              wordPuzzles: [
                { id: 'aw1', targetWord: 'EQUILIBRIUM', hint: 'The balanced state between opposing physical forces', category: 'Astrophysics' },
              ],
            },
          },
          {
            id: 'sol-adv2',
            title: 'Keplerian Mechanics & Gravitational Perturbation',
            moduleId: 'mod-1',
            moduleTitle: 'Module 1: Nebular Accretion & Gravitational Equilibrium',
            category: 'ORBITAL DYNAMICS',
            icon: '📐',
            summary: 'Kepler’s Three Laws of Planetary Motion and Newtonian gravitational interactions.',
            slides: [
              {
                title: '1. Kepler’s Laws of Planetary Motion',
                content:
                  'Planetary orbits follow three geometric and mathematical principles formulated by Johannes Kepler:\n\n1. **First Law:** Orbits are ellipses with the Sun at one focal point.\n2. **Second Law (Equal Areas):** A line segment joining a planet and the Sun sweeps out equal areas during equal intervals of time (orbital velocity increases at perihelion).\n3. **Third Law (Harmonic Law):** The square of the orbital period ($P^2$) is directly proportional to the cube of the semi-major axis ($a^3$).',
                keyPoints: [
                  'Planets accelerate when closest to the Sun (perihelion) and decelerate at aphelion.',
                  'Newton later generalized Kepler’s laws using the Universal Law of Gravitation ($F = G \\frac{m_1 m_2}{r^2}$).',
                ],
              },
            ],
            fact: 'Neptune was discovered mathematically before it was ever seen through a telescope, by analyzing gravitational perturbations in Uranus’s orbit!',
            video: resolveCuratedVideo('solar system 101', 'Keplerian Mechanics', 'Space & Science', grade),
            quiz: [
              {
                id: 'adv-q2',
                question: 'According to Kepler’s Second Law, when does a planet travel at its highest orbital velocity?',
                options: [
                  'At perihelion (closest approach to the Sun)',
                  'At aphelion (farthest distance from the Sun)',
                  'At the semi-minor axis',
                  'Speed remains perfectly constant throughout',
                ],
                correctIndex: 0,
                explanation: 'A planet accelerates as it approaches perihelion to sweep out equal orbital areas in equal intervals of time.',
              },
            ],
            activity: {
              title: 'Orbital Mechanics Pairing',
              instruction: 'Match the mathematical orbital principles with their physical meanings!',
              prompt: 'Explain why outer planets take decades or centuries to complete one single orbit around the Sun.',
              matchingPairs: [
                { id: 'km1', term: 'Perihelion', definition: 'The point in a planet’s orbit closest to the Sun' },
                { id: 'km2', term: 'Aphelion', definition: 'The point in an elliptical orbit farthest from the Sun' },
                { id: 'km3', term: 'Semi-Major Axis', definition: 'Half of the longest diameter of an elliptical orbit' },
              ],
              wordPuzzles: [
                { id: 'aw2', targetWord: 'GRAVITATION', hint: 'The universal attractive force between all masses', category: 'Orbital Physics' },
              ],
            },
          },
          {
            id: 'sol-adv3',
            title: 'Comparative Planetology & Volatiles',
            moduleId: 'mod-2',
            moduleTitle: 'Module 2: Planetary Geophysics & Outer Volatiles',
            category: 'PLANETARY GEOLOGY',
            icon: '🪐',
            summary: 'Thermal condensation lines, volatile retention, and atmospheric evolution.',
            slides: [
              {
                title: '1. The Frost Line & Planetary Composition',
                content:
                  'The composition of planets was determined by the **frost line** (or ice line) in the protoplanetary nebula. Inside the frost line (~3-5 AU), temperatures were too high for water, methane, and ammonia to condense into solids, allowing only refractory silicates and metals to accrete into terrestrial worlds. Outside the frost line, hydrogen compounds froze into solid ices, allowing proto-cores to grow massive enough to capture surrounding hydrogen and helium gas.',
                keyPoints: [
                  'Terrestrial planets (Mercury, Venus, Earth, Mars) are dense, rocky, and volatile-poor.',
                  'Jovian planets (Jupiter, Saturn, Uranus, Neptune) accreted massive ice cores and vast gas envelopes.',
                ],
              },
            ],
            fact: 'Jupiter’s magnetic field is 20,000 times stronger than Earth’s, driven by a dynamo of metallic liquid hydrogen in its deep interior!',
            video: resolveCuratedVideo('solar system planets', 'Comparative Planetology', 'Space & Science', grade),
            quiz: [
              {
                id: 'adv-q3',
                question: 'Why did the outer planets grow significantly larger than the inner terrestrial worlds?',
                options: [
                  'Beyond the frost line, abundant volatile ices condensed, allowing massive core accretion',
                  'They were formed earlier than the inner planets',
                  'The Sun pushed all rock to the outer edges',
                  'Nuclear fusion occurred on Jupiter',
                ],
                correctIndex: 0,
                explanation: 'Beyond the frost line, volatile hydrogen compounds froze solid, providing vastly more material to build massive proto-planetary cores.',
              },
            ],
            activity: {
              title: 'Volatiles & Geophysics Matcher',
              instruction: 'Match the planetary zones with their chemical dynamics!',
              prompt: 'Why are ocean worlds like Europa and Enceladus of such profound astrobiological interest?',
              matchingPairs: [
                { id: 'vm1', term: 'Frost Line', definition: 'The distance from the Sun where volatile compounds freeze into ice' },
                { id: 'vm2', term: 'Metallic Hydrogen', definition: 'Degenerate state of liquid hydrogen generating Jupiter’s magnetic field' },
                { id: 'vm3', term: 'Tidal Heating', definition: 'Frictional heating caused by gravitational stretching from a host planet' },
              ],
              wordPuzzles: [
                { id: 'aw3', targetWord: 'ACCRETION', hint: 'The gradual accumulation of mass by gravitational attraction', category: 'Planetology' },
              ],
            },
          },
        ],
      };
    }

    // Default to Upper Elementary (Grade 3 - 5)
    return {
      id: 'course-' + Date.now().toString(36),
      title: 'Our Solar System: Cosmic Neighbours',
      subject: 'Space & Science',
      grade,
      description: `Explore the Sun, the eight orbiting planets, gravity, moons, and asteroids in this comprehensive ${grade} astronomy adventure.`,
      color: 'violet',
      icon: '🪐',
      difficulty: 'Explorer',
      estimatedMinutes: 25,
      tags: ['Space', 'Astronomy', 'Solar System', 'Planets', grade],
      creatorId: 'curio-learner',
      createdAt: new Date().toISOString(),
      sourceNote: `Transformed from ${fileName}`,
      isCommunity: false,
      modules: [
        {
          id: 'mod-1',
          title: 'Module 1: The Sun & Rocky Inner Worlds',
          description: 'Meet the central star of our system and the four terrestrial planets with solid ground.',
          lessonIds: ['solar-l1', 'solar-l2'],
        },
        {
          id: 'mod-2',
          title: 'Module 2: Gas Giants & Deep Frontiers',
          description: 'Explore Jupiter, Saturn, Uranus, Neptune, and the mysterious icy moons.',
          lessonIds: ['solar-l3'],
        },
      ],
      lessons: [
        {
          id: 'solar-l1',
          title: 'A Neighbourhood in Space & The Sun',
          moduleId: 'mod-1',
          moduleTitle: 'Module 1: The Sun & Rocky Inner Worlds',
          category: 'COSMIC FOUNDATIONS',
          icon: '☀️',
          summary: 'The Sun is the massive, glowing anchor of our planetary system, binding eight worlds with gravity.',
          slides: [
            {
              title: '1. The Heart of Our Solar System',
              content:
                'Our solar system is our cosmic home, travelling through the Orion arm of the Milky Way galaxy. At the very center sits our **Sun**—a yellow dwarf star that contains over **99.8% of all the mass** in the entire solar system! The Sun’s immense gravity keeps eight major planets, dwarf planets, and millions of asteroids orbiting smoothly.',
              keyPoints: [
                'The Sun is a glowing sphere of hot hydrogen and helium gas undergoing nuclear fusion.',
                'Gravity pulls planets inward while forward orbital velocity prevents them from falling in.',
              ],
              example: 'If the Sun were as big as a standard basketball, Earth would be a tiny peppercorn placed 26 meters away!',
            },
            {
              title: '2. The Eight Planets in Order',
              content:
                'Starting from closest to the Sun and moving outward, the eight planets are:\n\n1. **Mercury** (smallest and fastest)\n2. **Venus** (hottest with thick clouds)\n3. **Earth** (our home with oceans and life)\n4. **Mars** (the red desert world)\n5. **Jupiter** (the colossal gas giant)\n6. **Saturn** (famous for ice rings)\n7. **Uranus** (tilted ice giant)\n8. **Neptune** (deep blue and windy)\n\nA handy mnemonic to remember them: **"My Very Educated Mother Just Served Us Nachos!"**',
              keyPoints: [
                'The four inner planets are rocky (terrestrial).',
                'The four outer planets are giants (gas and ice).',
              ],
            },
          ],
          fact: 'Light from the Sun travels at 300,000 kilometres per second, taking 8 minutes and 20 seconds to reach Earth!',
          video: resolveCuratedVideo('solar system', 'A Neighbourhood in Space', 'Space & Science', grade),
          quiz: [
            {
              id: 'sq-1',
              question: 'Which planet is closest to the Sun?',
              options: ['Mercury', 'Venus', 'Mars', 'Earth'],
              correctIndex: 0,
              explanation: 'Mercury is the closest planet to the Sun and speeds around it in just 88 Earth days!',
            },
          ],
          activity: {
            title: 'Solar System Matcher & Orbit Puzzle',
            instruction: 'Match each celestial concept with its correct definition, then unscramble the space mystery word!',
            prompt: 'Which planet would you most like to study with a spacecraft and why?',
            matchingPairs: [
              { id: 'sm1', term: 'Orbit', definition: 'The curved gravitational path an object takes around a star' },
              { id: 'sm2', term: 'Gravity', definition: 'The invisible pulling force that keeps planets circling the Sun' },
              { id: 'sm3', term: 'Asteroid', definition: 'A rocky metallic remnant orbiting in space' },
            ],
            wordPuzzles: [
              {
                id: 'sw1',
                targetWord: 'PLANET',
                hint: 'A large celestial body in orbit around the Sun that has cleared its path',
                category: 'Astronomy',
              },
            ],
          },
        },
        {
          id: 'solar-l2',
          title: 'The Rocky Inner Planets: Mercury to Mars',
          moduleId: 'mod-1',
          moduleTitle: 'Module 1: The Sun & Rocky Inner Worlds',
          category: 'TERRESTRIAL WORLDS',
          icon: '🪨',
          summary: 'Explore Mercury, Venus, Earth, and Mars—the four planets with solid ground you could stand on.',
          slides: [
            {
              title: '1. The Four Rocky Terrestrial Planets',
              content:
                'Unlike the giant gas planets, Mercury, Venus, Earth, and Mars have solid rocky crusts, rocky mantles, and dense metal iron cores. They formed in the warm inner region of the solar system where only rock and metal could condense.',
              keyPoints: [
                'Mercury has no atmosphere and experiences 430°C days and -180°C nights.',
                'Venus is trapped in a runaway greenhouse effect, making it the hottest planet at 465°C.',
                'Earth has liquid water, an oxygen-rich atmosphere, and a protective magnetic field.',
                'Mars is covered in iron oxide (rust) and hosts ancient dried lakebeds.',
              ],
            },
          ],
          fact: 'A year on Mercury lasts only 88 Earth days, but one single day on Mercury (sunrise to sunrise) lasts 176 Earth days!',
          video: resolveCuratedVideo('rocky planets', 'The Rocky Inner Planets', 'Space & Science', grade),
          quiz: [
            {
              id: 'sq-3',
              question: 'Why is Venus the hottest planet in the solar system even though Mercury is closer to the Sun?',
              options: [
                'Venus has a thick carbon dioxide atmosphere that traps heat like a giant greenhouse',
                'Venus is closer to volcanic eruptions',
                'Mercury has a cooling layer of liquid water',
                'Venus produces its own nuclear energy',
              ],
              correctIndex: 0,
              explanation: 'Venus has an ultra-dense carbon dioxide atmosphere that traps solar heat in a runaway greenhouse effect!',
            },
          ],
          activity: {
            title: 'Inner World Matcher',
            instruction: 'Pair each inner planet with its famous characteristic!',
            prompt: 'What three scientific tools would you pack on a rover mission to explore Mars?',
            matchingPairs: [
              { id: 'rm1', term: 'Mercury', definition: 'The smallest planet with extreme temperature swings' },
              { id: 'rm2', term: 'Venus', definition: 'The hottest world with runaway greenhouse clouds' },
              { id: 'rm3', term: 'Mars', definition: 'The Red Planet containing Olympus Mons volcano' },
            ],
            wordPuzzles: [
              {
                id: 'rw1',
                targetWord: 'CRATER',
                hint: 'A circular hollow created on a planet’s surface by a meteorite impact',
                category: 'Space Geology',
              },
            ],
          },
        },
        {
          id: 'solar-l3',
          title: 'The Outer Realms: Gas Giants & Icy Moons',
          moduleId: 'mod-2',
          moduleTitle: 'Module 2: Gas Giants & Deep Frontiers',
          category: 'OUTER GIANTS',
          icon: '🌀',
          summary: 'Travel past the asteroid belt to meet Jupiter, Saturn, Uranus, and Neptune.',
          slides: [
            {
              title: '1. The Titans of Gas & Ice',
              content:
                'Beyond Mars lie the colossal outer worlds: **Jupiter** and **Saturn** (gas giants composed mostly of hydrogen and helium), and **Uranus** and **Neptune** (ice giants containing frozen water, ammonia, and methane). None of them have a solid surface—if you stepped on them, you would sink into thousands of miles of swirling atmospheric pressure!',
              keyPoints: [
                'Jupiter is more than twice as massive as all other planets combined.',
                'Saturn’s rings are 282,000 km wide but only about 10 meters thick in most places!',
                'Uranus rotates tilted on its side at 98 degrees, rolling like a ball around the Sun.',
                'Neptune has wind speeds exceeding 2,000 kilometres per hour.',
              ],
            },
          ],
          fact: 'Jupiter’s Great Red Spot is a monster storm bigger than Earth that has been raging continuously for at least 350 years!',
          video: resolveCuratedVideo('planets', 'The Outer Realms', 'Space & Science', grade),
          quiz: [
            {
              id: 'sq-4',
              question: 'What are Saturn’s magnificent rings primarily made of?',
              options: [
                'Millions of chunks of water ice and rock',
                'Solid sheets of diamond',
                'Glowing atmospheric neon gas',
                'Liquid water vapor clouds',
              ],
              correctIndex: 0,
              explanation: 'Saturn’s rings consist of billions of particles of water ice and rock ranging from dust motes to house-sized boulders!',
            },
          ],
          activity: {
            title: 'Giant World Matcher & Moon Puzzle',
            instruction: 'Match each outer giant with its key trait, then unscramble the moon ring word!',
            prompt: 'If scientists find microscopic life on Europa or Enceladus, how will it change our view of the universe?',
            matchingPairs: [
              { id: 'gm1', term: 'Jupiter', definition: 'The largest planet, featuring the Great Red Spot' },
              { id: 'gm2', term: 'Saturn', definition: 'Encircled by breathtaking rings of ice and dust' },
              { id: 'gm3', term: 'Europa', definition: 'Jupiter’s moon hiding a warm liquid ocean under ice' },
            ],
            wordPuzzles: [
              {
                id: 'gw1',
                targetWord: 'SATURN',
                hint: 'The sixth planet from the Sun, famous for its magnificent ring system',
                category: 'Outer Planets',
              },
            ],
          },
        },
      ],
    };
  }

  // GENERAL CUSTOM DOCUMENT/PDF COVERAGE FALLBACK:
  // Slices the user's actual document into distinct sections, creating multi-modules and detailed slides
  const cleanParagraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);

  // Divide into 2 modules
  const midPoint = Math.max(1, Math.floor(cleanParagraphs.length / 2));
  const section1 = cleanParagraphs.slice(0, midPoint);
  const section2 = cleanParagraphs.slice(midPoint);

  const mod1Content = section1.join('\n\n') || `Introduction and foundational concepts of ${safeTitle}.`;
  const mod2Content = section2.join('\n\n') || `Advanced mechanisms, real-world examples, and applications of ${safeTitle}.`;

  const wordLen = isPrimary ? 4 : isElementary ? 6 : 8;
  const sampleWord = isPrimary ? 'STAR' : isElementary ? 'SYSTEM' : 'EQUILIBRIUM';

  return {
    id: 'course-' + Date.now().toString(36),
    title: safeTitle,
    subject,
    grade,
    description: `A personalized ${grade} curriculum covering all sections of ${safeTitle}, divided into comprehensive modules, multi-part slides, and interactive labs.`,
    color: 'violet',
    icon: '💡',
    difficulty: isPrimary ? 'Beginner' : isElementary ? 'Explorer' : 'Advanced',
    estimatedMinutes: 25,
    tags: [subject, grade, safeTitle],
    creatorId: 'curio-learner',
    createdAt: new Date().toISOString(),
    sourceNote: `Transformed from ${fileName}`,
    isCommunity: false,
    modules: [
      {
        id: 'mod-1',
        title: `Module 1: Foundations of ${safeTitle}`,
        description: `Covers the primary principles and initial sections from the source material.`,
        lessonIds: ['l-1'],
      },
      {
        id: 'mod-2',
        title: `Module 2: Advanced Concepts & Real-World Synthesis`,
        description: `Covers subsequent sections, complex mechanisms, and practical applications.`,
        lessonIds: ['l-2'],
      },
    ],
    lessons: [
      {
        id: 'l-1',
        title: `Core Principles of ${safeTitle}`,
        moduleId: 'mod-1',
        moduleTitle: `Module 1: Foundations of ${safeTitle}`,
        category: 'FOUNDATIONS',
        icon: '💡',
        summary: `Fundamental principles and observations extracted from the source material for ${grade}.`,
        slides: [
          {
            title: `1. Foundations & Intuition`,
            content: mod1Content.slice(0, 800),
            keyPoints: [
              `Core ideas from the document establish the framework for ${safeTitle}`,
              isPrimary
                ? 'Everything connects together in a simple, friendly way!'
                : 'Empirical observations allow us to verify the fundamental mechanisms',
            ],
            example: isPrimary
              ? 'Think of this like building with colorful toy blocks!'
              : 'Consider how individual components interact to sustain balance across the whole system.',
          },
          {
            title: '2. Deep Breakdown of Mechanisms',
            content: mod1Content.length > 800 ? mod1Content.slice(800, 1600) : 'Step-by-step examination of how each part operates.',
            keyPoints: [
              'Cause and effect govern each phase of the process',
              'Energy and information are transferred smoothly between components',
            ],
          },
        ],
        fact: `Studying ${safeTitle} opens up new insights into how systems function!`,
        video: resolveCuratedVideo(safeTitle, 'Core Principles', subject, grade),
        quiz: [
          {
            id: 'cq-1',
            question: `What is the key insight from the foundations of ${safeTitle}?`,
            options: [
              'Components work together in predictable, structured ways',
              'Nothing has any connection to anything else',
              'Observations do not matter',
              'Systems only work once',
            ],
            correctIndex: 0,
            explanation: 'In nature and science, systems function through structured, interconnected relationships.',
          },
        ],
        activity: {
          title: 'Foundations Concept Matcher & Word Puzzle',
          instruction: 'Match the terms with their definitions, then unscramble the secret concept word!',
          prompt: `What is one question you would ask an expert about ${safeTitle}?`,
          matchingPairs: [
            { id: 'm1', term: 'Component', definition: 'An individual part that contributes to the whole system' },
            { id: 'm2', term: 'Mechanism', definition: 'The sequence of interactions that causes an outcome' },
            { id: 'm3', term: 'Observation', definition: 'Gathering empirical data and evidence through careful study' },
          ],
          wordPuzzles: [
            {
              id: 'w1',
              targetWord: sampleWord,
              hint: `Key ${grade} vocabulary concept from this lesson`,
              category: subject,
            },
          ],
        },
      },
      {
        id: 'l-2',
        title: `Synthesis & Real-World Applications of ${safeTitle}`,
        moduleId: 'mod-2',
        moduleTitle: `Module 2: Advanced Concepts & Real-World Synthesis`,
        category: 'APPLICATIONS',
        icon: '🚀',
        summary: `How the concepts in the source material apply to real-world science and modern innovation.`,
        slides: [
          {
            title: `1. Putting Concepts into Practice`,
            content: mod2Content.slice(0, 800),
            keyPoints: [
              'Theoretical knowledge directly powers modern problem-solving',
              'Collaborative research leads to continuous discovery',
            ],
            example: 'Technological innovations and natural conservation efforts rely on these exact principles.',
          },
        ],
        fact: 'Many major historical discoveries originated from curious students asking simple questions!',
        video: resolveCuratedVideo(safeTitle, 'Real-World Applications', subject, grade),
        quiz: [
          {
            id: 'cq-2',
            question: `How does mastering ${safeTitle} help us in the real world?`,
            options: [
              'It enables us to solve real-world problems and innovate',
              'It has no practical use',
              'It only exists in textbooks',
              'It stops future learning',
            ],
            correctIndex: 0,
            explanation: 'Knowledge combined with creative action allows us to build solutions and understand the universe.',
          },
        ],
        activity: {
          title: 'Synthesis Lab',
          instruction: 'Match the application concepts and unscramble the final challenge word!',
          prompt: 'How would you explain the most interesting part of this lesson to a friend?',
          matchingPairs: [
            { id: 'm4', term: 'Application', definition: 'Using knowledge to solve practical, real-world problems' },
            { id: 'm5', term: 'Equilibrium', definition: 'A stable balance between dynamic forces' },
            { id: 'm6', term: 'Innovation', definition: 'Developing new and effective ideas or inventions' },
          ],
          wordPuzzles: [
            {
              id: 'w2',
              targetWord: isPrimary ? 'MOON' : isElementary ? 'PLANET' : 'DISCOVERY',
              hint: 'A word representing curiosity and knowledge',
              category: subject,
            },
          ],
        },
      },
    ],
  };
}
