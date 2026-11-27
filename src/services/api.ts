import type {
  Course,
  GenerationRequest,
  LearningPath,
  PathGenerationRequest,
  ServerStatusResponse,
  TutorChatRequest,
} from '../types';
import { apiUrl } from './apiBase';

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

export async function extractTextFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    const isText =
      file.type.startsWith('text/') ||
      /\.(txt|md|json|csv|tsv|yaml|yml)$/i.test(file.name);

    if (isText) {
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read text file.'));
      reader.readAsText(file);
      return;
    }

    // Binary / PDF / DOCX: read as Base64 and send to /api/extract-text
    reader.onload = async () => {
      try {
        const result = reader.result as string;
        // strip data:...;base64, prefix
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        const res = await fetch(apiUrl('/api/extract-text'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            fileBase64: base64,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Failed to extract text from document');
        }
        resolve(data.text || '');
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file buffer.'));
    reader.readAsDataURL(file);
  });
}

export async function generateCourseApi(
  req: GenerationRequest,
  allowFallback = true
): Promise<{ course: Course; modelUsed: string; warning?: string }> {
  const res = await fetch(apiUrl('/api/generate-course'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...req,
      allowFallback,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Course generation failed');
  }

  return {
    course: data.course as Course,
    modelUsed: data.modelUsed || 'curio-ai',
    warning: data.warning,
  };
}

export async function generatePathApi(
  req: PathGenerationRequest
): Promise<{ path: LearningPath; modelUsed: string; warning?: string }> {
  const res = await fetch(apiUrl('/api/generate-path'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Learning path generation failed');
  }

  return {
    path: data.path as LearningPath,
    modelUsed: data.modelUsed || 'curio-ai',
    warning: data.warning,
  };
}

export async function sendTutorChatMessage(req: TutorChatRequest): Promise<string> {
  const res = await fetch(apiUrl('/api/tutor-chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Failed to receive reply from Curio Tutor');
  }

  return data.reply as string;
}
