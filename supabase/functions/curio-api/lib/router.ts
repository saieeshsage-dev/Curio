import type { Course, GenerationRequest } from './types.ts';
import {
  assembleCourse,
  chatWithTutor,
  generateCourseOutline,
  generateLessonContent,
  isApiKeyConfigured,
  type CourseOutline,
} from './ai.ts';
import { generateLearningPathWithAI, generateSamplePath } from './paths.ts';
import { pushSnapshot, registerAccount, SyncError, type SyncStore } from './sync.ts';

// ---------------------------------------------------------------
// CURIO API ROUTER
// Plain Fetch-API handler shared by the Supabase Edge Function and the local
// Node dev server. Routes are matched on the path after "/api/" (local) or
// after the function name (Supabase), e.g. ".../curio-api/api/status".
// ---------------------------------------------------------------

export interface RouterContext {
  store: SyncStore;
  // Offline preview course for hosts without an AI key (local dev only)
  sampleCourse?: (req: GenerationRequest) => Course;
}

const NO_AI_KEY = 'The AI service key is not configured on the Curio server.';

const MAX_BODY_BYTES = 40 * 1024 * 1024;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info, x-curio-sync',
};

function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function routeOf(url: string): string {
  const path = new URL(url).pathname;
  const apiIdx = path.indexOf('/api/');
  if (apiIdx !== -1) return path.slice(apiIdx + 5).replace(/\/+$/, '');
  return path.replace(/^.*\/curio-api\/?/, '').replace(/\/+$/, '');
}

// "X-Curio-Sync: K9W4X:ABCD-EFGH-JKLM-NPQR" (Authorization: Bearer … also accepted)
function syncCredentials(req: Request): { learnerId: string; syncKey: string } {
  const header = req.headers.get('x-curio-sync') || (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const match = header.match(/^([A-Za-z0-9]{5}):(\S+)$/);
  if (!match) throw new SyncError(401, 'Missing sync credentials.');
  return { learnerId: match[1], syncKey: match[2] };
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export async function handleCurioRequest(req: Request, ctx: RouterContext): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

  const route = routeOf(req.url);

  if (route === 'status' && req.method === 'GET') {
    const ready = isApiKeyConfigured();
    return json(200, {
      configured: ready,
      keyPresent: ready,
      model: 'Curio AI',
      message: ready ? 'Curio AI is connected and ready' : 'The AI service key is not configured on the Curio server.',
    });
  }

  if (req.method !== 'POST') return json(404, { ok: false, error: 'Not found' });

  if (Number(req.headers.get('content-length') || 0) > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: 'Request is too large.' });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: 'Request body must be JSON.' });
  }

  try {
    switch (route) {
      // ---- course generation (outline -> lessons in parallel -> assemble) ----
      case 'generate-outline': {
        const request = payload.request as GenerationRequest;
        if (!isApiKeyConfigured()) {
          if (!ctx.sampleCourse) return json(503, { ok: false, error: NO_AI_KEY });
          return json(200, {
            ok: true,
            sample: ctx.sampleCourse(request),
            modelUsed: 'curio-ai-preview',
            warning: NO_AI_KEY + ' Showing a Curio Studio preview course.',
          });
        }
        return json(200, { ok: true, outline: await generateCourseOutline(request), modelUsed: 'curio-ai' });
      }

      case 'generate-lesson': {
        const lesson = await generateLessonContent(
          payload.request as GenerationRequest,
          payload.outline as CourseOutline,
          String(payload.lessonId || '')
        );
        return json(200, { ok: true, lesson });
      }

      case 'assemble-course': {
        const course = assembleCourse(
          payload.request as GenerationRequest,
          payload.outline as CourseOutline,
          Array.isArray(payload.lessons) ? payload.lessons : []
        );
        return json(200, { ok: true, course, modelUsed: 'curio-ai' });
      }

      // Older app builds generate a course in one request; do the same steps here.
      case 'generate-course': {
        const request = payload as unknown as GenerationRequest;
        if (!isApiKeyConfigured()) {
          if (!ctx.sampleCourse) return json(503, { ok: false, error: NO_AI_KEY });
          return json(200, { ok: true, course: ctx.sampleCourse(request), modelUsed: 'curio-ai-preview' });
        }
        const outline = await generateCourseOutline(request);
        const lessons = await Promise.all(
          outline.lessons.map((l) => generateLessonContent(request, outline, l.id).catch(() => null))
        );
        return json(200, { ok: true, course: assembleCourse(request, outline, lessons), modelUsed: 'curio-ai' });
      }

      // ---- learning paths ----
      case 'generate-path': {
        const goal = typeof payload.goal === 'string' ? payload.goal.trim() : '';
        const grade = typeof payload.grade === 'string' && payload.grade ? payload.grade : 'Grade 5';
        const courseCount = typeof payload.courseCount === 'number' ? payload.courseCount : 4;
        if (!goal) return json(400, { ok: false, error: 'Please describe the learning goal for your path.' });
        if (!isApiKeyConfigured()) {
          return json(200, {
            ok: true,
            path: generateSamplePath(goal, grade, courseCount),
            modelUsed: 'curio-ai-preview',
            warning: 'The AI service key is not configured on the Curio server. Showing a preview path.',
          });
        }
        try {
          return json(200, { ok: true, path: await generateLearningPathWithAI(goal, grade, courseCount), modelUsed: 'curio-ai' });
        } catch (err) {
          return json(200, {
            ok: true,
            path: generateSamplePath(goal, grade, courseCount),
            modelUsed: 'curio-ai-preview',
            warning: errorMessage(err, 'AI error') + ' Showing a preview path.',
          });
        }
      }

      // ---- AI tutor ----
      case 'tutor-chat': {
        if (!isApiKeyConfigured()) {
          return json(200, {
            ok: true,
            reply:
              "✨ I'm Curio! Live AI answers aren't available right now. Re-read the lesson slides and test yourself with the quiz in the meantime!",
          });
        }
        try {
          // deno-lint-ignore no-explicit-any
          return json(200, { ok: true, reply: await chatWithTutor(payload as any) });
        } catch (err) {
          const lessonTitle = String(payload.lessonTitle || 'this lesson');
          return json(200, {
            ok: true,
            reply: `Curio is here! I couldn't reach my AI brain just now. While we're exploring "${lessonTitle}", try reviewing the key points on this slide and test yourself with the quiz.`,
            warning: errorMessage(err, 'AI error'),
          });
        }
      }

      // ---- account sync ----
      case 'sync/register': {
        const result = await registerAccount(ctx.store, payload.learnerId, payload.snapshot);
        return json(200, { ok: true, ...result, serverTime: new Date().toISOString() });
      }

      case 'sync/push': {
        const { learnerId, syncKey } = syncCredentials(req);
        const result = await pushSnapshot(ctx.store, learnerId, syncKey, payload.snapshot);
        return json(200, { ok: true, ...result, serverTime: new Date().toISOString() });
      }

      default:
        return json(404, { ok: false, error: `Unknown endpoint "${route}"` });
    }
  } catch (err) {
    const status = err instanceof SyncError ? err.status : 500;
    if (status === 500) console.error(`Curio API ${route} failed:`, err);
    return json(status, { ok: false, error: errorMessage(err, 'Request failed') });
  }
}
