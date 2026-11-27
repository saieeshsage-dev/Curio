export interface Learner {
  id: string; // 5-character uppercase alphanumeric ID, e.g. "K9W4X"
  name: string;
  grade: string;
  avatar: string;
  xp: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  badges: string[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: 'Foundational' | 'Application' | 'Analytical';
  conceptTested?: string;
}

export interface LessonSlide {
  title: string;
  subtitle?: string;
  content: string; // Detailed educational explanation
  keyPoints?: string[];
  example?: string;
  funFactSnippet?: string;
  formulaOrLaw?: string;
  caseStudy?: string;
}

export interface MatchingPair {
  id: string;
  term: string;
  definition: string;
}

export interface WordPuzzle {
  id: string;
  targetWord: string;
  hint: string;
  category: string;
}

export interface VideoResource {
  title: string;
  youtubeId: string; // e.g. "dQw4w9WgXcQ" or search embed
  channel?: string;
  description: string;
  duration?: string;
  keyTimestamps?: { time: string; label: string }[];
}

export interface VocabularyTerm {
  term: string;
  definition: string;
  pronunciation?: string;
  exampleSentence?: string;
}

export interface LessonActivity {
  title: string;
  instruction: string;
  prompt: string;
  matchingPairs?: MatchingPair[];
  wordPuzzles?: WordPuzzle[];
  reflectionQuestion?: string;
}

export interface Lesson {
  id: string;
  title: string;
  moduleId?: string;
  moduleTitle?: string;
  category: string;
  icon: string;
  summary: string;
  learningObjectives?: string[];
  readingMinutes?: number;
  slides: LessonSlide[];
  vocabulary?: VocabularyTerm[];
  fact: string;
  video?: VideoResource;
  quiz?: QuizQuestion[];
  activity?: LessonActivity;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  lessonIds: string[];
  estimatedHours?: number;
  competencies?: string[];
}

export type CourseColor = 'violet' | 'orange' | 'green' | 'blue' | 'pink' | 'teal' | 'amber';

export interface Course {
  id: string;
  title: string;
  subject: string;
  grade: string;
  description: string;
  color: CourseColor;
  icon: string;
  modules?: CourseModule[];
  lessons: Lesson[];
  difficulty?: 'Beginner' | 'Explorer' | 'Advanced';
  estimatedMinutes?: number;
  tags?: string[];
  creatorId?: string;
  createdAt?: string;
  sourceNote?: string;
  isCommunity?: boolean;
  learningObjectives?: string[];
  skillsGained?: string[];
  prerequisites?: string[];
  instructorRole?: string;
}

export interface LearnerNote {
  id: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  content: string;
  createdAt: string;
}

export interface CourseCertificate {
  id: string;
  courseId: string;
  courseTitle: string;
  learnerId: string;
  learnerName: string;
  grade: string;
  completedAt: string;
  scorePercent: number;
  verificationCode: string;
  skills: string[];
}

export interface GenerationRequest {
  text?: string;
  topic?: string;
  grade: string;
  subject: string;
  lessonCount?: number;
  imageBase64?: string;
  imageMimeType?: string;
  fileName?: string;
}

export interface TutorChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface TutorChatRequest {
  courseTitle: string;
  lessonTitle: string;
  lessonContent: string;
  grade: string;
  history: TutorChatMessage[];
  question: string;
}

export interface ServerStatusResponse {
  configured: boolean;
  model: string;
  keyPresent: boolean;
  message?: string;
}

// ---------------------------------------------------------------
// AI LEARNING PATHS (goal -> auto-generated multi-course curriculum)
// ---------------------------------------------------------------

export interface PathCourseBlueprint {
  id: string;
  order: number;
  title: string;
  topic: string;
  subject: string;
  description: string;
  lessonCount: number;
  skills: string[];
  // Set once the learner expands this blueprint into a full AI course
  generatedCourseId?: string;
}

export interface LearningPath {
  id: string;
  goal: string;
  title: string;
  description: string;
  grade: string;
  icon: string;
  color: CourseColor;
  milestones: string[];
  blueprints: PathCourseBlueprint[];
  createdAt: string;
  sourceNote?: string;
}

export interface PathGenerationRequest {
  goal: string;
  grade: string;
  courseCount?: number;
}

// ---------------------------------------------------------------
// FLASHCARDS & SPACED REPETITION
// ---------------------------------------------------------------

export interface Flashcard {
  id: string; // stable id derived from course content
  courseId: string;
  deckTitle: string;
  front: string;
  back: string;
  hint?: string;
}

export interface FlashcardDeck {
  courseId: string;
  title: string;
  icon: string;
  color: CourseColor;
  subject: string;
  cards: Flashcard[];
}

export type SrsGrade = 'again' | 'good' | 'easy';

export interface CardSrsState {
  cardId: string;
  intervalDays: number;
  ease: number;
  due: string; // YYYY-MM-DD
  reps: number;
  lapses: number;
}

// ---------------------------------------------------------------
// ADAPTIVE SMART REVIEW
// ---------------------------------------------------------------

export interface WeakConcept {
  courseId: string;
  courseTitle: string;
  lessonTitle: string;
  concept: string;
  question: string;
  correctAnswer: string;
  explanation: string;
  subject: string;
}

// ---------------------------------------------------------------
// DAILY CHALLENGE
// ---------------------------------------------------------------

export interface DailyChallengeQuestion extends QuizQuestion {
  courseId: string;
  courseTitle: string;
}

export interface DailyChallengeState {
  date: string; // YYYY-MM-DD
  completed: boolean;
  score: number;
  total: number;
}
