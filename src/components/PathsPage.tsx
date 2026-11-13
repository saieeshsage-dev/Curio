import { useState } from 'react';
import { CheckCircle, ChevronRight, Compass, Map, Sparkles, Trash2, Wand2 } from 'lucide-react';
import type { Course, Learner, LearningPath, PathCourseBlueprint } from '../types';
import { generateCourseApi, generatePathApi } from '../services/api';
import {
  deleteLearningPath,
  getLearningPaths,
  markBlueprintGenerated,
  saveLearningPath,
} from '../services/storage';
import { fireConfetti, fireStars } from '../utils/confetti';

const GOAL_IDEAS = [
  'Understand how the human body works',
  'Master fractions and decimals',
  'Learn how computers and coding work',
  'Explore ancient civilizations',
  'Understand climate and weather science',
];

export function PathsPage({
  learner,
  courses,
  progress,
  onPathCourseCreated,
  onNotify,
  onNavigate,
}: {
  learner: Learner;
  courses: Course[];
  progress: Record<string, number>;
  onPathCourseCreated: (course: Course) => void;
  onNotify: (msg: string) => void;
  onNavigate: (to: string) => void;
}) {
  const [paths, setPaths] = useState<LearningPath[]>(() => getLearningPaths());
  const [goal, setGoal] = useState('');
  const [courseCount, setCourseCount] = useState(4);
  const [isGeneratingPath, setIsGeneratingPath] = useState(false);
  const [generatingBlueprintId, setGeneratingBlueprintId] = useState<string | null>(null);

  const handleGeneratePath = async () => {
    const cleanGoal = goal.trim();
    if (!cleanGoal) {
      onNotify('Describe your learning goal first — e.g. "Understand how volcanoes work"');
      return;
    }
    if (isGeneratingPath) return;
    setIsGeneratingPath(true);
    try {
      const { path, warning } = await generatePathApi({ goal: cleanGoal, grade: learner.grade, courseCount });
      saveLearningPath(path);
      setPaths(getLearningPaths());
      setGoal('');
      fireStars();
      onNotify(
        warning
          ? `Path created with Curio Studio preview. ${warning}`
          : `🧭 Your learning path "${path.title}" is ready! Generate each course when you reach it.`
      );
    } catch (err: unknown) {
      onNotify('⚠️ ' + (err instanceof Error ? err.message : 'Path generation failed'));
    } finally {
      setIsGeneratingPath(false);
    }
  };

  const handleGenerateCourse = async (path: LearningPath, bp: PathCourseBlueprint) => {
    if (generatingBlueprintId) return;
    setGeneratingBlueprintId(bp.id);
    onNotify(`⚡ Generating "${bp.title}" with AI — this takes a moment...`);
    try {
      const { course, warning } = await generateCourseApi(
        {
          topic: bp.topic,
          subject: bp.subject,
          grade: path.grade,
          lessonCount: bp.lessonCount,
        },
        true
      );
      onPathCourseCreated(course);
      setPaths(markBlueprintGenerated(path.id, bp.id, course.id));
      fireConfetti();
      onNotify(
        warning
          ? `Course ready (preview mode): ${warning}`
          : `✨ "${course.title}" generated and added to My Learning! +100 XP`
      );
    } catch (err: unknown) {
      onNotify('⚠️ ' + (err instanceof Error ? err.message : 'Course generation failed'));
    } finally {
      setGeneratingBlueprintId(null);
    }
  };

  const handleDeletePath = (path: LearningPath) => {
    if (!window.confirm(`Remove the path "${path.title}"? Courses already generated stay in My Learning.`)) return;
    deleteLearningPath(path.id);
    setPaths(getLearningPaths());
    onNotify('Path removed. Your generated courses are still in My Learning.');
  };

  const courseById = (id?: string) => (id ? courses.find((c) => c.id === id) : undefined);

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">AI CURRICULUM ARCHITECT</span>
        <h1>Learning Paths</h1>
        <p>
          Tell Curio your goal and the AI maps a complete multi-course journey for {learner.grade} — then
          auto-generates each course exactly when you need it.
        </p>
      </div>

      {/* Goal input panel */}
      <div className="panel path-goal-panel">
        <div className="panel-heading">
          <span className="step-number">
            <Map size={13} />
          </span>
          <div>
            <h2>What do you want to master?</h2>
            <p>One sentence is enough. Curio Pathfinder designs the full curriculum around it.</p>
          </div>
        </div>

        <input
          className="topic-input"
          placeholder='e.g. "Understand how the human body works" or "Get great at algebra"'
          value={goal}
          maxLength={160}
          onChange={(e) => setGoal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleGeneratePath();
          }}
          disabled={isGeneratingPath}
        />

        <div className="path-goal-row">
          <label className="path-count-label">
            Courses in path
            <select value={courseCount} onChange={(e) => setCourseCount(Number(e.target.value))} disabled={isGeneratingPath}>
              <option value={3}>3 — Quick journey</option>
              <option value={4}>4 — Balanced</option>
              <option value={5}>5 — Deep dive</option>
              <option value={6}>6 — Full mastery</option>
            </select>
          </label>
          <button className="button primary" onClick={handleGeneratePath} disabled={isGeneratingPath}>
            {isGeneratingPath ? (
              <>
                <span className="spinner" /> Designing your path...
              </>
            ) : (
              <>
                <Wand2 size={15} /> Generate Learning Path
              </>
            )}
          </button>
        </div>

        <div className="goal-ideas">
          {GOAL_IDEAS.map((idea) => (
            <button key={idea} className="goal-chip" onClick={() => setGoal(idea)} disabled={isGeneratingPath}>
              {idea}
            </button>
          ))}
        </div>
      </div>

      {/* Existing paths */}
      {paths.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 18 }}>
          <span>🧭</span>
          <h2>No learning paths yet</h2>
          <p>Describe a goal above and the AI will chart your complete journey from foundations to mastery.</p>
        </div>
      ) : (
        paths.map((path) => {
          const doneCount = path.blueprints.filter((b) => {
            const c = courseById(b.generatedCourseId);
            return c && (progress[c.id] || 0) >= c.lessons.length;
          }).length;
          const generatedCount = path.blueprints.filter((b) => b.generatedCourseId).length;
          // The next course to unlock is the first ungenerated blueprint
          const nextBlueprintId = path.blueprints.find((b) => !b.generatedCourseId)?.id;

          return (
            <section key={path.id} className="path-card">
              <header className="path-card-head">
                <div className={`path-icon ${path.color}`}>{path.icon}</div>
                <div className="path-head-copy">
                  <span className="subject-tag">
                    GOAL: {path.goal.toUpperCase()} · {path.grade}
                  </span>
                  <h2>{path.title}</h2>
                  <p>{path.description}</p>
                </div>
                <div className="path-head-side">
                  <div className="path-progress-ring">
                    <b>
                      {doneCount}/{path.blueprints.length}
                    </b>
                    <span>courses completed</span>
                  </div>
                  <button className="icon-button path-delete" title="Remove path" onClick={() => handleDeletePath(path)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </header>

              {path.milestones.length > 0 && (
                <div className="path-milestones">
                  {path.milestones.map((m, i) => (
                    <span key={i}>
                      <Sparkles size={11} /> {m}
                    </span>
                  ))}
                </div>
              )}

              <ol className="path-timeline">
                {path.blueprints.map((bp) => {
                  const course = courseById(bp.generatedCourseId);
                  const completed = course && (progress[course.id] || 0) >= course.lessons.length;
                  const started = course && (progress[course.id] || 0) > 0;
                  const isNext = bp.id === nextBlueprintId;
                  const isBusy = generatingBlueprintId === bp.id;

                  return (
                    <li key={bp.id} className={`path-step ${completed ? 'done' : ''} ${isNext ? 'next' : ''}`}>
                      <span className="path-step-marker">
                        {completed ? <CheckCircle size={15} /> : bp.order}
                      </span>
                      <div className="path-step-body">
                        <div className="path-step-top">
                          <h3>{bp.title}</h3>
                          <span className="path-step-meta">
                            {bp.subject} · {bp.lessonCount} lessons
                          </span>
                        </div>
                        <p>{bp.description}</p>
                        {bp.skills.length > 0 && (
                          <div className="path-skills">
                            {bp.skills.map((s) => (
                              <span key={s}>{s}</span>
                            ))}
                          </div>
                        )}
                        <div className="path-step-actions">
                          {course ? (
                            <>
                              <button className="button primary small-button" onClick={() => onNavigate(`/course/${course.id}`)}>
                                {completed ? 'Revisit Course' : started ? 'Continue Course' : 'Start Course'}{' '}
                                <ChevronRight size={13} />
                              </button>
                              {completed && <span className="path-done-tag">✓ Completed</span>}
                            </>
                          ) : (
                            <button
                              className="button primary small-button generate-course-btn"
                              onClick={() => handleGenerateCourse(path, bp)}
                              disabled={Boolean(generatingBlueprintId)}
                            >
                              {isBusy ? (
                                <>
                                  <span className="spinner" /> Generating with AI...
                                </>
                              ) : (
                                <>
                                  <Wand2 size={13} /> Generate Course with AI
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {generatedCount === path.blueprints.length && doneCount === path.blueprints.length && (
                <div className="path-complete-banner">
                  🏆 Path complete! You achieved your goal: <b>{path.goal}</b>
                </div>
              )}
            </section>
          );
        })
      )}

      {paths.length > 0 && (
        <p className="prototype-note" style={{ textAlign: 'center', marginTop: 18 }}>
          <Compass size={10} /> Each course is auto-generated by AI the moment you unlock it, tailored to {learner.grade}.
        </p>
      )}
    </>
  );
}
