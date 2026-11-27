import React, { useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types';
import { fireConfetti } from '../utils/confetti';

interface GradedAssessmentViewProps {
  lessonTitle: string;
  moduleTitle?: string;
  questions: QuizQuestion[];
  savedAnswers: Record<string, number>;
  onSaveAnswer: (questionId: string, optionIdx: number, isCorrect: boolean) => void;
  onAssessmentPassed?: (scorePercent: number) => void;
}

export function GradedAssessmentView({
  lessonTitle,
  moduleTitle,
  questions,
  savedAnswers,
  onSaveAnswer,
  onAssessmentPassed,
}: GradedAssessmentViewProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(() => {
    return { ...savedAnswers };
  });

  const [submitted, setSubmitted] = useState<boolean>(() => {
    // If all questions have been answered previously, start in submitted/review mode
    return questions.length > 0 && questions.every((q) => typeof savedAnswers[q.id] === 'number');
  });

  const handleSelect = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const answeredCount = questions.filter((q) => typeof selectedAnswers[q.id] === 'number').length;
  const isComplete = answeredCount === questions.length;

  const handleSubmit = () => {
    if (!isComplete) return;

    let correctCount = 0;
    questions.forEach((q) => {
      const chosen = selectedAnswers[q.id];
      const isCorrect = chosen === q.correctIndex;
      if (isCorrect) correctCount++;
      onSaveAnswer(q.id, chosen, isCorrect);
    });

    const percent = Math.round((correctCount / questions.length) * 100);
    setSubmitted(true);

    if (percent >= 70) {
      fireConfetti();
      onAssessmentPassed?.(percent);
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  // Calculate scores if submitted
  const correctCount = questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
  const scorePercent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const isPassed = scorePercent >= 70;

  return (
    <div className="graded-assessment-container" style={{ marginTop: '20px' }}>
      {/* Assessment Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
          color: 'white',
          padding: '24px 28px',
          borderRadius: '18px',
          marginBottom: '20px',
          boxShadow: '0 8px 24px rgba(49, 46, 129, 0.15)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '0.8px',
              color: '#c7d2fe',
              textTransform: 'uppercase',
            }}
          >
            {moduleTitle ? `${moduleTitle} · ` : ''}GRADED KNOWLEDGE ASSESSMENT
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(255,255,255,0.15)',
              padding: '3px 10px',
              borderRadius: '20px',
              color: '#e0e7ff',
            }}
          >
            Passing Threshold: 70%
          </span>
        </div>

        <h2 style={{ font: '800 20px Nunito, sans-serif', margin: '4px 0 6px', color: '#ffffff' }}>
          {lessonTitle}: Mastery Evaluation
        </h2>
        <p style={{ fontSize: '12px', color: '#c7d2fe', margin: 0 }}>
          Test your conceptual understanding across {questions.length} questions. Achieve 70% or higher to demonstrate mastery and advance toward your verified course certificate.
        </p>

        {/* Progress Tracker */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              flex: 1,
              height: '6px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '6px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${(answeredCount / questions.length) * 100}%`,
                height: '100%',
                background: '#a5b4fc',
                borderRadius: '6px',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#e0e7ff' }}>
            {answeredCount} of {questions.length} answered
          </span>
        </div>
      </div>

      {/* Submitted Scorecard Banner */}
      {submitted && (
        <div
          style={{
            background: isPassed ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${isPassed ? '#86efac' : '#fca5a5'}`,
            borderRadius: '16px',
            padding: '20px 24px',
            marginBottom: '22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: isPassed ? '#22c55e' : '#ef4444',
                color: 'white',
                display: 'grid',
                placeItems: 'center',
                fontSize: '22px',
                fontWeight: 800,
                boxShadow: isPassed
                  ? '0 6px 16px rgba(34, 197, 94, 0.3)'
                  : '0 6px 16px rgba(239, 68, 68, 0.3)',
              }}
            >
              {scorePercent}%
            </div>
            <div>
              <div
                style={{
                  font: '800 16px Nunito, sans-serif',
                  color: isPassed ? '#166534' : '#991b1b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {isPassed ? (
                  <>
                    <CheckCircle2 size={18} /> Assessment Passed with Mastery!
                  </>
                ) : (
                  <>
                    <AlertCircle size={18} /> Needs Review (Score below 70%)
                  </>
                )}
              </div>
              <div style={{ fontSize: '12px', color: isPassed ? '#15803d' : '#b91c1c' }}>
                {isPassed
                  ? `Great work! You scored ${correctCount} of ${questions.length} correctly. +${questions.length * 20} XP added!`
                  : `You scored ${correctCount} of ${questions.length}. Review the explanations below and retake to master this module.`}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleRetake}
              style={{
                background: 'white',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                padding: '9px 16px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <RefreshCw size={14} /> Retake Assessment
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {questions.map((q, idx) => {
          const selected = selectedAnswers[q.id];
          const hasSelected = typeof selected === 'number';
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={q.id}
              style={{
                background: '#ffffff',
                border: submitted
                  ? isCorrect
                    ? '1px solid #86efac'
                    : '1px solid #fca5a5'
                  : '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '20px 22px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              }}
            >
              {/* Question Meta Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      font: '800 12px Nunito, sans-serif',
                      color: '#4338ca',
                      background: '#e0e7ff',
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    Question {idx + 1}
                  </span>
                  {q.difficulty && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: '#64748b',
                        background: '#f1f5f9',
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {q.difficulty}
                    </span>
                  )}
                </div>

                {q.conceptTested && (
                  <span style={{ fontSize: '10px', color: '#64748b', fontWeight: 600 }}>
                    Concept: <b>{q.conceptTested}</b>
                  </span>
                )}
              </div>

              {/* Question Text */}
              <h3 style={{ font: '700 14px/1.5 Nunito, sans-serif', color: '#1e293b', margin: '0 0 16px' }}>
                {q.question}
              </h3>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected === optIdx;
                  const isAnswerKey = optIdx === q.correctIndex;

                  let border = '1px solid #cbd5e1';
                  let background = '#ffffff';
                  let textColor = '#334155';

                  if (submitted) {
                    if (isAnswerKey) {
                      border = '2px solid #22c55e';
                      background = '#f0fdf4';
                      textColor = '#15803d';
                    } else if (isChosen && !isAnswerKey) {
                      border = '2px solid #ef4444';
                      background = '#fef2f2';
                      textColor = '#991b1b';
                    }
                  } else if (isChosen) {
                    border = '2px solid #6366f1';
                    background = '#eef2ff';
                    textColor = '#3730a3';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border,
                        background,
                        color: textColor,
                        fontSize: '12px',
                        fontWeight: isChosen || (submitted && isAnswerKey) ? 700 : 500,
                        textAlign: 'left',
                        cursor: submitted ? 'default' : 'pointer',
                        transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
                      }}
                    >
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          border: `1.5px solid ${isChosen ? '#6366f1' : '#94a3b8'}`,
                          background: isChosen ? '#6366f1' : 'transparent',
                          color: isChosen ? '#ffffff' : '#475569',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '11px',
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span style={{ flex: 1 }}>{opt}</span>
                      {submitted && isAnswerKey && <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />}
                      {submitted && isChosen && !isAnswerKey && (
                        <XCircle size={16} className="text-red-500 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Detailed Explanation / Review */}
              {submitted && (
                <div
                  style={{
                    marginTop: '14px',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: isCorrect ? '#f0fdf4' : '#fffbeb',
                    border: `1px solid ${isCorrect ? '#bbf7d0' : '#fde68a'}`,
                    fontSize: '11px',
                    lineHeight: 1.6,
                    color: isCorrect ? '#14532d' : '#78350f',
                  }}
                >
                  <div style={{ fontWeight: 800, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} />
                    {isCorrect ? 'Correct Explanation:' : 'Pedagogical Explanation:'}
                  </div>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      {!submitted && (
        <div
          style={{
            marginTop: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '14px',
          }}
        >
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            {isComplete ? (
              <span style={{ color: '#16a34a', fontWeight: 700 }}>
                ✓ All {questions.length} questions answered! Ready to submit.
              </span>
            ) : (
              <span>Please answer all {questions.length} questions before submitting.</span>
            )}
          </div>

          <button
            type="button"
            disabled={!isComplete}
            onClick={handleSubmit}
            style={{
              background: isComplete ? '#4f46e5' : '#cbd5e1',
              color: 'white',
              border: 0,
              borderRadius: '10px',
              padding: '11px 24px',
              fontSize: '12px',
              fontWeight: 800,
              cursor: isComplete ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: isComplete ? '0 4px 14px rgba(79, 70, 229, 0.35)' : 'none',
              transition: 'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease',
            }}
          >
            Submit Assessment <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
