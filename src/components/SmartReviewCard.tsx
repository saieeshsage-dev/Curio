import { useMemo, useState } from 'react';
import { BrainCircuit, Wand2 } from 'lucide-react';
import type { Course, Learner } from '../types';
import { buildReviewGenerationRequest, deriveWeakConcepts } from '../services/learning';
import { generateCourseApi } from '../services/api';
import { fireStars } from '../utils/confetti';

export function SmartReviewCard({
  learner,
  courses,
  quizAnswers,
  onCourseCreated,
  onNotify,
}: {
  learner: Learner;
  courses: Course[];
  quizAnswers: Record<string, Record<string, number>>;
  onCourseCreated: (course: Course, navigateToCourse?: boolean) => void;
  onNotify: (msg: string) => void;
}) {
  const weak = useMemo(
    () => deriveWeakConcepts(courses.filter((c) => !c.id.startsWith('smart-review')), quizAnswers),
    [courses, quizAnswers]
  );
  const [isGenerating, setIsGenerating] = useState(false);

  if (weak.length === 0) return null;

  const uniqueConcepts = [...new Set(weak.map((w) => w.concept))];
  const preview = uniqueConcepts.slice(0, 2).map((c) => (c.length > 42 ? c.slice(0, 42) + '…' : c));

  const handleGenerateReview = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    onNotify('🧠 AI is building a personalized review course around your tricky concepts...');
    try {
      const req = buildReviewGenerationRequest(weak, learner.grade);
      const { course, warning } = await generateCourseApi(req, true);
      course.id = 'smart-review-' + Date.now().toString(36);
      course.icon = '🧠';
      course.sourceNote = 'Smart Review — auto-generated from your quiz results';
      onCourseCreated(course, true);
      fireStars();
      onNotify(
        warning
          ? `Review course ready (preview mode): ${warning}`
          : '✨ Your personalized Smart Review course is ready — re-learning each concept from a fresh angle!'
      );
    } catch (err: unknown) {
      onNotify('⚠️ ' + (err instanceof Error ? err.message : 'Smart Review generation failed'));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="smart-review-card">
      <div className="sr-icon">
        <BrainCircuit size={20} />
      </div>
      <div className="sr-copy">
        <b>
          Smart Review · {uniqueConcepts.length} concept{uniqueConcepts.length === 1 ? '' : 's'} to strengthen
        </b>
        <span>
          Tricky so far: {preview.join(' · ')}
          {uniqueConcepts.length > preview.length ? ` +${uniqueConcepts.length - preview.length} more` : ''}
        </span>
      </div>
      <button className="button primary small-button" onClick={handleGenerateReview} disabled={isGenerating}>
        {isGenerating ? (
          <>
            <span className="spinner" /> Building...
          </>
        ) : (
          <>
            <Wand2 size={13} /> Generate AI Review
          </>
        )}
      </button>
    </div>
  );
}
