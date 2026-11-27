import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import type { Course } from '../types';
import { useLastValue, usePresence } from '../utils/usePresence';

interface CourseSyllabusModalProps {
  course: Course | null;
  isOpen: boolean;
  isEnrolled: boolean;
  onClose: () => void;
  onEnrollAndStart: (courseId: string) => void;
}

export function CourseSyllabusModal({
  course: current,
  isOpen,
  isEnrolled,
  onClose,
  onEnrollAndStart,
}: CourseSyllabusModalProps) {
  const { mounted, closing } = usePresence(isOpen && Boolean(current));
  const course = useLastValue(current);
  if (!mounted || !course) return null;

  const totalLessons = course.lessons.length;
  const totalSlides = course.lessons.reduce((acc, l) => acc + (l.slides?.length || 1), 0);
  const totalQuizzes = course.lessons.reduce((acc, l) => acc + (l.quiz?.length || 0), 0);
  const totalMinutes = course.estimatedMinutes || totalLessons * 12;

  const defaultObjectives = [
    `Master foundational principles of ${course.subject} adapted for ${course.grade}`,
    'Apply conceptual knowledge through multi-step scenario problem solving',
    'Demonstrate mastery across interactive concept matching and vocabulary labs',
    'Earn an accredited Curio Certificate of Completion by passing all module assessments',
  ];

  const objectives = course.learningObjectives && course.learningObjectives.length > 0
    ? course.learningObjectives
    : defaultObjectives;

  const skills = course.skillsGained && course.skillsGained.length > 0
    ? course.skillsGained
    : [course.subject, 'Critical Thinking', 'Scientific Reasoning', `${course.grade} Curriculum`];

  return (
    <div className={`modal-backdrop ${closing ? 'is-closing' : ''}`} onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="syllabus-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '760px',
          width: '92%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
          borderRadius: '24px',
          padding: '0',
          boxShadow: '0 25px 60px -15px rgba(28, 25, 56, 0.3)',
          border: '1px solid #e2e8f0',
        }}
      >
        {/* Header Hero */}
        <div
          style={{
            background: 'linear-gradient(135deg, #2e1065 0%, #4c1d95 50%, #6d28d9 100%)',
            color: 'white',
            padding: '28px 32px',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            position: 'relative',
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close syllabus"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255,255,255,0.15)',
              border: 0,
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              color: 'white',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.8px',
                background: 'rgba(255,255,255,0.2)',
                padding: '4px 10px',
                borderRadius: '20px',
                textTransform: 'uppercase',
              }}
            >
              {course.subject}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                background: '#f59e0b',
                color: '#78350f',
                padding: '4px 10px',
                borderRadius: '20px',
              }}
            >
              {course.grade}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                background: 'rgba(255,255,255,0.15)',
                padding: '4px 10px',
                borderRadius: '20px',
              }}
            >
              {course.difficulty || 'Explorer'}
            </span>
          </div>

          <h1 style={{ font: '800 26px/1.25 Nunito, sans-serif', margin: '8px 0 10px', color: '#ffffff' }}>
            {course.title}
          </h1>

          <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#e9d5ff', margin: 0, maxWidth: '620px' }}>
            {course.description}
          </p>

          {/* Quick Metrics Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '18px',
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid rgba(255,255,255,0.15)',
              fontSize: '12px',
              fontWeight: 600,
              color: '#f3e8ff',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} /> ~{totalMinutes} mins to complete
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BookOpen size={15} /> {totalLessons} Lessons ({totalSlides} Interactive Slides)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Target size={15} /> {totalQuizzes} Graded Questions
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Award size={15} /> Verified Certificate
            </span>
          </div>
        </div>

        {/* Body Content */}
        <div style={{ padding: '28px 32px' }}>
          {/* Instructor & Architecture banner */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: '#ede9fe',
                  color: '#6d28d9',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '20px',
                }}
              >
                <GraduationCap size={22} />
              </div>
              <div>
                <div style={{ font: '800 13px Nunito, sans-serif', color: '#1e293b' }}>
                  {course.instructorRole || 'Curio Senior Faculty & AI Curriculum Engine'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  Engineered with Curio AI · Source: {course.sourceNote || 'Curio Verified Curriculum'}
                </div>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#16a34a',
                background: '#dcfce7',
                padding: '4px 10px',
                borderRadius: '16px',
              }}
            >
              Accredited
            </span>
          </div>

          {/* What you'll learn */}
          <div style={{ marginBottom: '26px' }}>
            <h3
              style={{
                font: '800 16px Nunito, sans-serif',
                color: '#1e293b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
              }}
            >
              <Zap size={18} className="text-purple-600" />
              What You Will Master
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '10px',
              }}
            >
              {objectives.map((obj, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    background: '#faf5ff',
                    border: '1px solid #f3e8ff',
                    borderRadius: '12px',
                    padding: '12px 14px',
                  }}
                >
                  <CheckCircle2 size={16} className="text-purple-600 flex-shrink-0" style={{ marginTop: '2px' }} />
                  <span style={{ fontSize: '12px', lineHeight: 1.5, color: '#3b0764' }}>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills you'll gain */}
          <div style={{ marginBottom: '26px' }}>
            <h4 style={{ font: '800 13px Nunito, sans-serif', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Competencies & Skills
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {skills.map((skill, sIdx) => (
                <span
                  key={sIdx}
                  style={{
                    background: '#f1f5f9',
                    color: '#334155',
                    padding: '5px 12px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  ✦ {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Syllabus Breakdown */}
          <div style={{ marginBottom: '28px' }}>
            <h3
              style={{
                font: '800 16px Nunito, sans-serif',
                color: '#1e293b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
              }}
            >
              <BookOpen size={18} className="text-purple-600" />
              Detailed Course Syllabus
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {course.modules && course.modules.length > 0 ? (
                course.modules.map((mod, modIdx) => (
                  <div
                    key={mod.id}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      background: '#ffffff',
                    }}
                  >
                    <div
                      style={{
                        background: '#f8fafc',
                        padding: '12px 18px',
                        borderBottom: '1px solid #e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '10px', fontWeight: 800, color: '#7c3aed', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                          Module {modIdx + 1}
                        </span>
                        <div style={{ font: '800 14px Nunito, sans-serif', color: '#1e293b' }}>{mod.title}</div>
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {mod.description}
                      </span>
                    </div>

                    <div style={{ padding: '8px 14px' }}>
                      {course.lessons
                        .filter((l) => l.moduleId === mod.id || mod.lessonIds?.includes(l.id))
                        .map((l, lIdx) => (
                          <div
                            key={l.id}
                            style={{
                              padding: '10px 12px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderBottom: lIdx < mod.lessonIds.length - 1 ? '1px solid #f1f5f9' : 'none',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span
                                style={{
                                  width: '26px',
                                  height: '26px',
                                  borderRadius: '8px',
                                  background: '#ede9fe',
                                  color: '#7c3aed',
                                  display: 'grid',
                                  placeItems: 'center',
                                  fontSize: '11px',
                                  fontWeight: 800,
                                }}
                              >
                                {lIdx + 1}
                              </span>
                              <div>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b' }}>{l.title}</div>
                                <div style={{ fontSize: '10px', color: '#64748b' }}>
                                  {l.slides?.length || 1} slides · {l.quiz?.length || 0} quiz items · {l.video ? '🎥 Video Lecture · ' : ''}Practice Lab
                                </div>
                              </div>
                            </div>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>
                              ~{l.readingMinutes || 8} min
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '14px', padding: '12px 18px' }}>
                  {course.lessons.map((l, idx) => (
                    <div
                      key={l.id}
                      style={{
                        padding: '10px 0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: idx < course.lessons.length - 1 ? '1px solid #f1f5f9' : 'none',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 800, color: '#7c3aed', fontSize: '12px' }}>{idx + 1}.</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b' }}>{l.title}</span>
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{l.slides?.length || 1} slides</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Certificate Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
              border: '1px solid #fcd34d',
              borderRadius: '16px',
              padding: '18px 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '26px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  background: '#f59e0b',
                  color: 'white',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Award size={24} />
              </div>
              <div>
                <div style={{ font: '800 14px Nunito, sans-serif', color: '#92400e' }}>
                  Curio Certificate of Course Completion
                </div>
                <div style={{ fontSize: '11px', color: '#b45309' }}>
                  Earn a verified credential with your unique Learner ID to demonstrate mastery upon scoring 70%+ on all quizzes.
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
            <button
              onClick={onClose}
              style={{
                background: '#f1f5f9',
                border: 0,
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#475569',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onEnrollAndStart(course.id);
              }}
              style={{
                background: '#7c3aed',
                border: 0,
                borderRadius: '10px',
                padding: '10px 22px',
                fontSize: '12px',
                fontWeight: 800,
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)',
              }}
            >
              {isEnrolled ? 'Resume Learning' : 'Enroll & Begin Course'} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
