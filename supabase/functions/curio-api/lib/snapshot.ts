import type {
  CardSrsState,
  Course,
  CourseCertificate,
  DailyChallengeState,
  Learner,
  LearnerNote,
  LearningPath,
} from './types.ts';

// ---------------------------------------------------------------
// SYNC SNAPSHOT
// Everything a learner owns, in one serializable object. The same merge
// runs on the server (merging an incoming device into the stored account)
// and on the client (folding the server's answer back into local data),
// so both sides always converge on the same result.
// ---------------------------------------------------------------

export interface SyncSnapshot {
  version: 1;
  learner: Learner | null;
  enrolled: string[];
  progress: Record<string, number>;
  customCourses: Course[];
  quizAnswers: Record<string, Record<string, number>>;
  notes: LearnerNote[];
  certificates: CourseCertificate[];
  paths: LearningPath[];
  srs: Record<string, CardSrsState>;
  dailyChallenge: DailyChallengeState | null;
  // "note:<id>" / "path:<id>" — ids are never reused, so a tombstone is final
  tombstones: string[];
  // collection name -> ISO time it was last changed on the device that owns it
  meta: Record<string, string>;
}

export function emptySnapshot(): SyncSnapshot {
  return {
    version: 1,
    learner: null,
    enrolled: [],
    progress: {},
    customCourses: [],
    quizAnswers: {},
    notes: [],
    certificates: [],
    paths: [],
    srs: {},
    dailyChallenge: null,
    tombstones: [],
    meta: {},
  };
}

// Coerces anything (old clients, hand-edited files) into a valid snapshot.
export function normalizeSnapshot(input: unknown): SyncSnapshot {
  const base = emptySnapshot();
  if (!input || typeof input !== 'object') return base;
  const s = input as Partial<SyncSnapshot>;
  const obj = <T>(v: unknown, fallback: T): T => (v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : fallback);
  const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  return {
    version: 1,
    learner: s.learner && typeof s.learner === 'object' && typeof s.learner.id === 'string' ? s.learner : null,
    enrolled: arr<string>(s.enrolled).filter((x) => typeof x === 'string'),
    progress: obj(s.progress, base.progress),
    customCourses: arr<Course>(s.customCourses).filter((c) => c && typeof c.id === 'string'),
    quizAnswers: obj(s.quizAnswers, base.quizAnswers),
    notes: arr<LearnerNote>(s.notes).filter((n) => n && typeof n.id === 'string'),
    certificates: arr<CourseCertificate>(s.certificates).filter((c) => c && typeof c.courseId === 'string'),
    paths: arr<LearningPath>(s.paths).filter((p) => p && typeof p.id === 'string'),
    srs: obj(s.srs, base.srs),
    dailyChallenge: s.dailyChallenge && typeof s.dailyChallenge === 'object' ? s.dailyChallenge : null,
    tombstones: arr<string>(s.tombstones).filter((t) => typeof t === 'string'),
    meta: obj(s.meta, base.meta),
  };
}

// True when `b` changed collection `key` at least as recently as `a`.
function bIsNewer(a: SyncSnapshot, b: SyncSnapshot, key: string): boolean {
  return (b.meta[key] || '') >= (a.meta[key] || '');
}

function unionById<T>(
  a: T[],
  b: T[],
  idOf: (item: T) => string,
  preferB: boolean,
  combine?: (fromA: T, fromB: T) => T
): T[] {
  const map = new Map<string, T>();
  for (const item of a) map.set(idOf(item), item);
  for (const item of b) {
    const id = idOf(item);
    const existing = map.get(id);
    if (!existing) map.set(id, item);
    else if (combine) map.set(id, combine(existing, item));
    else if (preferB) map.set(id, item);
  }
  return [...map.values()];
}

function mergeLearner(a: SyncSnapshot, b: SyncSnapshot): Learner | null {
  const la = a.learner;
  const lb = b.learner;
  if (!la || !lb) return la || lb;
  const profile = bIsNewer(a, b, 'learner') ? lb : la;
  const activity =
    lb.lastActiveDate > la.lastActiveDate ||
    (lb.lastActiveDate === la.lastActiveDate && lb.streak >= la.streak)
      ? lb
      : la;
  return {
    ...profile,
    id: la.id, // the account's identity never changes during a merge
    xp: Math.max(la.xp || 0, lb.xp || 0),
    badges: [...new Set([...(la.badges || []), ...(lb.badges || [])])],
    streak: activity.streak,
    lastActiveDate: activity.lastActiveDate,
    createdAt: la.createdAt < lb.createdAt ? la.createdAt : lb.createdAt,
  };
}

function mergeSrsCard(x: CardSrsState, y: CardSrsState): CardSrsState {
  if (x.reps !== y.reps) return x.reps > y.reps ? x : y;
  return x.due >= y.due ? x : y;
}

function mergeChallenge(x: DailyChallengeState | null, y: DailyChallengeState | null): DailyChallengeState | null {
  if (!x || !y) return x || y;
  if (x.date !== y.date) return x.date > y.date ? x : y;
  if (x.completed !== y.completed) return x.completed ? x : y;
  return x.score >= y.score ? x : y;
}

export function mergeSnapshots(aIn: SyncSnapshot, bIn: SyncSnapshot): SyncSnapshot {
  const a = normalizeSnapshot(aIn);
  const b = normalizeSnapshot(bIn);
  const tombstones = [...new Set([...a.tombstones, ...b.tombstones])];
  const dead = new Set(tombstones);

  const meta: Record<string, string> = { ...a.meta };
  for (const [k, v] of Object.entries(b.meta)) {
    if (!meta[k] || v > meta[k]) meta[k] = v;
  }

  const progress: Record<string, number> = { ...a.progress };
  for (const [k, v] of Object.entries(b.progress)) {
    progress[k] = Math.max(progress[k] || 0, typeof v === 'number' ? v : 0);
  }

  const quizNewer = bIsNewer(a, b, 'quizAnswers');
  const quizAnswers: Record<string, Record<string, number>> = {};
  for (const courseId of new Set([...Object.keys(a.quizAnswers), ...Object.keys(b.quizAnswers)])) {
    const fromA = a.quizAnswers[courseId] || {};
    const fromB = b.quizAnswers[courseId] || {};
    quizAnswers[courseId] = quizNewer ? { ...fromA, ...fromB } : { ...fromB, ...fromA };
  }

  const srs: Record<string, CardSrsState> = { ...a.srs };
  for (const [k, v] of Object.entries(b.srs)) {
    srs[k] = srs[k] ? mergeSrsCard(srs[k], v) : v;
  }

  return {
    version: 1,
    learner: mergeLearner(a, b),
    // Neither side has ever edited the list: keep everything rather than let
    // whichever device pushed last erase the other's courses.
    enrolled:
      (a.meta.enrolled || '') === (b.meta.enrolled || '')
        ? [...new Set([...a.enrolled, ...b.enrolled])]
        : bIsNewer(a, b, 'enrolled')
          ? [...b.enrolled]
          : [...a.enrolled],
    progress,
    customCourses: unionById(a.customCourses, b.customCourses, (c) => c.id, bIsNewer(a, b, 'customCourses')),
    quizAnswers,
    notes: unionById(a.notes, b.notes, (n) => n.id, bIsNewer(a, b, 'notes')).filter((n) => !dead.has(`note:${n.id}`)),
    certificates: unionById(a.certificates, b.certificates, (c) => c.courseId, bIsNewer(a, b, 'certificates')),
    paths: unionById(a.paths, b.paths, (p) => p.id, false, (pa, pb) => ({
      ...pa,
      blueprints: pa.blueprints.map((bp) => {
        const other = pb.blueprints.find((x) => x.id === bp.id);
        return { ...bp, generatedCourseId: bp.generatedCourseId || other?.generatedCourseId };
      }),
    })).filter((p) => !dead.has(`path:${p.id}`)),
    srs,
    dailyChallenge: mergeChallenge(a.dailyChallenge, b.dailyChallenge),
    tombstones,
    meta,
  };
}
