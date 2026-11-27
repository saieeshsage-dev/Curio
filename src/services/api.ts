import type {
  Course,
  GenerationRequest,
  LearningPath,
  Lesson,
  PathGenerationRequest,
  ServerStatusResponse,
  TutorChatRequest,
} from '../types';
import type { CourseOutline } from '../../supabase/functions/curio-api/lib/ai.ts';
import { apiUrl } from './apiBase';

export { extractTextFromFile } from './extractText';

// POSTs JSON to the Curio backend and returns the parsed body, turning
// gateway errors (which aren't JSON) into readable messages.
async function postJson<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the Curio server. Check your internet connection and try again.");
  }
  const text = await res.text();
  let data: { ok?: boolean; error?: string } & Record<string, unknown>;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      res.status === 504 || res.status === 546
        ? 'The AI took too long to respond. Please try again.'
        : `The Curio server returned an unexpected response (HTTP ${res.status}).`
    );
  }
  if (!res.ok || !data.ok) throw new Error(data.error || `Request failed (HTTP ${res.status})`);
  return data as T;
}

export async function checkServerStatus(): Promise<ServerStatusResponse> {
  try {
    const res = await fetch(apiUrl('/api/status'));
    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }
    return (await res.json()) as ServerStatusResponse;
  } catch (err: unknown) {
    return {
      configured: false,
      keyPresent: false,
      model: 'Curio AI',
      message: err instanceof Error ? err.message : 'Unable to connect to server API',
    };
  }
}

export type GenerationProgress =
  | { stage: 'outline' }
  | { stage: 'lessons'; done: number; total: number }
  | { stage: 'assembling' };

const LESSON_CONCURRENCY = 3;

// Builds a course in small steps (each well inside the server's time limit):
// plan the course, write lessons in parallel, then assemble.
export async function generateCourseApi(
  req: GenerationRequest,
  onProgress?: (p: GenerationProgress) => void
): Promise<{ course: Course; modelUsed: string; warning?: string }> {
  onProgress?.({ stage: 'outline' });
  const first = await postJson<{ outline?: CourseOutline; sample?: Course; warning?: string; modelUsed?: string }>(
    '/api/generate-outline',
    { request: req }
  );
  if (first.sample) {
    return { course: first.sample, modelUsed: first.modelUsed || 'curio-ai-preview', warning: first.warning };
  }
  const outline = first.outline!;

  const lessons: Array<Partial<Lesson> | null> = new Array(outline.lessons.length).fill(null);
  let done = 0;
  onProgress?.({ stage: 'lessons', done, total: lessons.length });

  const writeLesson = async (index: number) => {
    const lessonId = outline.lessons[index].id;
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const { lesson } = await postJson<{ lesson: Partial<Lesson> }>('/api/generate-lesson', {
          request: req,
          outline,
          lessonId,
        });
        lessons[index] = lesson;
        done += 1;
        onProgress?.({ stage: 'lessons', done, total: lessons.length });
        return;
      } catch (err) {
        lastError = err;
      }
    }
    throw new Error(
      `Couldn't write the lesson "${outline.lessons[index].title}": ${
        lastError instanceof Error ? lastError.message : 'unknown error'
      }`
    );
  };

  const queue = outline.lessons.map((_, i) => i);
  const workers = Array.from({ length: Math.min(LESSON_CONCURRENCY, queue.length) }, async () => {
    while (queue.length) await writeLesson(queue.shift()!);
  });
  await Promise.all(workers);

  onProgress?.({ stage: 'assembling' });
  const { course } = await postJson<{ course: Course }>('/api/assemble-course', { request: req, outline, lessons });
  return { course, modelUsed: 'curio-ai' };
}

export async function generatePathApi(
  req: PathGenerationRequest
): Promise<{ path: LearningPath; modelUsed: string; warning?: string }> {
  const data = await postJson<{ path: LearningPath; modelUsed?: string; warning?: string }>('/api/generate-path', req);
  return { path: data.path, modelUsed: data.modelUsed || 'curio-ai', warning: data.warning };
}

export async function sendTutorChatMessage(req: TutorChatRequest): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/tutor-chat', req);
  return data.reply;
}
