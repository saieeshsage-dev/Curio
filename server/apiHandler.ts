import type { IncomingMessage, ServerResponse } from 'http';
import { extractTextFromBuffer } from './extract';
import {
  chatWithTutor,
  generateCourseWithNemotron,
  generateSampleCourse,
  getDefaultModel,
  isApiKeyConfigured,
} from './openrouter';
import { generateLearningPathWithAI, generateSamplePath } from './paths';
import { pushSnapshot, registerAccount, SyncError } from './sync';

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

const MAX_BODY_BYTES = 40 * 1024 * 1024;

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new SyncError(413, 'Request is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// "Authorization: Bearer K9W4X:ABCD-EFGH-JKLM-NPQR"
function readSyncCredentials(req: IncomingMessage): { learnerId: string; syncKey: string } {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+([^:\s]+):(\S+)$/i);
  if (!match) throw new SyncError(401, 'Missing sync credentials.');
  return { learnerId: match[1], syncKey: match[2] };
}

export async function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  next?: () => void
): Promise<void> {
  const url = req.url || '';
  const method = req.method || 'GET';

  // Allow CORS for local dev flexibility
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // GET /api/status or /status
  if (url === '/api/status' || url === '/status') {
    const keyPresent = isApiKeyConfigured();
    sendJson(res, 200, {
      configured: keyPresent,
      keyPresent,
      model: 'Curio AI',
      message: keyPresent
        ? 'Curio AI is connected and ready'
        : 'OpenRouter API key not detected in .env file. Add OPENROUTER_API_KEY=sk-... to enable live generation.',
    });
    return;
  }

  // POST /api/extract-text
  if ((url === '/api/extract-text' || url === '/extract-text') && method === 'POST') {
    try {
      const raw = await readBody(req);
      const data = JSON.parse(raw);
      const { fileName = 'document.txt', fileBase64 = '', mimeType = '' } = data;

      const buffer = Buffer.from(fileBase64, 'base64');
      const text = await extractTextFromBuffer(buffer, fileName, mimeType);

      sendJson(res, 200, { ok: true, text });
    } catch (err: unknown) {
      console.error('Text extraction error:', err);
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to extract text from document',
      });
    }
    return;
  }

  // POST /api/generate-course
  if ((url === '/api/generate-course' || url === '/generate-course') && method === 'POST') {
    try {
      const raw = await readBody(req);
      const payload = JSON.parse(raw);

      const hasKey = isApiKeyConfigured();

      if (!hasKey) {
        if (payload.allowFallback) {
          const sampleCourse = generateSampleCourse(payload);
          sendJson(res, 200, {
            ok: true,
            course: sampleCourse,
            modelUsed: 'curio-ai-preview',
            warning: 'OpenRouter API key not found in .env. Generated via Curio Sample Studio.',
          });
          return;
        }

        sendJson(res, 400, {
          ok: false,
          error:
            'OpenRouter API key is not configured in your .env file. Please paste your API key into the .env file in the project root: OPENROUTER_API_KEY=sk-or-v1-... and retry.',
        });
        return;
      }

      // Use OpenRouter with nvidia/nemotron-3.5-super-vl:free
      try {
        const course = await generateCourseWithNemotron(payload);
        sendJson(res, 200, {
          ok: true,
          course,
          modelUsed: 'curio-ai',
        });
      } catch (err: unknown) {
        console.error('Course generation with Nemotron failed:', err);
        if (payload.allowFallback) {
          const sampleCourse = generateSampleCourse(payload);
          sendJson(res, 200, {
            ok: true,
            course: sampleCourse,
            modelUsed: 'curio-ai-preview',
            warning:
              (err instanceof Error ? err.message : 'OpenRouter error') +
              ' Generated with Curio Studio preview.',
          });
          return;
        }
        sendJson(res, 500, {
          ok: false,
          error: err instanceof Error ? err.message : 'Unknown generation error occurred',
        });
      }
    } catch (err: unknown) {
      console.error('Course generation failed:', err);
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Unknown generation error occurred',
      });
    }
    return;
  }

  // POST /api/sync/register — turn on sync for a learner; returns the new Sync Key once
  // POST /api/sync/push     — merge this device's data into the account and get the result
  if ((url === '/api/sync/register' || url === '/api/sync/push') && method === 'POST') {
    try {
      const payload = JSON.parse((await readBody(req)) || '{}');
      if (url === '/api/sync/register') {
        const { syncKey, snapshot } = await registerAccount(payload.learnerId, payload.snapshot);
        sendJson(res, 200, { ok: true, syncKey, snapshot, serverTime: new Date().toISOString() });
      } else {
        const { learnerId, syncKey } = readSyncCredentials(req);
        const { snapshot } = await pushSnapshot(learnerId, syncKey, payload.snapshot);
        sendJson(res, 200, { ok: true, snapshot, serverTime: new Date().toISOString() });
      }
    } catch (err: unknown) {
      const status = err instanceof SyncError ? err.status : err instanceof SyntaxError ? 400 : 500;
      if (status === 500) console.error('Sync request failed:', err);
      sendJson(res, status, { ok: false, error: err instanceof Error ? err.message : 'Sync failed' });
    }
    return;
  }

  // POST /api/generate-path (AI Learning Path: goal -> multi-course curriculum)
  if ((url === '/api/generate-path' || url === '/generate-path') && method === 'POST') {
    try {
      const raw = await readBody(req);
      const payload = JSON.parse(raw);
      const goal = typeof payload.goal === 'string' ? payload.goal.trim() : '';
      const grade = typeof payload.grade === 'string' && payload.grade ? payload.grade : 'Grade 5';
      const courseCount = typeof payload.courseCount === 'number' ? payload.courseCount : 4;

      if (!goal) {
        sendJson(res, 400, { ok: false, error: 'Please describe the learning goal for your path.' });
        return;
      }

      if (!isApiKeyConfigured()) {
        sendJson(res, 200, {
          ok: true,
          path: generateSamplePath(goal, grade, courseCount),
          modelUsed: 'curio-ai-preview',
          warning: 'OpenRouter API key not found in .env. Generated via Curio Sample Studio.',
        });
        return;
      }

      try {
        const path = await generateLearningPathWithAI(goal, grade, courseCount);
        sendJson(res, 200, { ok: true, path, modelUsed: 'curio-ai' });
      } catch (err: unknown) {
        console.error('Learning path generation failed, using sample path:', err);
        sendJson(res, 200, {
          ok: true,
          path: generateSamplePath(goal, grade, courseCount),
          modelUsed: 'curio-ai-preview',
          warning: (err instanceof Error ? err.message : 'OpenRouter error') + ' Generated with Curio Studio preview.',
        });
      }
    } catch (err: unknown) {
      console.error('Path generation failed:', err);
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Unknown path generation error occurred',
      });
    }
    return;
  }

  // POST /api/upgrade-courses (Batch AI Upgrade for Existing Courses)
  if ((url === '/api/upgrade-courses' || url === '/upgrade-courses') && method === 'POST') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const { coursesToUpgrade = [] } = payload;

      const targetList = coursesToUpgrade.length > 0 ? coursesToUpgrade : [
        {
          id: 'space-solar-system',
          topic: 'Our Solar System: Cosmic Neighbours',
          grade: 'Grade 5',
          subject: 'Space & Science',
          lessonCount: 3,
          extractedText: 'The Solar System consists of our central star, the Sun, and eight major planets bound by gravity: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune, plus dwarf planets like Pluto, moons, and the asteroid belt. The inner rocky worlds have solid silicate surfaces, while the outer gas and ice giants possess colossal atmospheres and ring systems.',
        },
        {
          id: 'math-fractions',
          topic: 'Fraction Quest: Pizza, Portions & Proportional Reasoning',
          grade: 'Grade 5',
          subject: 'Maths',
          lessonCount: 2,
          extractedText: 'A fraction represents an equal part of a whole unit. The denominator reveals the total equal divisions, while the numerator enumerates the selected parts. Equivalent fractions represent identical magnitudes through scaling. Fractional arithmetic powers culinary scaling, engineering proportions, and financial reasoning.',
        },
        {
          id: 'astrophysics-solar-system',
          topic: 'Astrophysics & Orbital Mechanics',
          grade: 'Grade 10',
          subject: 'Space & Science',
          lessonCount: 3,
          extractedText: 'Keplers three laws of planetary motion govern elliptical celestial mechanics, equal areas swept in equal time intervals, and harmonic period-distance relationships. Newtons universal gravitation unifies these dynamics with gravitational potential energy, orbital velocities, escape velocities, and gravitational slingshots.',
        },
        {
          id: 'biology-photosynthesis',
          topic: 'Photosynthesis & Molecular Machinery of Life',
          grade: 'Grade 7',
          subject: 'Nature & Biology',
          lessonCount: 3,
          extractedText: 'Photosynthesis transforms electromagnetic solar radiation into bio-available chemical potential within plant chloroplasts. Thylakoid light reactions utilize chlorophyll to photolyze water, producing ATP, NADPH, and molecular oxygen. In the stroma, the Calvin cycle fixes atmospheric carbon dioxide into glucose molecules.',
        },
      ];

      const upgradedCourses = [];
      for (const item of targetList) {
        try {
          if (isApiKeyConfigured()) {
            const upgraded = await generateCourseWithNemotron({
              topic: item.topic,
              grade: item.grade,
              subject: item.subject,
              lessonCount: item.lessonCount || 3,
              text: item.extractedText,
            });
            if (item.id) {
              upgraded.id = item.id;
            }
            upgradedCourses.push(upgraded);
          } else {
            const sample = generateSampleCourse({
              topic: item.topic,
              grade: item.grade,
              subject: item.subject,
              lessonCount: item.lessonCount || 3,
            });
            if (item.id) {
              sample.id = item.id;
            }
            upgradedCourses.push(sample);
          }
        } catch (genErr) {
          console.error(`Failed to upgrade course ${item.topic}:`, genErr);
          const sample = generateSampleCourse({
            topic: item.topic,
            grade: item.grade,
            subject: item.subject,
            lessonCount: item.lessonCount || 3,
          });
          if (item.id) {
            sample.id = item.id;
          }
          upgradedCourses.push(sample);
        }
      }

      sendJson(res, 200, {
        ok: true,
        count: upgradedCourses.length,
        courses: upgradedCourses,
        modelUsed: 'curio-ai',
      });
    } catch (err: unknown) {
      console.error('Batch upgrade failed:', err);
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to upgrade courses',
      });
    }
    return;
  }

  // POST /api/tutor-chat
  if ((url === '/api/tutor-chat' || url === '/tutor-chat') && method === 'POST') {
    try {
      const raw = await readBody(req);
      const payload = JSON.parse(raw);

      const hasKey = isApiKeyConfigured();
      if (!hasKey) {
        sendJson(res, 200, {
          ok: true,
          reply:
            "✨ I'm Curio! To unlock live AI discussions, please add your OpenRouter API key to the .env file (OPENROUTER_API_KEY=sk-or-v1-...). In the meantime, re-read the lesson slides and test your knowledge with the quiz!",
        });
        return;
      }

      try {
        const reply = await chatWithTutor(payload);
        sendJson(res, 200, { ok: true, reply });
      } catch (err: unknown) {
        console.warn('Tutor live chat failed, using educational companion fallback:', err);
        const { question, lessonTitle, grade } = payload;
        const fallbackAnswer = `Curio is here! We are exploring "${lessonTitle}" for ${grade}. Regarding your question "${question}": Great questions are the heart of all discovery! Try reviewing the key points in this lesson's slide, and test your understanding with the quiz challenge below.`;
        sendJson(res, 200, {
          ok: true,
          reply: fallbackAnswer,
          warning: err instanceof Error ? err.message : String(err),
        });
      }
    } catch (err: unknown) {
      console.error('Tutor chat failed:', err);
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Tutor chat error',
      });
    }
    return;
  }

  // If not handled, call next() if available
  if (next) {
    next();
  } else {
    sendJson(res, 404, { error: 'Not found' });
  }
}
