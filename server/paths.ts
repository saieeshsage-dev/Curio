import type { Course } from '../src/types';
import { callOpenRouter, getGradePedagogicalGuidelines, tryRepairJson } from './openrouter';

// ---------------------------------------------------------------
// AI LEARNING PATH GENERATOR
// Turns a learning goal into a complete multi-course curriculum
// ---------------------------------------------------------------

export interface PathBlueprintShape {
  id: string;
  order: number;
  title: string;
  topic: string;
  subject: string;
  description: string;
  lessonCount: number;
  skills: string[];
}

export interface LearningPathShape {
  id: string;
  goal: string;
  title: string;
  description: string;
  grade: string;
  icon: string;
  color: Course['color'];
  milestones: string[];
  blueprints: PathBlueprintShape[];
  createdAt: string;
  sourceNote?: string;
}

export async function generateLearningPathWithAI(goal: string, grade: string, courseCount = 4): Promise<LearningPathShape> {
  const count = Math.min(6, Math.max(3, courseCount));
  const pedagogicalRules = getGradePedagogicalGuidelines(grade);

  const systemPrompt = `You are Curio Pathfinder, a world-class curriculum designer who maps a learner's goal into a complete, sequenced learning path.

LEARNER GRADE: ${grade}
LEARNING GOAL: ${goal}
TARGET COURSE COUNT: exactly ${count} courses, ordered from foundations to mastery

GRADE-ADAPTIVE PEDAGOGY YOU MUST FOLLOW:
${pedagogicalRules}

RULES:
1. Break the goal into ${count} distinct, progressive courses. Each course covers ONE coherent theme; together they fully achieve the goal.
2. Course 1 assumes zero prior knowledge. Each later course builds directly on the previous ones.
3. Every course gets a specific, teachable topic (what an expert would actually structure lessons around), not a vague label.
4. Milestones are 3-4 short "You will be able to..." statements describing capability gained along the path.

OUTPUT: ONLY a valid JSON object, no commentary, no markdown fences:
{
  "title": "Inspiring short path title (max 8 words)",
  "description": "2-sentence overview of the journey, written for ${grade}",
  "icon": "single relevant emoji",
  "color": "violet" | "orange" | "green" | "blue" | "pink" | "teal" | "amber",
  "milestones": ["You will be able to ...", "..."],
  "courses": [
    {
      "title": "Course 1: Specific Course Title",
      "topic": "Precise teachable topic for the course generator",
      "subject": "Subject area (e.g. Maths, Space & Science, History, Coding & Technology, Language & Arts)",
      "description": "What this course teaches and why it comes at this point in the path",
      "lessonCount": 3,
      "skills": ["Skill 1", "Skill 2", "Skill 3"]
    }
  ]
}`;

  const raw = await callOpenRouter(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Design the complete ${count}-course learning path for a ${grade} learner whose goal is: "${goal}". Return ONLY the JSON object.`,
      },
    ],
    6000
  );

  return sanitizeLearningPath(parseLoosePathJson(raw), goal, grade, count);
}

function parseLoosePathJson(raw: string): Record<string, unknown> {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first !== -1 && last > first) {
    cleaned = cleaned.substring(first, last + 1);
  }
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const repaired = tryRepairJson(cleaned);
    if (repaired) return repaired as Record<string, unknown>;
    throw new Error('The AI model response could not be parsed into a learning path. Please try again.');
  }
}

function sanitizeLearningPath(p: Record<string, unknown>, goal: string, grade: string, count: number): LearningPathShape {
  const colors: Course['color'][] = ['violet', 'orange', 'green', 'blue', 'pink', 'teal', 'amber'];
  const color = colors.includes(p.color as Course['color']) ? (p.color as Course['color']) : 'blue';
  const id = 'path-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);

  const rawCourses = Array.isArray(p.courses) ? (p.courses as Array<Record<string, unknown>>) : [];
  const blueprints: PathBlueprintShape[] = rawCourses.slice(0, 6).map((c, idx) => ({
    id: `${id}-bp-${idx + 1}`,
    order: idx + 1,
    title: typeof c.title === 'string' && c.title ? c.title : `Course ${idx + 1}`,
    topic: typeof c.topic === 'string' && c.topic ? c.topic : typeof c.title === 'string' && c.title ? c.title : goal,
    subject: typeof c.subject === 'string' && c.subject ? c.subject : 'General Knowledge',
    description: typeof c.description === 'string' ? c.description : `Step ${idx + 1} on your journey toward: ${goal}`,
    lessonCount: typeof c.lessonCount === 'number' ? Math.min(5, Math.max(2, c.lessonCount)) : 3,
    skills: Array.isArray(c.skills) ? (c.skills as string[]).filter((s) => typeof s === 'string').slice(0, 5) : [],
  }));

  if (blueprints.length === 0) {
    throw new Error('The AI returned a learning path without any courses. Please try again.');
  }

  return {
    id,
    goal,
    title: typeof p.title === 'string' && p.title ? p.title : `Path to ${goal}`,
    description:
      typeof p.description === 'string' && p.description
        ? p.description
        : `A ${blueprints.length}-course journey designed for ${grade} to master: ${goal}.`,
    grade,
    icon: typeof p.icon === 'string' && p.icon ? p.icon : '🧭',
    color,
    milestones: Array.isArray(p.milestones)
      ? (p.milestones as string[]).filter((m) => typeof m === 'string').slice(0, 5)
      : [`You will be able to confidently explain the core ideas behind ${goal}`],
    blueprints,
    createdAt: new Date().toISOString(),
    sourceNote: `Auto-generated learning path (${count} courses requested)`,
  };
}

// Deterministic sample path used when no API key is configured or the AI call fails
export function generateSamplePath(goal: string, grade: string, courseCount = 4): LearningPathShape {
  const count = Math.min(6, Math.max(3, courseCount));
  const id = 'path-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
  const cleanGoal = goal.trim() || 'Explore a New Topic';
  const titled = cleanGoal.charAt(0).toUpperCase() + cleanGoal.slice(1);

  const stageNames = [
    { stage: 'Foundations', desc: 'Build the essential vocabulary and mental models from zero.' },
    { stage: 'Core Mechanisms', desc: 'Understand how the key processes and ideas actually work, step by step.' },
    { stage: 'Applications in the Real World', desc: 'Connect the ideas to everyday life, case studies, and practical examples.' },
    { stage: 'Advanced Connections', desc: 'Link ideas together into systems and tackle more challenging questions.' },
    { stage: 'Mastery Projects & Review', desc: 'Consolidate everything with challenge questions and synthesis.' },
    { stage: 'Beyond the Horizon', desc: 'Explore open questions and where to take your learning next.' },
  ];

  return {
    id,
    goal: cleanGoal,
    title: `Your Path: ${titled}`,
    description: `A ${count}-course guided journey for ${grade}, moving from first foundations all the way to confident mastery of ${cleanGoal}.`,
    grade,
    icon: '🧭',
    color: 'blue',
    milestones: [
      `You will be able to explain the foundations of ${cleanGoal} in your own words`,
      `You will be able to describe the key mechanisms behind ${cleanGoal}`,
      `You will be able to apply ${cleanGoal} to real-world situations`,
      `You will be able to answer challenge questions with confidence`,
    ],
    blueprints: stageNames.slice(0, count).map((s, idx) => ({
      id: `${id}-bp-${idx + 1}`,
      order: idx + 1,
      title: `Course ${idx + 1}: ${titled} — ${s.stage}`,
      topic: `${titled}: ${s.stage}`,
      subject: 'General Knowledge',
      description: s.desc,
      lessonCount: 3,
      skills: [s.stage, 'Critical Thinking', 'Applied Understanding'],
    })),
    createdAt: new Date().toISOString(),
    sourceNote: 'Generated by Curio Sample Studio (add an OpenRouter API key for live AI paths)',
  };
}
