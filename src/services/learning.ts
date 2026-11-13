import type {
  CardSrsState,
  Course,
  DailyChallengeQuestion,
  Flashcard,
  FlashcardDeck,
  GenerationRequest,
  SrsGrade,
  WeakConcept,
} from '../types';

// ---------------------------------------------------------------
// FLASHCARD DERIVATION
// Decks are derived deterministically from course content, so they
// stay in sync with AI-generated courses without extra storage.
// ---------------------------------------------------------------

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function buildFlashcardDeck(course: Course): FlashcardDeck {
  const cards: Flashcard[] = [];
  const seen = new Set<string>();

  const push = (kind: string, key: string, front: string, back: string, hint?: string) => {
    const id = `${course.id}:${kind}:${slug(key)}`;
    if (seen.has(id) || !front.trim() || !back.trim()) return;
    seen.add(id);
    cards.push({ id, courseId: course.id, deckTitle: course.title, front: front.trim(), back: back.trim(), hint });
  };

  for (const lesson of course.lessons) {
    for (const v of lesson.vocabulary || []) {
      push('vocab', v.term, `Define: ${v.term}`, v.definition, v.exampleSentence);
    }
    for (const m of lesson.activity?.matchingPairs || []) {
      push('match', m.term, `What is "${m.term}"?`, m.definition);
    }
    for (const q of lesson.quiz || []) {
      const answer = q.options[q.correctIndex];
      if (answer) {
        push('quiz', q.id + q.question.slice(0, 24), q.question, answer, q.explanation);
      }
    }
  }

  return {
    courseId: course.id,
    title: course.title,
    icon: course.icon,
    color: course.color,
    subject: course.subject,
    cards,
  };
}

export function buildAllDecks(courses: Course[], enrolledIds: string[]): FlashcardDeck[] {
  return courses
    .filter((c) => enrolledIds.includes(c.id))
    .map(buildFlashcardDeck)
    .filter((d) => d.cards.length > 0);
}

// ---------------------------------------------------------------
// SPACED REPETITION (SM-2 lite)
// ---------------------------------------------------------------

export function todayStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(stamp: string, days: number): string {
  const [y, m, d] = stamp.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return todayStamp(date);
}

export function defaultSrsState(cardId: string): CardSrsState {
  return { cardId, intervalDays: 0, ease: 2.5, due: todayStamp(), reps: 0, lapses: 0 };
}

export function gradeSrsCard(state: CardSrsState, grade: SrsGrade): CardSrsState {
  const today = todayStamp();
  if (grade === 'again') {
    return {
      ...state,
      intervalDays: 0,
      ease: Math.max(1.3, state.ease - 0.2),
      due: today, // shows again in the same/next session
      reps: state.reps + 1,
      lapses: state.lapses + 1,
    };
  }

  const easeDelta = grade === 'easy' ? 0.15 : 0;
  const nextEase = Math.min(3.0, state.ease + easeDelta);
  let nextInterval: number;
  if (state.intervalDays <= 0) {
    nextInterval = grade === 'easy' ? 3 : 1;
  } else {
    nextInterval = Math.max(1, Math.round(state.intervalDays * nextEase * (grade === 'easy' ? 1.3 : 1)));
  }
  nextInterval = Math.min(nextInterval, 120);

  return {
    ...state,
    intervalDays: nextInterval,
    ease: nextEase,
    due: addDays(today, nextInterval),
    reps: state.reps + 1,
  };
}

export function isCardDue(state: CardSrsState | undefined): boolean {
  if (!state) return true; // new card
  return state.due <= todayStamp();
}

export function getDueCards(deck: FlashcardDeck, srs: Record<string, CardSrsState>): Flashcard[] {
  return deck.cards.filter((card) => isCardDue(srs[card.id]));
}

// ---------------------------------------------------------------
// WEAK CONCEPTS (adaptive review)
// Derived from stored quiz answers: any saved answer that doesn't
// match the correct index marks that concept as needing review.
// ---------------------------------------------------------------

export function deriveWeakConcepts(
  courses: Course[],
  quizAnswers: Record<string, Record<string, number>>
): WeakConcept[] {
  const weak: WeakConcept[] = [];
  for (const course of courses) {
    const answers = quizAnswers[course.id];
    if (!answers) continue;
    for (const lesson of course.lessons) {
      for (const q of lesson.quiz || []) {
        const chosen = answers[q.id];
        if (typeof chosen === 'number' && chosen !== q.correctIndex) {
          weak.push({
            courseId: course.id,
            courseTitle: course.title,
            lessonTitle: lesson.title,
            concept: q.conceptTested || lesson.title,
            question: q.question,
            correctAnswer: q.options[q.correctIndex] || '',
            explanation: q.explanation,
            subject: course.subject,
          });
        }
      }
    }
  }
  return weak;
}

export function buildReviewGenerationRequest(weak: WeakConcept[], grade: string): GenerationRequest {
  const topConcepts = weak.slice(0, 12);
  const subjects = [...new Set(topConcepts.map((w) => w.subject))];
  const text = topConcepts
    .map(
      (w, i) =>
        `${i + 1}. CONCEPT TO STRENGTHEN: ${w.concept} (from "${w.courseTitle}" / lesson "${w.lessonTitle}")
   The learner answered this incorrectly: "${w.question}"
   Correct answer: ${w.correctAnswer}. ${w.explanation}`
    )
    .join('\n\n');

  return {
    topic: `Smart Review: Mastering Your ${topConcepts.length} Tricky Concepts`,
    subject: subjects.length === 1 ? subjects[0] : 'Mixed Review',
    grade,
    lessonCount: Math.min(4, Math.max(2, Math.ceil(topConcepts.length / 4))),
    text: `This is a personalized remediation course. The learner previously answered the following quiz questions INCORRECTLY. Re-teach each concept from a fresh angle with new analogies (do not reuse the original question wording), then test it with brand-new questions.\n\n${text}`,
  };
}

// ---------------------------------------------------------------
// DAILY CHALLENGE
// Deterministic daily pick of quiz questions from enrolled courses.
// ---------------------------------------------------------------

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildDailyChallenge(
  courses: Course[],
  enrolledIds: string[],
  count = 3,
  date = new Date()
): DailyChallengeQuestion[] {
  const pool: DailyChallengeQuestion[] = [];
  for (const course of courses) {
    if (!enrolledIds.includes(course.id)) continue;
    for (const lesson of course.lessons) {
      for (const q of lesson.quiz || []) {
        pool.push({ ...q, courseId: course.id, courseTitle: course.title });
      }
    }
  }
  if (pool.length === 0) return [];

  const stamp = todayStamp(date);
  const seed = stamp.split('-').reduce((acc, part) => acc * 97 + parseInt(part, 10), 7);
  const rand = seededRandom(seed);

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
