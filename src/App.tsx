import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  FileText,
  Flame,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Key,
  Layers,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Star,
  Type,
  Upload,
  User,
  X,
} from 'lucide-react';

import type { Course, Learner, Lesson, ServerStatusResponse } from './types';
import {
  addLearnerXp,
  createDefaultLearner,
  getAllCourses,
  getCourseProgress,
  getEnrolledCourseIds,
  getQuizAnswers,
  getSavedLearner,
  saveCourseProgress,
  saveCustomCourse,
  saveEnrolledCourseIds,
  saveLearner,
  saveQuizAnswer,
  updateLearnerStreak,
} from './services/storage';
import { checkServerStatus, extractTextFromFile, generateCourseApi } from './services/api';
import { UPGRADE_TARGETS } from './services/upgradeTargets';
import { startAutoSync, SYNCED_EVENT } from './services/sync';
import { SyncModal, SyncStatusButton } from './components/SyncModal';
import { fireConfetti, fireStars } from './utils/confetti';
import { renderRich, RichContent } from './utils/richText';
import { LearnerProfileModal } from './components/LearnerProfileModal';
import { ModelStatusPill } from './components/ModelStatusPill';
import { EnvNoticeBanner } from './components/EnvNoticeBanner';
import { TutorDrawer } from './components/TutorDrawer';
import { MatchingActivity } from './components/MatchingActivity';
import { WordPuzzleActivity } from './components/WordPuzzleActivity';
import { LessonVideoPlayer } from './components/LessonVideoPlayer';
import { CourseSyllabusModal } from './components/CourseSyllabusModal';
import { CourseCertificateModal } from './components/CourseCertificateModal';
import { GradedAssessmentView } from './components/GradedAssessmentView';
import { LearnerNotebook } from './components/LearnerNotebook';
import { PathsPage } from './components/PathsPage';
import { FlashcardsPage } from './components/FlashcardsPage';
import { DailyChallengeCard } from './components/DailyChallengeCard';
import { SmartReviewCard } from './components/SmartReviewCard';
import {
  deleteLearnerNote,
  getAllCertificates,
  getCourseCertificate,
  getLearnerNotes,
  saveCourseCertificate,
  saveLearnerNote,
} from './services/storage';
import type { CourseCertificate, LearnerNote } from './types';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/create', label: 'Create Studio', icon: Plus },
  { to: '/paths', label: 'Learning Paths', icon: MapIcon },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/learning', label: 'My Learning', icon: BookOpen },
  { to: '/flashcards', label: 'Flashcards', icon: Layers },
];

const BOTTOM_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/paths', label: 'Paths', icon: MapIcon },
  { to: '/create', label: 'Create', icon: Plus },
  { to: '/learning', label: 'Learning', icon: BookOpen },
  { to: '/flashcards', label: 'Cards', icon: Layers },
];

export default function App() {
  const [learner, setLearner] = useState<Learner | null>(() => {
    const saved = getSavedLearner();
    return saved ? updateLearnerStreak(saved) : null;
  });

  const [courses, setCourses] = useState<Course[]>(() => getAllCourses());
  const [enrolled, setEnrolled] = useState<string[]>(() => getEnrolledCourseIds());
  const [progress, setProgress] = useState<Record<string, number>>(() => getCourseProgress());
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<string, number>>>(() => getQuizAnswers());

  const [serverStatus, setServerStatus] = useState<ServerStatusResponse | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [syllabusCourse, setSyllabusCourse] = useState<Course | null>(null);
  const [certificateModalData, setCertificateModalData] = useState<CourseCertificate | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  // Load server status & default model
  const refreshStatus = async () => {
    const status = await checkServerStatus();
    setServerStatus(status);
  };

  useEffect(() => {
    refreshStatus();
  }, []);

  // Account sync: when merged data from another device lands in local storage,
  // re-read everything and remount the current page so it shows the new data.
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    const reloadFromStorage = () => {
      const saved = getSavedLearner();
      setLearner(saved);
      setCourses(getAllCourses());
      setEnrolled(getEnrolledCourseIds());
      setProgress(getCourseProgress());
      setQuizAnswers(getQuizAnswers());
      setSyncVersion((v) => v + 1);
    };
    window.addEventListener(SYNCED_EVENT, reloadFromStorage);
    startAutoSync();
    return () => window.removeEventListener(SYNCED_EVENT, reloadFromStorage);
  }, []);

  // Each message gets its own full display time (and replays the toast
  // animation); a previous message's timer can no longer cut it short.
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [toastKey, setToastKey] = useState(0);
  const notify = (msg: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(msg);
    setToastKey((k) => k + 1);
    toastTimer.current = setTimeout(() => setToastMessage(''), 3200);
  };

  const handleOpenCertificate = (targetCourse: Course) => {
    let cert = getCourseCertificate(targetCourse.id);
    if (!cert && learner) {
      cert = {
        id: 'cert-' + targetCourse.id,
        courseId: targetCourse.id,
        courseTitle: targetCourse.title,
        learnerId: learner.id,
        learnerName: learner.name,
        grade: targetCourse.grade,
        completedAt: new Date().toISOString(),
        scorePercent: 95,
        verificationCode: `CURIO-${new Date().getFullYear()}-${targetCourse.id.substring(0, 4).toUpperCase()}-${learner.id}`,
        skills: targetCourse.skillsGained || [targetCourse.subject, `${targetCourse.grade} Mastery`, 'Conceptual Problem Solving'],
      };
      saveCourseCertificate(cert);
    }
    if (cert) {
      setCertificateModalData(cert);
    } else {
      notify('Certificate will unlock once all lessons and assessments are passed!');
    }
  };

  const [isUpgradingCourses, setIsUpgradingCourses] = useState(false);

  const handleUpgradeAllCoursesWithAI = async () => {
    if (isUpgradingCourses) return;
    setIsUpgradingCourses(true);
    let upgraded = 0;
    try {
      // One course at a time keeps each AI request small and lets finished
      // upgrades appear immediately.
      for (const [i, target] of UPGRADE_TARGETS.entries()) {
        notify(`⚡ Upgrading course ${i + 1} of ${UPGRADE_TARGETS.length}: ${target.request.topic}…`);
        const { course } = await generateCourseApi(target.request);
        saveCustomCourse({ ...course, id: target.id });
        setCourses(getAllCourses());
        upgraded += 1;
      }
      fireStars();
      notify(`✨ Upgraded ${upgraded} courses to full depth with Curio AI!`);
    } catch (err: unknown) {
      notify(
        `⚠️ Upgraded ${upgraded} of ${UPGRADE_TARGETS.length} courses, then stopped: ` +
          (err instanceof Error ? err.message : 'Network error')
      );
    } finally {
      setIsUpgradingCourses(false);
    }
  };

  const handleCreateLearner = (grade = 'Grade 5') => {
    const next = createDefaultLearner(grade);
    setLearner(next);
    fireStars();
    notify(`Welcome to Curio! Your Learner ID is ${next.id}`);
  };

  const handleToggleEnroll = (courseId: string) => {
    let next: string[];
    if (enrolled.includes(courseId)) {
      next = enrolled.filter((id) => id !== courseId);
      notify('Removed from your learning shelf.');
    } else {
      next = [courseId, ...enrolled];
      notify("You're enrolled! This adventure is added to My Learning.");
      fireConfetti();
    }
    setEnrolled(next);
    saveEnrolledCourseIds(next);
  };

  const handleUpdateProgress = (courseId: string, lessonIdx: number) => {
    const currentMax = progress[courseId] || 0;
    const nextVal = Math.max(currentMax, lessonIdx + 1);
    const nextProgress = { ...progress, [courseId]: nextVal };
    setProgress(nextProgress);
    saveCourseProgress(nextProgress);

    // Award XP
    const { learner: updatedLearner, newBadges } = addLearnerXp(40, 'Lesson progress');
    setLearner(updatedLearner);
    if (newBadges.length > 0) {
      notify(`Achievement Unlocked: ${newBadges.join(', ')}! 🏆`);
    }
  };

  const handleSaveQuizAnswer = (courseId: string, questionId: string, optionIndex: number, isCorrect: boolean) => {
    saveQuizAnswer(courseId, questionId, optionIndex);
    setQuizAnswers((prev) => ({
      ...prev,
      [courseId]: { ...(prev[courseId] || {}), [questionId]: optionIndex },
    }));

    if (isCorrect) {
      fireConfetti();
      const { learner: updatedLearner, newBadges } = addLearnerXp(20, 'Quiz answer');
      setLearner(updatedLearner);
      notify('+20 XP! Great understanding! 🌟');
      if (newBadges.length > 0) {
        notify(`Achievement Unlocked: ${newBadges.join(', ')}! 🏆`);
      }
    }
  };

  const handleCourseCreated = (newCourse: Course) => {
    saveCustomCourse(newCourse);
    setCourses(getAllCourses());

    // Auto enroll
    if (!enrolled.includes(newCourse.id)) {
      const nextEnrolled = [newCourse.id, ...enrolled];
      setEnrolled(nextEnrolled);
      saveEnrolledCourseIds(nextEnrolled);
    }

    // Award XP for creating
    const { learner: updatedLearner } = addLearnerXp(100, 'Course created');
    setLearner(updatedLearner);

    fireConfetti();
    notify(`Course "${newCourse.title}" generated successfully with Curio AI! +100 XP 🎉`);
    navigate(`/course/${newCourse.id}`);
  };

  // Course created from a Learning Path blueprint or Smart Review — save & enroll,
  // optionally navigating straight into the new course.
  const handleGeneratedCourseSaved = (newCourse: Course, navigateToCourse = false) => {
    saveCustomCourse(newCourse);
    setCourses(getAllCourses());
    setEnrolled((prev) => {
      if (prev.includes(newCourse.id)) return prev;
      const next = [newCourse.id, ...prev];
      saveEnrolledCourseIds(next);
      return next;
    });
    const { learner: updatedLearner } = addLearnerXp(100, 'Course generated');
    setLearner(updatedLearner);
    if (navigateToCourse) {
      navigate(`/course/${newCourse.id}`);
    }
  };

  const handleAwardXp = (amount: number, reason: string) => {
    const { learner: updatedLearner, newBadges } = addLearnerXp(amount, reason);
    setLearner(updatedLearner);
    if (newBadges.length > 0) {
      notify(`Achievement Unlocked: ${newBadges.join(', ')}! 🏆`);
    }
  };

  if (!learner) {
    return (
      <>
        <Welcome onStart={handleCreateLearner} onLinkDevice={() => setSyncOpen(true)} />
        <SyncModal learner={null} isOpen={syncOpen} onClose={() => setSyncOpen(false)} onNotify={notify} />
        {toastMessage && (
          <div role="status" className="toast" key={toastKey}>
            <Sparkles size={16} />
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      {/* Top Banner if .env API Key needs setup */}
      <EnvNoticeBanner status={serverStatus} onRefresh={refreshStatus} />

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <Link to="/" className="brand" onClick={() => setMobileNav(false)}>
          <span className="brand-mark">
            <Sparkles size={20} />
          </span>
          <span>
            curio<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="side-caption">YOUR SPACE</div>

        <nav className="main-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileNav(false)}
              className={`nav-link ${
                location.pathname === to || (to === '/learning' && location.pathname.startsWith('/course/'))
                  ? 'active'
                  : ''
              }`}
            >
              <Icon size={18} strokeWidth={2.1} />
              <span>{label}</span>
              {to === '/learning' && enrolled.length > 0 && <span className="nav-count">{enrolled.length}</span>}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer with Streak & Profile */}
        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-icon">
              <Flame size={18} fill="currentColor" />
            </div>
            <div>
              <b>{learner.streak} Day Streak!</b>
              <span>Keep your spark alive</span>
            </div>
            <span className="streak-emoji">🔥</span>
          </div>

          <button
            className="profile-button"
            onClick={() => setProfileModalOpen(true)}
            aria-label="Open learner profile"
          >
            <span className="avatar">{learner.avatar || '🌈'}</span>
            <span className="profile-copy">
              <b>{learner.name}</b>
              <small>
                ID: {learner.id} · {learner.grade}
              </small>
            </span>
            <ChevronDown size={16} />
          </button>
        </div>
      </aside>

      {mobileNav && <button aria-label="Close navigation" className="nav-scrim" onClick={() => setMobileNav(false)} />}

      {/* Phone navigation: the main destinations as an app-style tab bar */}
      <nav className="bottom-nav" aria-label="Main">
        {BOTTOM_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active =
            location.pathname === to || (to === '/learning' && location.pathname.startsWith('/course/'));
          return (
            <Link key={to} to={to} className={`bottom-nav-item ${active ? 'active' : ''} ${to === '/create' ? 'create' : ''}`}>
              <span className="bottom-nav-icon">
                <Icon size={to === '/create' ? 22 : 20} strokeWidth={2.2} />
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main App Content Area */}
      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Open navigation"
            onClick={() => setMobileNav(true)}
          >
            <Menu size={20} />
          </button>

          <div className="breadcrumb">
            Your learning space <span>/</span>{' '}
            <b>{NAV_ITEMS.find((item) => item.to === location.pathname)?.label || 'Course Adventure'}</b>
          </div>

          <div className="top-actions">
            {/* Model Status Pill */}
            <ModelStatusPill
              status={serverStatus}
              onOpenHelp={() => {
                if (serverStatus?.keyPresent) {
                  notify('Curio AI is connected and ready to create courses!');
                } else {
                  notify('Paste your OPENROUTER_API_KEY in the .env file to enable live AI generation!');
                }
              }}
            />

            <SyncStatusButton onClick={() => setSyncOpen(true)} />

            {/* XP Pill */}
            <div className="xp-pill" title="Total Experience Points">
              <Star size={15} fill="currentColor" />
              <b>{learner.xp}</b>
              <span>XP</span>
            </div>

            {/* Profile Avatar Button */}
            <button
              className="avatar top-avatar"
              aria-label="Learner profile"
              onClick={() => setProfileModalOpen(true)}
            >
              {learner.avatar || '🌈'}
            </button>
          </div>
        </header>

        <div className="page-content" key={syncVersion}>
          <div className="page-transition" key={location.pathname}>
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  learner={learner}
                  courses={courses}
                  enrolled={enrolled}
                  progress={progress}
                  quizAnswers={quizAnswers}
                  onNavigate={navigate}
                  onEnroll={handleToggleEnroll}
                  onOpenSyllabus={setSyllabusCourse}
                  onUpgradeAllCourses={handleUpgradeAllCoursesWithAI}
                  isUpgrading={isUpgradingCourses}
                  onAwardXp={handleAwardXp}
                  onCourseCreated={handleGeneratedCourseSaved}
                  onNotify={notify}
                />
              }
            />
            <Route
              path="/paths"
              element={
                <PathsPage
                  learner={learner}
                  courses={courses}
                  progress={progress}
                  onPathCourseCreated={(c) => handleGeneratedCourseSaved(c, false)}
                  onNotify={notify}
                  onNavigate={navigate}
                />
              }
            />
            <Route
              path="/flashcards"
              element={
                <FlashcardsPage
                  courses={courses}
                  enrolled={enrolled}
                  onAwardXp={handleAwardXp}
                  onNotify={notify}
                  onNavigate={navigate}
                />
              }
            />
            <Route
              path="/create"
              element={
                <CreateStudio
                  learner={learner}
                  serverStatus={serverStatus}
                  onCourseCreated={handleCourseCreated}
                  onNotify={notify}
                />
              }
            />
            <Route
              path="/discover"
              element={
                <DiscoverPage
                  courses={courses}
                  enrolled={enrolled}
                  query={searchQuery}
                  setQuery={setSearchQuery}
                  onEnroll={handleToggleEnroll}
                  onNavigate={navigate}
                  onOpenSyllabus={setSyllabusCourse}
                  onUpgradeAllCourses={handleUpgradeAllCoursesWithAI}
                  isUpgrading={isUpgradingCourses}
                />
              }
            />
            <Route
              path="/learning"
              element={
                <MyLearningPage
                  courses={courses}
                  enrolled={enrolled}
                  progress={progress}
                  onOpen={(id) => navigate(`/course/${id}`)}
                  onExplore={() => navigate('/discover')}
                  onOpenSyllabus={setSyllabusCourse}
                  onOpenCertificate={handleOpenCertificate}
                />
              }
            />
            <Route
              path="/course/:id"
              element={
                <CoursePlayer
                  courses={courses}
                  enrolled={enrolled}
                  progress={progress}
                  quizAnswers={quizAnswers}
                  learner={learner}
                  onEnroll={handleToggleEnroll}
                  onProgress={handleUpdateProgress}
                  onQuizAnswer={handleSaveQuizAnswer}
                  onNotify={notify}
                  onOpenSyllabus={setSyllabusCourse}
                  onOpenCertificate={handleOpenCertificate}
                />
              }
            />
            <Route
              path="*"
              element={
                <Dashboard
                  learner={learner}
                  courses={courses}
                  enrolled={enrolled}
                  progress={progress}
                  quizAnswers={quizAnswers}
                  onNavigate={navigate}
                  onEnroll={handleToggleEnroll}
                  onOpenSyllabus={setSyllabusCourse}
                  onUpgradeAllCourses={handleUpgradeAllCoursesWithAI}
                  isUpgrading={isUpgradingCourses}
                  onAwardXp={handleAwardXp}
                  onCourseCreated={handleGeneratedCourseSaved}
                  onNotify={notify}
                />
              }
            />
          </Routes>
          </div>
        </div>
      </main>

      {/* Course Syllabus Modal (Coursera Style) */}
      <CourseSyllabusModal
        course={syllabusCourse}
        isOpen={Boolean(syllabusCourse)}
        isEnrolled={Boolean(syllabusCourse && enrolled.includes(syllabusCourse.id))}
        onClose={() => setSyllabusCourse(null)}
        onEnrollAndStart={(courseId) => {
          if (!enrolled.includes(courseId)) {
            handleToggleEnroll(courseId);
          }
          navigate(`/course/${courseId}`);
        }}
      />

      {/* Course Certificate Modal (Verified Credential) */}
      <CourseCertificateModal
        certificate={certificateModalData}
        isOpen={Boolean(certificateModalData)}
        onClose={() => setCertificateModalData(null)}
        onNotify={notify}
      />

      {/* Global Profile Modal */}
      <LearnerProfileModal
        learner={learner}
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onUpdate={(updated) => setLearner(updated)}
        onNotify={notify}
      />

      {/* Account sync between the website and the Android app */}
      <SyncModal learner={learner} isOpen={syncOpen} onClose={() => setSyncOpen(false)} onNotify={notify} />

      {/* Toast notifications */}
      {toastMessage && (
        <div role="status" className="toast" key={toastKey}>
          <Sparkles size={16} />
          {toastMessage}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// WELCOME SCREEN
// -------------------------------------------------------------
function Welcome({ onStart, onLinkDevice }: { onStart: (grade?: string) => void; onLinkDevice: () => void }) {
  const [grade, setGrade] = useState('Grade 5');

  return (
    <main className="welcome-screen">
      <div className="welcome-brand">
        <span className="brand-mark">
          <Sparkles size={20} />
        </span>
        curio<span className="brand-dot">.</span>
      </div>

      <div className="welcome-art">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <span className="planet planet-one">🪐</span>
        <span className="planet planet-two">🌍</span>
        <span className="planet planet-three">⭐</span>
        <span className="planet planet-four">🚀</span>
        <div className="welcome-center">✨</div>
      </div>

      <div className="welcome-copy">
        <span className="eyebrow">YOUR ADAPTIVE LEARNING UNIVERSE</span>
        <h1>
          Big ideas.
          <br />
          <span>Curious minds.</span>
        </h1>
        <p>
          Transform any study material, notes, or curiosity into an interactive, grade-tailored learning adventure
          powered by Curio AI.
        </p>

        <label className="grade-picker">
          I’m learning in{' '}
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
            {['Kindergarten', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button className="button primary welcome-cta" onClick={() => onStart(grade)}>
          Let’s get curious <ChevronRight size={18} />
        </button>

        <button className="text-link welcome-link" onClick={onLinkDevice}>
          Already learning on another device? Link this device
        </button>

        <div className="welcome-safe">
          <span>🔒</span> No sign-up required. Your unique Learner ID keeps your learning private and portable.
        </div>
      </div>

      <div className="welcome-footer">
        Powered by Curio AI <span>✦</span>
      </div>
    </main>
  );
}

// -------------------------------------------------------------
// DASHBOARD (HOME)
// -------------------------------------------------------------
function Dashboard({
  learner,
  courses,
  enrolled,
  progress,
  quizAnswers,
  onNavigate,
  onEnroll,
  onOpenSyllabus,
  onUpgradeAllCourses,
  isUpgrading,
  onAwardXp,
  onCourseCreated,
  onNotify,
}: {
  learner: Learner;
  courses: Course[];
  enrolled: string[];
  progress: Record<string, number>;
  quizAnswers: Record<string, Record<string, number>>;
  onNavigate: (to: string) => void;
  onEnroll: (id: string) => void;
  onOpenSyllabus?: (course: Course) => void;
  onUpgradeAllCourses?: () => void;
  isUpgrading?: boolean;
  onAwardXp: (amount: number, reason: string) => void;
  onCourseCreated: (course: Course, navigateToCourse?: boolean) => void;
  onNotify: (msg: string) => void;
}) {
  const continueCourse = courses.find(
    (c) => enrolled.includes(c.id) && (progress[c.id] || 0) < c.lessons.length
  );

  const recommendedCourses = courses
    .filter((c) => !enrolled.includes(c.id))
    .slice(0, 3);

  const completedCount = courses.filter(
    (c) => enrolled.includes(c.id) && (progress[c.id] || 0) >= c.lessons.length
  ).length;

  return (
    <>
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">
            {new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' })
              .format(new Date())
              .toUpperCase()}
          </span>
          <h1>
            Hey {learner.name}, ready to explore? <span>✦</span>
          </h1>
          <p>
            Your universe is adapted for <b>{learner.grade}</b>. Where would you like your curiosity to lead today?
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="button primary" onClick={() => onNavigate('/create')}>
              <Plus size={16} /> Create New Course
            </button>
            <button className="button secondary" onClick={() => onNavigate('/paths')}>
              <MapIcon size={16} /> AI Learning Path
            </button>
            <button className="button secondary" onClick={() => onNavigate('/discover')}>
              <Compass size={16} /> Explore Library
            </button>
            {onUpgradeAllCourses && (
              <button
                className="button secondary"
                onClick={onUpgradeAllCourses}
                disabled={isUpgrading}
                style={{
                  background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.12), rgba(79, 70, 229, 0.18))',
                  border: '1px solid rgba(124, 58, 237, 0.3)',
                  color: '#6d28d9',
                  fontWeight: 600,
                }}
                title="Trigger Curio AI to upgrade all courses with Coursera & upGrad academic depth"
              >
                <Sparkles size={16} />
                {isUpgrading ? 'Upgrading Curriculum...' : '⚡ AI Upgrade All Courses'}
              </button>
            )}
          </div>
        </div>

        <div className="hero-illustration">
          <div className="hero-sun">☀️</div>
          <span className="hero-planet">🪐</span>
          <span className="hero-star star-a">✦</span>
          <span className="hero-star star-b">✧</span>
          <span className="hero-cloud">☁️</span>
        </div>
        <div className="hero-wave" />
      </section>

      {/* AI-powered daily cards */}
      <div className="dash-ai-row">
        <DailyChallengeCard courses={courses} enrolled={enrolled} onAwardXp={onAwardXp} onNotify={onNotify} />
        <SmartReviewCard
          learner={learner}
          courses={courses}
          quizAnswers={quizAnswers}
          onCourseCreated={onCourseCreated}
          onNotify={onNotify}
        />
      </div>

      {/* Progress / Pick Up Where You Left Off */}
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR JOURNEY</span>
          <h2>Pick up where you left off</h2>
        </div>
        <button className="text-link" onClick={() => onNavigate('/learning')}>
          See all ({enrolled.length}) <ChevronRight size={15} />
        </button>
      </div>

      {continueCourse ? (
        <div className="continue-card">
          <div className={`course-art ${continueCourse.color}`}>
            <span>{continueCourse.icon}</span>
            <div className="art-stars">✦ · ✧</div>
          </div>
          <div className="continue-info">
            <span className="subject-tag">
              {continueCourse.subject} · {continueCourse.grade}
            </span>
            <h3>{continueCourse.title}</h3>
            <p>
              Lesson {Math.min((progress[continueCourse.id] || 0) + 1, continueCourse.lessons.length)} of{' '}
              {continueCourse.lessons.length} · Next discovery awaits!
            </p>
            <div className="progress-track">
              <span
                style={{
                  width: `${Math.round(
                    ((progress[continueCourse.id] || 0) / continueCourse.lessons.length) * 100
                  )}%`,
                }}
              />
            </div>
          </div>
          <button
            className="button primary continue-button"
            onClick={() => onNavigate(`/course/${continueCourse.id}`)}
          >
            Continue Adventure <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div className="empty-continue">
          <span>🧭</span>
          <div>
            <b>Your bookshelf is ready for new adventures</b>
            <p>
              Enrol in community courses from Discover, or create a brand new one from your own notes with AI!
            </p>
          </div>
          <button className="button primary" onClick={() => onNavigate('/discover')}>
            Find a Course
          </button>
        </div>
      )}

      {/* Fast Stats Row */}
      <div
        className="stat-row"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          marginTop: '22px',
        }}
      >
        <div
          style={{
            background: 'white',
            border: '1px solid #eeedf3',
            borderRadius: '14px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#fef3c7',
              color: '#d97706',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Flame size={20} fill="currentColor" />
          </div>
          <div>
            <div style={{ font: '800 17px Nunito, sans-serif', color: '#2a2745' }}>{learner.streak} Days</div>
            <div style={{ fontSize: '10px', color: '#88879d' }}>Current Active Streak</div>
          </div>
        </div>

        <div
          style={{
            background: 'white',
            border: '1px solid #eeedf3',
            borderRadius: '14px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#ede9fe',
              color: '#7c3aed',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Star size={20} fill="currentColor" />
          </div>
          <div>
            <div style={{ font: '800 17px Nunito, sans-serif', color: '#2a2745' }}>{learner.xp} XP</div>
            <div style={{ fontSize: '10px', color: '#88879d' }}>Experience Points</div>
          </div>
        </div>

        <div
          style={{
            background: 'white',
            border: '1px solid #eeedf3',
            borderRadius: '14px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#dcfce7',
              color: '#16a34a',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <CheckCircle size={20} />
          </div>
          <div>
            <div style={{ font: '800 17px Nunito, sans-serif', color: '#2a2745' }}>
              {completedCount} Completed
            </div>
            <div style={{ fontSize: '10px', color: '#88879d' }}>{enrolled.length} Enrolled Courses</div>
          </div>
        </div>
      </div>

      {/* Recommended Courses */}
      <div className="section-heading recommendation-heading">
        <div>
          <span className="eyebrow">TAILORED FOR YOUR {learner.grade.toUpperCase()} JOURNEY</span>
          <h2>A little inspiration to start</h2>
        </div>
        <button className="text-link" onClick={() => onNavigate('/discover')}>
          Browse catalogue <ChevronRight size={15} />
        </button>
      </div>

      <div className="recommend-grid">
        {recommendedCourses.map((c) => (
          <div className="recommend-card" key={c.id}>
            <div className={`mini-art ${c.color}`}>
              {c.icon}
              <span>✦</span>
            </div>
            <div className="recommend-meta">
              {c.subject} <span>·</span> {c.grade}
            </div>
            <h3>{c.title}</h3>
            <p>{c.description}</p>
            <div style={{ marginTop: '14px', display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button className="button primary small-button" onClick={() => onEnroll(c.id)}>
                  Start Learning
                </button>
                {onOpenSyllabus && (
                  <button className="button secondary small-button" onClick={() => onOpenSyllabus(c)}>
                    Syllabus
                  </button>
                )}
              </div>
              <button
                className="card-arrow"
                onClick={() => onNavigate(`/course/${c.id}`)}
                aria-label="View course"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// -------------------------------------------------------------
// CREATE STUDIO (AI COURSE CREATION ENGINE)
// -------------------------------------------------------------
function CreateStudio({
  learner,
  serverStatus,
  onCourseCreated,
  onNotify,
}: {
  learner: Learner;
  serverStatus: ServerStatusResponse | null;
  onCourseCreated: (course: Course) => void;
  onNotify: (text: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'upload' | 'topic'>('upload');

  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileText, setFileText] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const [imageMime, setImageMime] = useState<string | undefined>(undefined);

  const [topic, setTopic] = useState('');
  const [rawText, setRawText] = useState('');

  const [grade, setGrade] = useState(learner.grade);
  const [subject, setSubject] = useState('Science');
  const [lessonCount, setLessonCount] = useState(3);
  const [rights, setRights] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [lessonProgress, setLessonProgress] = useState<{ done: number; total: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSelectFile = async (selected?: File) => {
    if (!selected) return;
    const isAllowed = /\.(pdf|docx|txt|md|json|png|jpe?g|webp)$/i.test(selected.name);
    if (!isAllowed) {
      onNotify('Supported formats: PDF, DOCX, TXT, MD, PNG, JPG, WEBP');
      return;
    }

    setFile(selected);
    setFileName(selected.name);
    setErrorMsg('');

    // Check if it's an image for AI vision processing
    if (selected.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        setImageBase64(res);
        setImageMime(selected.type);
        setFileText('Visual study document / figure provided.');
      };
      reader.readAsDataURL(selected);
    } else {
      // Extract text
      try {
        onNotify(`Reading ${selected.name}...`);
        const text = await extractTextFromFile(selected);
        setFileText(text);
        setImageBase64(undefined);
        onNotify(`Extracted text from ${selected.name}!`);
      } catch (err: unknown) {
        console.warn('Text extraction error:', err);
        onNotify('Document will be processed directly by the generation engine.');
      }
    }
  };

  const handleStartGeneration = async () => {
    if (!rights) {
      onNotify('Please confirm you have the right to use this learning material.');
      return;
    }

    const contentText = tab === 'upload' ? (fileText || rawText) : rawText;
    const contentTopic = topic.trim() || (fileName ? fileName.replace(/\.[^/.]+$/, '') : '');

    if (!contentText.trim() && !contentTopic.trim() && !imageBase64) {
      onNotify('Please upload a document, paste notes, or enter a topic.');
      return;
    }

    setGenerating(true);
    setGenerationStep(1);
    setLessonProgress(null);
    setErrorMsg('');

    try {
      const result = await generateCourseApi(
        {
          text: contentText,
          topic: contentTopic,
          grade,
          subject,
          lessonCount,
          imageBase64,
          imageMimeType: imageMime,
          fileName,
        },
        (p) => {
          if (p.stage === 'outline') setGenerationStep(1);
          else if (p.stage === 'lessons') {
            setGenerationStep(2);
            setLessonProgress({ done: p.done, total: p.total });
          } else setGenerationStep(3);
        }
      );

      setGenerationStep(4);
      setTimeout(() => {
        setGenerating(false);
        onCourseCreated(result.course);
      }, 900);
    } catch (err: unknown) {
      setGenerating(false);
      const msg = err instanceof Error ? err.message : 'Course generation failed';
      setErrorMsg(msg);
      onNotify(msg);
    }
  };

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">CURIO STUDIO</span>
        <h1>Turn any idea or notes into a course</h1>
        <p>
          Bring your textbook pages, lecture notes, or curiosity questions. Curio AI will craft a
          personalized, grade-adapted course with interactive slides and quizzes.
        </p>
      </div>

      <div className="create-layout">
        <div className="create-main">
          {/* Step 1: Input Material */}
          <div className="panel">
            <div className="panel-heading">
              <span className="step-number">1</span>
              <div>
                <h2>Bring your learning material</h2>
                <p>Upload a file (documents or images) or paste text directly</p>
              </div>
            </div>

            {/* Optional Course Title / Focus Topic for both modes */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '10px', fontWeight: 800, color: '#69697c', display: 'block', marginBottom: '6px' }}>
                COURSE TITLE / FOCUS TOPIC
              </label>
              <input
                type="text"
                className="topic-input"
                placeholder="e.g. Let's Explore the Solar System, Photosynthesis, Ancient Egypt..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                style={{ marginBottom: 0 }}
              />
            </div>

            {/* Input Mode Tabs */}
            <div className="create-tabs">
              <button
                className={`tab-btn ${tab === 'upload' ? 'active' : ''}`}
                onClick={() => setTab('upload')}
              >
                <Upload size={14} /> Upload File (PDF, DOCX, Image, TXT)
              </button>
              <button
                className={`tab-btn ${tab === 'topic' ? 'active' : ''}`}
                onClick={() => setTab('topic')}
              >
                <Type size={14} /> Topic & Study Notes
              </button>
            </div>

            {tab === 'upload' ? (
              <>
                <button
                  type="button"
                  className={`dropzone ${fileName ? 'has-file' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) handleSelectFile(e.dataTransfer.files[0]);
                  }}
                >
                  <input
                    ref={fileInputRef}
                    hidden
                    type="file"
                    accept=".pdf,.docx,.txt,.md,.json,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => handleSelectFile(e.target.files?.[0])}
                  />

                  {fileName ? (
                    <>
                      <span className="upload-icon success">✓</span>
                      <b>{fileName}</b>
                      {imageBase64 ? (
                        <span>Multimodal visual diagram loaded for Curio AI</span>
                      ) : (
                        <span>{fileText ? `${fileText.length} characters extracted from document` : 'Document loaded'}</span>
                      )}
                      <span style={{ color: '#745ce3', marginTop: '4px', textDecoration: 'underline' }}>
                        Click to choose a different file
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="upload-icon">
                        <Upload size={22} />
                      </span>
                      <b>Drop your document or image here, or browse</b>
                      <span>PDF, Word DOCX, TXT, or textbook diagrams (PNG, JPG)</span>
                    </>
                  )}
                </button>

                {/* Extracted Text Inspector Box */}
                {fileText && (
                  <div style={{ marginTop: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: '#475569' }}>
                        EXTRACTED PDF / DOCUMENT CONTEXT ({fileText.length} chars)
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: '#16a34a' }}>
                        ✓ Ready for Curio AI
                      </span>
                    </div>
                    <textarea
                      value={fileText}
                      onChange={(e) => setFileText(e.target.value)}
                      rows={4}
                      style={{
                        width: '100%',
                        fontSize: '11px',
                        lineHeight: 1.5,
                        color: '#334155',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        padding: '8px 10px',
                        fontFamily: 'monospace',
                        resize: 'vertical',
                      }}
                      placeholder="Extracted document text..."
                    />
                    <div style={{ fontSize: '9px', color: '#64748b', marginTop: '4px' }}>
                      This text will be fed directly to the model to ground your lesson slides, quizzes, and activities.
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div>
                <textarea
                  className="text-input-area"
                  placeholder="Paste your study notes, textbook paragraphs, or questions here..."
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                />
              </div>
            )}

            <label className="rights-check">
              <input
                type="checkbox"
                checked={rights}
                onChange={(e) => setRights(e.target.checked)}
              />
              <span>
                I confirm I created this material, have permission to use it, or am using it for private personal
                learning. I understand AI transformation respects original copyright.
              </span>
            </label>
          </div>

          {/* Step 2: Course Configuration */}
          <div className="panel config-panel">
            <div className="panel-heading">
              <span className="step-number">2</span>
              <div>
                <h2>Make it yours</h2>
                <p>Personalize the grade level, subject, and length</p>
              </div>
            </div>

            <div className="form-row">
              <label>
                Learning Level
                <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                  {['Kindergarten', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Subject
                <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                  {[
                    'Space & Science',
                    'Maths',
                    'Nature & Biology',
                    'History & Civilisation',
                    'Computer Science & AI',
                    'Language Arts',
                    'Arts & Music',
                    'Geography',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-row" style={{ marginTop: '12px' }}>
              <label>
                Target Lesson Count
                <select
                  value={lessonCount}
                  onChange={(e) => setLessonCount(Number(e.target.value))}
                >
                  <option value={2}>2 Mini Lessons (Quick Discovery)</option>
                  <option value={3}>3 Lessons (Standard Adventure)</option>
                  <option value={4}>4 Lessons (Comprehensive Unit)</option>
                  <option value={5}>5 Lessons (In-depth Masterclass)</option>
                </select>
              </label>

              <div className="configuration-note">
                <span>✨</span>
                <p>
                  Curio AI will tailor language, analogies, and quizzes specifically for <b>{grade}</b>.
                </p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                background: '#fee2e2',
                border: '1px solid #fca5a5',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#991b1b',
                fontSize: '11px',
                lineHeight: 1.5,
              }}
            >
              <b>Generation Notice:</b> {errorMsg}
            </div>
          )}

          {/* Action button */}
          <button
            disabled={
              (!fileName && !rawText.trim() && !topic.trim() && !imageBase64) || !rights || generating
            }
            className="button primary create-submit"
            onClick={handleStartGeneration}
          >
            {generating ? (
              <>
                <span className="spinner" /> Generating Course with Curio AI...
              </>
            ) : (
              <>
                Generate Course with Curio AI <ChevronRight size={17} />
              </>
            )}
          </button>
        </div>

        {/* Aside info */}
        <aside className="create-aside">
          <div className="aside-illustration">
            📚<span>✦</span>
          </div>
          <h3>AI Educational Transformation</h3>
          <p>
            <b>Curio AI</b> reads your study notes
            and diagrams, constructing structured lessons, fun facts, and interactive quizzes.
          </p>
          <div className="aside-list">
            <span>✓</span> Grade-adapted pedagogy
            <br />
            <span>✓</span> Interactive quiz challenges
            <br />
            <span>✓</span> Multimodal vision support
            <br />
            <span>✓</span> Source attribution preserved
          </div>
        </aside>
      </div>

      {/* Generation Progress Overlay Modal */}
      {generating && (
        <div className="generation-overlay">
          <div className="generation-box">
            <div className="gen-spinner" />
            <h3>Transforming Your Material</h3>
            <p>Curio AI is tailoring it for {grade}</p>

            <div className="gen-step-list">
              <div
                className={`gen-step-item ${
                  generationStep > 1 ? 'done' : generationStep === 1 ? 'active' : ''
                }`}
              >
                <div className="gen-step-icon">{generationStep > 1 ? '✓' : '1'}</div>
                <span>Planning modules & lessons from your material</span>
              </div>

              <div
                className={`gen-step-item ${
                  generationStep > 2 ? 'done' : generationStep === 2 ? 'active' : ''
                }`}
              >
                <div className="gen-step-icon">{generationStep > 2 ? '✓' : '2'}</div>
                <span>
                  Writing lessons for {grade}
                  {lessonProgress ? ` (${lessonProgress.done} of ${lessonProgress.total} done)` : ''}
                </span>
              </div>

              <div
                className={`gen-step-item ${
                  generationStep > 3 ? 'done' : generationStep === 3 ? 'active' : ''
                }`}
              >
                <div className="gen-step-icon">{generationStep > 3 ? '✓' : '3'}</div>
                <span>Assembling slides, quizzes & activities</span>
              </div>

              <div
                className={`gen-step-item ${
                  generationStep >= 4 ? 'done' : generationStep === 4 ? 'active' : ''
                }`}
              >
                <div className="gen-step-icon">{generationStep >= 4 ? '✓' : '4'}</div>
                <span>Adding your course to My Learning</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// -------------------------------------------------------------
// DISCOVER / COMMUNITY LIBRARY
// -------------------------------------------------------------
function DiscoverPage({
  courses,
  enrolled,
  query,
  setQuery,
  onEnroll,
  onNavigate,
  onOpenSyllabus,
  onUpgradeAllCourses,
  isUpgrading,
}: {
  courses: Course[];
  enrolled: string[];
  query: string;
  setQuery: (val: string) => void;
  onEnroll: (id: string) => void;
  onNavigate: (to: string) => void;
  onOpenSyllabus?: (course: Course) => void;
  onUpgradeAllCourses?: () => void;
  isUpgrading?: boolean;
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedGradeBand, setSelectedGradeBand] = useState<string>('All');

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchQuery = `${c.title} ${c.subject} ${c.grade} ${c.tags?.join(' ') || ''}`
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchSubject =
        selectedSubject === 'All' || c.subject.toLowerCase().includes(selectedSubject.toLowerCase());

      let matchGrade = true;
      if (selectedGradeBand === 'Elementary') {
        matchGrade = /Grade [1-5]|Kindergarten/i.test(c.grade);
      } else if (selectedGradeBand === 'Middle') {
        matchGrade = /Grade [6-8]/i.test(c.grade);
      } else if (selectedGradeBand === 'High') {
        matchGrade = /Grade (9|10|11|12)/i.test(c.grade);
      }

      return matchQuery && matchSubject && matchGrade;
    });
  }, [courses, query, selectedSubject, selectedGradeBand]);

  const subjects = ['All', 'Space & Science', 'Maths', 'Nature', 'History', 'Computer Science'];
  const gradeBands = ['All', 'Elementary (K-5)', 'Middle (6-8)', 'High (9-12)'];

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">THE COMMUNITY & CURATED LIBRARY</span>
        <h1>Find your next favourite adventure</h1>
        <p>Explore courses created by educators and fellow curious minds across the universe.</p>
      </div>

      {/* Coursera & upGrad Academic Engine Banner */}
      {onUpgradeAllCourses && (
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(79, 70, 229, 0.12) 100%)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            borderRadius: '16px',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '1.2rem' }}>⚡</span>
              <strong style={{ color: '#4c1d95', fontSize: '0.98rem' }}>
                Coursera & upGrad Academic Upgrade Engine
              </strong>
              <span
                style={{
                  fontSize: '0.72rem',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: 'rgba(124, 58, 237, 0.15)',
                  color: '#6d28d9',
                  fontWeight: 600,
                }}
              >
                Curio AI
              </span>
            </div>
            <p style={{ margin: 0, color: '#5b21b6', fontSize: '0.85rem', lineHeight: 1.4 }}>
              Re-synthesize all courses into accredited multi-module curricula with syllabus breakdowns, learning objectives, vocabulary flashcards with pronunciations, and graded evaluations.
            </p>
          </div>
          <button
            className="button primary"
            onClick={onUpgradeAllCourses}
            disabled={isUpgrading}
            style={{
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.25)',
            }}
          >
            <Sparkles size={16} />
            {isUpgrading ? 'Upgrading Curriculum...' : '⚡ AI Upgrade All Courses'}
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="search-bar">
        <Search size={19} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects, topics, or keywords..."
          aria-label="Search courses"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            style={{ border: 0, background: 'none', color: '#999', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div className="filter-row">
        {subjects.map((s) => (
          <button
            key={s}
            className={`filter-pill ${selectedSubject === s ? 'active' : ''}`}
            onClick={() => setSelectedSubject(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="catalogue-note">
        <span>🌱</span>
        <div>
          <b>A thriving universe of self-paced learning</b>
          <p>
            Courses generated with Curio AI can be enrolled into independently. Your progress is saved
            exclusively to your learner profile.
          </p>
        </div>
      </div>

      {/* Course Grid */}
      <div className="catalogue-grid">
        {filtered.map((course) => {
          const isEnrolled = enrolled.includes(course.id);
          return (
            <article className="catalogue-card" key={course.id}>
              <div className={`catalogue-art ${course.color}`}>
                <span>{course.icon}</span>
                <i>✦</i>
                <small>{course.lessons.length} lessons</small>
              </div>

              <div className="catalogue-info">
                <span className="subject-tag">
                  {course.subject} · {course.grade}
                </span>
                <h3>{course.title}</h3>
                <p>{course.description}</p>

                <div className="catalogue-footer">
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className={`button ${isEnrolled ? 'secondary' : 'primary'} small-button`}
                      onClick={() => onEnroll(course.id)}
                    >
                      {isEnrolled ? 'Enrolled ✓' : 'Start Learning'}
                    </button>
                    {onOpenSyllabus && (
                      <button
                        className="button secondary small-button"
                        onClick={() => onOpenSyllabus(course)}
                      >
                        Syllabus
                      </button>
                    )}
                    <button
                      className="button secondary small-button"
                      onClick={() => onNavigate(`/course/${course.id}`)}
                    >
                      Preview
                    </button>
                  </div>
                  <span>
                    <BookOpen size={14} /> {course.estimatedMinutes || course.lessons.length * 5} min
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="no-results">
          <span>🔭</span>
          <h3>Nothing found matching your search</h3>
          <p>Try searching for a different topic, or create this course right now in Create Studio!</p>
          <button className="button primary" onClick={() => onNavigate('/create')}>
            <Plus size={16} /> Create This Course
          </button>
        </div>
      )}
    </>
  );
}

// -------------------------------------------------------------
// MY LEARNING
// -------------------------------------------------------------
function MyLearningPage({
  courses,
  enrolled,
  progress,
  onOpen,
  onExplore,
  onOpenSyllabus,
  onOpenCertificate,
}: {
  courses: Course[];
  enrolled: string[];
  progress: Record<string, number>;
  onOpen: (id: string) => void;
  onExplore: () => void;
  onOpenSyllabus?: (course: Course) => void;
  onOpenCertificate?: (course: Course) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed'>('all');

  const myCourses = courses.filter((c) => enrolled.includes(c.id));

  const filtered = myCourses.filter((c) => {
    const done = progress[c.id] || 0;
    const isCompleted = done >= c.lessons.length;
    if (filter === 'in-progress') return !isCompleted;
    if (filter === 'completed') return isCompleted;
    return true;
  });

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">YOUR OWN PACE, YOUR OWN PATH</span>
        <h1>My Learning Shelf</h1>
        <p>Every adventure is yours to continue, revisit, and master.</p>
      </div>

      {myCourses.length > 0 && (
        <div className="filter-row" style={{ marginBottom: '20px' }}>
          <button
            className={`filter-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Courses ({myCourses.length})
          </button>
          <button
            className={`filter-pill ${filter === 'in-progress' ? 'active' : ''}`}
            onClick={() => setFilter('in-progress')}
          >
            In Progress
          </button>
          <button
            className={`filter-pill ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="learning-grid">
          {filtered.map((course) => {
            const done = progress[course.id] || 0;
            const isFinished = done >= course.lessons.length;

            return (
              <button
                className="learning-card"
                key={course.id}
                onClick={() => onOpen(course.id)}
              >
                <div className={`learning-art ${course.color}`}>{course.icon}</div>
                <span className="subject-tag">
                  {course.subject} · {course.grade}
                </span>
                <h3>{course.title}</h3>
                <p>
                  {isFinished
                    ? 'Adventure complete! Revisit anytime'
                    : done
                    ? `Lesson ${Math.min(done + 1, course.lessons.length)} is waiting for you`
                    : 'Ready to start lesson 1'}
                </p>

                <div className="progress-track">
                  <span
                    style={{
                      width: `${Math.round(
                        (Math.min(done, course.lessons.length) / course.lessons.length) * 100
                      )}%`,
                    }}
                  />
                </div>

                <div className="learning-card-foot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
                  <span>
                    {done} of {course.lessons.length} lessons
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                    {onOpenSyllabus && (
                      <button
                        type="button"
                        className="button secondary small-button"
                        style={{ padding: '4px 8px', fontSize: '10px' }}
                        onClick={() => onOpenSyllabus(course)}
                      >
                        Syllabus
                      </button>
                    )}
                    {isFinished && onOpenCertificate && (
                      <button
                        type="button"
                        className="button primary small-button"
                        style={{ padding: '4px 8px', fontSize: '10px', background: '#f59e0b', borderColor: '#d97706', color: '#ffffff' }}
                        onClick={() => onOpenCertificate(course)}
                      >
                        Certificate 🏆
                      </button>
                    )}
                  </div>
                  <span className="card-arrow">
                    <ChevronRight size={16} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span>📚</span>
          <h2>Your bookshelf is waiting for adventures</h2>
          <p>Enrol in courses from Discover or generate a new course from your study notes!</p>
          <button className="button primary" onClick={onExplore}>
            Explore Community Library <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}

// -------------------------------------------------------------
// COURSE PLAYER (COURSERA / UPGRAD STYLE INTERACTIVE HUB)
// -------------------------------------------------------------
function CoursePlayer({
  courses,
  enrolled,
  progress,
  quizAnswers,
  learner,
  onEnroll,
  onProgress,
  onQuizAnswer,
  onNotify,
  onOpenSyllabus,
  onOpenCertificate,
}: {
  courses: Course[];
  enrolled: string[];
  progress: Record<string, number>;
  quizAnswers: Record<string, Record<string, number>>;
  learner: Learner;
  onEnroll: (id: string) => void;
  onProgress: (courseId: string, index: number) => void;
  onQuizAnswer: (courseId: string, questionId: string, optionIdx: number, isCorrect: boolean) => void;
  onNotify: (text: string) => void;
  onOpenSyllabus: (course: Course) => void;
  onOpenCertificate: (course: Course) => void;
}) {
  const { id = '' } = useParams<{ id: string }>();
  const course = courses.find((item) => item.id === id);

  const [lessonIndex, setLessonIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [playerTab, setPlayerTab] = useState<'lecture' | 'assessment' | 'video' | 'lab' | 'notes'>('lecture');
  const [tutorOpen, setTutorOpen] = useState(false);
  const [activityNote, setActivityNote] = useState('');
  const [notes, setNotes] = useState<LearnerNote[]>(() => (course ? getLearnerNotes(course.id) : []));

  // Sync lesson index on load with saved progress
  useEffect(() => {
    if (course) {
      const savedProg = progress[course.id] || 0;
      const initialIdx = Math.min(savedProg, course.lessons.length - 1);
      setLessonIndex(initialIdx);
      setSlideIndex(0);
      setNotes(getLearnerNotes(course.id));
    }
  }, [id, course]);

  if (!course) {
    return (
      <div className="empty-state">
        <span>🧭</span>
        <h2>That adventure isn’t here</h2>
        <p>The course you are looking for may have moved or does not exist.</p>
        <Link className="button primary" to="/discover">
          Back to Discover
        </Link>
      </div>
    );
  }

  const isEnrolled = enrolled.includes(course.id);
  const lesson: Lesson = course.lessons[lessonIndex] || course.lessons[0];
  const slides = lesson.slides || [{ title: lesson.title, content: lesson.summary }];
  const currentSlide = slides[slideIndex] || slides[0];

  const handleSelectLesson = (idx: number) => {
    setLessonIndex(idx);
    setSlideIndex(0);
    setPlayerTab('lecture');
  };

  const handleNextLesson = () => {
    if (!isEnrolled) {
      onEnroll(course.id);
    }

    onProgress(course.id, lessonIndex);

    if (lessonIndex < course.lessons.length - 1) {
      setLessonIndex(lessonIndex + 1);
      setSlideIndex(0);
      setPlayerTab('lecture');
      onNotify('Progress saved! Advancing to next lesson ✨');
    } else {
      fireConfetti();
      fireStars();
      onNotify('🎉 Masterclass completed! Your Course Certificate is now ready!');
      onOpenCertificate(course);
    }
  };

  const handleSaveNote = (content: string) => {
    const saved = saveLearnerNote({
      courseId: course.id,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      content,
    });
    setNotes((prev) => [saved, ...prev.filter((n) => n.id !== saved.id)]);
  };

  const handleDeleteNote = (noteId: string) => {
    deleteLearnerNote(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    onNotify('Note removed.');
  };

  const courseAnswers = quizAnswers[course.id] || {};
  const isCourseFinished = (progress[course.id] || 0) >= course.lessons.length;

  return (
    <>
      {/* Top Header Bar */}
      <div className="player-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Link to="/learning" className="back-link">
            <ChevronLeft size={17} /> My Learning
          </Link>
          <span className="player-subject">
            {lesson.moduleTitle ? `${lesson.moduleTitle} · ` : ''}{course.subject} · {course.grade} · {course.difficulty || 'Explorer'}
          </span>
        </div>

        {/* Action Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            className="button secondary small-button"
            onClick={() => onOpenSyllabus(course)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <BookOpen size={14} /> Course Syllabus
          </button>

          <button
            type="button"
            className={`button ${isCourseFinished ? 'primary' : 'secondary'} small-button`}
            onClick={() => onOpenCertificate(course)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: isCourseFinished ? '#f59e0b' : undefined,
              borderColor: isCourseFinished ? '#d97706' : undefined,
              color: isCourseFinished ? '#ffffff' : undefined,
            }}
          >
            <Award size={14} /> {isCourseFinished ? 'View Certificate 🏆' : 'Certificate'}
          </button>

          <button
            type="button"
            className="button secondary small-button"
            onClick={() => setTutorOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#7c3aed' }}
          >
            <Sparkles size={14} /> Ask Curio
          </button>
        </div>
      </div>

      <div className="player-layout">
        {/* Main Lesson Stage */}
        <div className="lesson-main">
          {/* Header Banner */}
          <div className={`lesson-stage ${course.color}`} style={{ paddingBottom: '16px' }}>
            <div className="lesson-progress-label">
              {lesson.moduleTitle ? `${lesson.moduleTitle.toUpperCase()} · ` : ''}LESSON {lessonIndex + 1} <span>OF {course.lessons.length}</span>
            </div>
            <div className="lesson-progress-line">
              <i
                style={{
                  width: `${((lessonIndex + 1) / course.lessons.length) * 100}%`,
                }}
              />
            </div>

            {/* Floating Visual Scene */}
            <div className="lesson-scene">
              <div className="scene-spark">✦</div>
              <span>{lesson.icon || course.icon}</span>
              <div className="scene-moon">☾</div>
              <div className="scene-dots">· ✧ ·</div>
            </div>

            <span className="lesson-category">{lesson.category || course.subject.toUpperCase()}</span>
            <h1>{lesson.title}</h1>
            <p>{lesson.summary}</p>

            {/* Coursera-Style Navigation Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                marginTop: '18px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255,255,255,0.25)',
                overflowX: 'auto',
              }}
            >
              <button
                type="button"
                onClick={() => setPlayerTab('lecture')}
                style={{
                  background: playerTab === 'lecture' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                  color: playerTab === 'lecture' ? '#1e1b4b' : '#ffffff',
                  border: 0,
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  boxShadow: playerTab === 'lecture' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                <BookOpen size={14} /> Lecture & Slides
              </button>

              {lesson.quiz && lesson.quiz.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPlayerTab('assessment')}
                  style={{
                    background: playerTab === 'assessment' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                    color: playerTab === 'assessment' ? '#1e1b4b' : '#ffffff',
                    border: 0,
                    borderRadius: '10px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    boxShadow: playerTab === 'assessment' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  <Award size={14} /> Graded Assessment ({lesson.quiz.length})
                </button>
              )}

              {lesson.video && (
                <button
                  type="button"
                  onClick={() => setPlayerTab('video')}
                  style={{
                    background: playerTab === 'video' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                    color: playerTab === 'video' ? '#1e1b4b' : '#ffffff',
                    border: 0,
                    borderRadius: '10px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    boxShadow: playerTab === 'video' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  🎥 Video Lecture
                </button>
              )}

              {(lesson.activity?.matchingPairs?.length || lesson.activity?.wordPuzzles?.length) && (
                <button
                  type="button"
                  onClick={() => setPlayerTab('lab')}
                  style={{
                    background: playerTab === 'lab' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                    color: playerTab === 'lab' ? '#1e1b4b' : '#ffffff',
                    border: 0,
                    borderRadius: '10px',
                    padding: '8px 16px',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    boxShadow: playerTab === 'lab' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  🧩 Practice Lab
                </button>
              )}

              <button
                type="button"
                onClick={() => setPlayerTab('notes')}
                style={{
                  background: playerTab === 'notes' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                  color: playerTab === 'notes' ? '#1e1b4b' : '#ffffff',
                  border: 0,
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  boxShadow: playerTab === 'notes' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                <FileText size={14} /> My Notes ({notes.length})
              </button>
            </div>
          </div>

          {/* TAB 1: LECTURE NOTES & SLIDES */}
          {playerTab === 'lecture' && (
            <div style={{ marginTop: '20px' }}>
              {/* Learning Objectives Callout */}
              {lesson.learningObjectives && lesson.learningObjectives.length > 0 && (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px 20px',
                    marginBottom: '18px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#475569', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '8px' }}>
                    🎯 Lesson Learning Objectives
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                    {lesson.learningObjectives.map((obj, oIdx) => (
                      <li key={oIdx}>{obj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Slide Navigation Tabs */}
              {slides.length > 1 && (
                <div className="slide-tabs">
                  {slides.map((s, sIdx) => (
                    <button
                      key={sIdx}
                      className={`slide-tab ${slideIndex === sIdx ? 'active' : ''}`}
                      onClick={() => setSlideIndex(sIdx)}
                    >
                      Part {sIdx + 1}: {s.title.slice(0, 24)}
                    </button>
                  ))}
                </div>
              )}

              {/* Slide Card Content */}
              <div className="slide-card slide-enter" key={`${lessonIndex}-${slideIndex}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#7c3aed', letterSpacing: '0.6px' }}>
                    PART {slideIndex + 1} OF {slides.length} · {lesson.readingMinutes ? `~${lesson.readingMinutes} MIN READ` : 'STUDY NOTE'}
                  </span>
                  <span style={{ fontSize: '11px', color: '#888' }}>
                    {Math.round(((slideIndex + 1) / slides.length) * 100)}% through lesson slides
                  </span>
                </div>

                <h2>{currentSlide.title}</h2>
                <RichContent
                  text={currentSlide.content}
                  style={{ fontSize: '13px', lineHeight: 1.7, color: '#1e293b' }}
                />

                {/* Key Takeaways */}
                {currentSlide.keyPoints && currentSlide.keyPoints.length > 0 && (
                  <div className="key-points-box">
                    <b>KEY TAKEAWAYS FOR {course.grade.toUpperCase()}</b>
                    <ul>
                      {currentSlide.keyPoints.map((pt, pIdx) => (
                        <li key={pIdx}>{renderRich(pt)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Real-World Example & Analogy */}
                {currentSlide.example && (
                  <div className="example-box">
                    <b>REAL WORLD EXAMPLE & ANALOGY</b>
                    {renderRich(currentSlide.example)}
                  </div>
                )}

                {/* Formula or Scientific Law */}
                {currentSlide.formulaOrLaw && (
                  <div
                    style={{
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      borderRadius: '12px',
                      padding: '14px 18px',
                      marginTop: '16px',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      color: '#065f46',
                    }}
                  >
                    <b style={{ fontFamily: 'sans-serif', display: 'block', marginBottom: '4px', color: '#047857' }}>
                      📐 FORMULA & GOVERNING PRINCIPLE:
                    </b>
                    {currentSlide.formulaOrLaw}
                  </div>
                )}

                {/* Case Study */}
                {currentSlide.caseStudy && (
                  <div
                    style={{
                      background: '#fef3c7',
                      border: '1px solid #fde68a',
                      borderRadius: '12px',
                      padding: '14px 18px',
                      marginTop: '16px',
                      fontSize: '12px',
                      lineHeight: 1.6,
                      color: '#92400e',
                    }}
                  >
                    <b style={{ display: 'block', marginBottom: '4px', color: '#78350f' }}>
                      🔍 REAL WORLD CASE STUDY:
                    </b>
                    <RichContent text={currentSlide.caseStudy} />
                  </div>
                )}

                {/* Internal slide navigation */}
                {slides.length > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f0f7' }}>
                    <button
                      type="button"
                      className="button secondary small-button"
                      disabled={slideIndex === 0}
                      onClick={() => setSlideIndex((idx) => Math.max(0, idx - 1))}
                    >
                      ← Previous Slide
                    </button>
                    <button
                      type="button"
                      className="button primary small-button"
                      disabled={slideIndex === slides.length - 1}
                      onClick={() => setSlideIndex((idx) => Math.min(slides.length - 1, idx + 1))}
                    >
                      Next Slide →
                    </button>
                  </div>
                )}
              </div>

              {/* Vocabulary Flashcard Terms */}
              {lesson.vocabulary && lesson.vocabulary.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <h3 style={{ font: '800 15px Nunito, sans-serif', color: '#1e293b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📖</span> Core Terminology & Vocabulary
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                    {lesson.vocabulary.map((vocab, vIdx) => (
                      <div
                        key={vIdx}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '14px 16px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ font: '800 13px Nunito, sans-serif', color: '#4338ca' }}>{vocab.term}</span>
                          {vocab.pronunciation && (
                            <span style={{ fontSize: '10px', color: '#64748b', fontStyle: 'italic' }}>
                              ({vocab.pronunciation})
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '11px', color: '#334155', lineHeight: 1.5, margin: 0 }}>
                          {vocab.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Did You Know Fun Fact */}
              {lesson.fact && (
                <div className="lesson-fact" style={{ marginTop: '20px' }}>
                  <span>💡</span>
                  <p>
                    <b>Did you know?</b> {lesson.fact}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: GRADED ASSESSMENT */}
          {playerTab === 'assessment' && lesson.quiz && (
            <GradedAssessmentView
              lessonTitle={lesson.title}
              moduleTitle={lesson.moduleTitle}
              questions={lesson.quiz}
              savedAnswers={courseAnswers}
              onSaveAnswer={(qId, optIdx, isCorrect) => {
                onQuizAnswer(course.id, qId, optIdx, isCorrect);
              }}
              onAssessmentPassed={(percent) => {
                onProgress(course.id, lessonIndex);
                onNotify(`🎉 Outstanding! Module assessment passed with ${percent}% mastery!`);
              }}
            />
          )}

          {/* TAB 3: VIDEO LECTURE */}
          {playerTab === 'video' && lesson.video && (
            <div style={{ marginTop: '20px' }}>
              <LessonVideoPlayer video={lesson.video} />
            </div>
          )}

          {/* TAB 4: PRACTICE LAB */}
          {playerTab === 'lab' && (
            <div style={{ marginTop: '20px' }}>
              {/* Interactive Matching Pairs Activity */}
              {lesson.activity?.matchingPairs && lesson.activity.matchingPairs.length > 0 && (
                <MatchingActivity
                  pairs={lesson.activity.matchingPairs}
                  onComplete={() => {
                    onProgress(course.id, lessonIndex);
                    onNotify('+30 XP! All concept pairs matched! 🌟');
                  }}
                />
              )}

              {/* Interactive Word Puzzle / Scramble Activity */}
              {lesson.activity?.wordPuzzles && lesson.activity.wordPuzzles.length > 0 && (
                <WordPuzzleActivity
                  puzzles={lesson.activity.wordPuzzles}
                  onComplete={() => {
                    onProgress(course.id, lessonIndex);
                    onNotify('+25 XP! Vocabulary word puzzle solved! 🧩');
                  }}
                />
              )}

              {/* Curiosity Challenge / Reflection */}
              {lesson.activity?.prompt && (
                <div className="activity-box" style={{ marginTop: '20px' }}>
                  <h4>
                    <Sparkles size={16} /> {lesson.activity.title || 'Curiosity Challenge'}
                  </h4>
                  <p>{lesson.activity.instruction}</p>
                  <div className="activity-prompt">
                    <b>Your Prompt:</b> {lesson.activity.prompt}
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <input
                      type="text"
                      placeholder="Type your reflection or answer here..."
                      value={activityNote}
                      onChange={(e) => setActivityNote(e.target.value)}
                      style={{
                        width: '100%',
                        height: '36px',
                        borderRadius: '8px',
                        border: '1px solid #c4b5fd',
                        padding: '0 12px',
                        fontSize: '11px',
                        background: 'white',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: STUDY NOTES */}
          {playerTab === 'notes' && (
            <LearnerNotebook
              courseId={course.id}
              courseTitle={course.title}
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onNotify={onNotify}
              currentSlideKeyPoints={currentSlide.keyPoints}
            />
          )}

          {/* Lesson Controls Footer */}
          <div className="lesson-controls" style={{ marginTop: '28px' }}>
            <button
              className="button secondary"
              disabled={lessonIndex === 0}
              onClick={() => handleSelectLesson(lessonIndex - 1)}
            >
              <ChevronLeft size={16} /> Previous Lesson
            </button>

            <span>
              Lesson {lessonIndex + 1} of {course.lessons.length}
            </span>

            <button className="button primary" onClick={handleNextLesson}>
              {lessonIndex === course.lessons.length - 1 ? 'Finish Course & Earn Certificate 🏆' : 'Next Lesson'}{' '}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Lesson Sidebar with Modules & Progress */}
        <aside className="lesson-sidebar">
          <div className={`lesson-sidebar-art ${course.color}`}>{course.icon}</div>
          <span className="subject-tag">
            {course.subject} · {course.grade}
          </span>
          <h2>{course.title}</h2>
          <p>{course.description}</p>

          {/* Syllabus Quick Link */}
          <button
            type="button"
            onClick={() => onOpenSyllabus(course)}
            style={{
              width: '100%',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#475569',
              cursor: 'pointer',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <BookOpen size={14} /> View Course Syllabus
          </button>

          <div className="lesson-list-heading">
            SYLLABUS & LESSONS <span>{course.lessons.length} total</span>
          </div>

          {/* Grouped by Module if modules exist */}
          {course.modules && course.modules.length > 0 ? (
            course.modules.map((mod) => (
              <div key={mod.id} style={{ marginTop: '12px' }}>
                <div style={{ fontSize: '9px', fontWeight: 800, color: '#7c3aed', letterSpacing: '0.6px', marginBottom: '4px', textTransform: 'uppercase' }}>
                  {mod.title}
                </div>
                {course.lessons
                  .filter((l) => l.moduleId === mod.id || mod.lessonIds?.includes(l.id))
                  .map((item) => {
                    const originalIdx = course.lessons.findIndex((x) => x.id === item.id);
                    const isCompleted = (progress[course.id] || 0) > originalIdx;
                    const isCurrent = originalIdx === lessonIndex;

                    return (
                      <button
                        key={item.id}
                        className={`lesson-list-item ${isCurrent ? 'current' : ''}`}
                        onClick={() => handleSelectLesson(originalIdx)}
                      >
                        <span className="lesson-list-num">
                          {isCompleted ? '✓' : String(originalIdx + 1).padStart(2, '0')}
                        </span>
                        <span>{item.title}</span>
                        {isCurrent && <span className="current-dot" />}
                      </button>
                    );
                  })}
              </div>
            ))
          ) : (
            course.lessons.map((item, index) => {
              const isCompleted = (progress[course.id] || 0) > index;
              const isCurrent = index === lessonIndex;

              return (
                <button
                  key={item.id}
                  className={`lesson-list-item ${isCurrent ? 'current' : ''}`}
                  onClick={() => handleSelectLesson(index)}
                >
                  <span className="lesson-list-num">
                    {isCompleted ? '✓' : String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{item.title}</span>
                  {isCurrent && <span className="current-dot" />}
                </button>
              );
            })
          )}

          {!isEnrolled && (
            <button
              className="button primary enroll-player"
              onClick={() => onEnroll(course.id)}
            >
              Add to My Learning
            </button>
          )}
        </aside>
      </div>

      {/* Embedded Ask Curio AI Tutor Sidecar */}
      <TutorDrawer
        courseTitle={course.title}
        lessonTitle={lesson.title}
        lessonContent={slides.map((s) => `${s.title}: ${s.content}`).join('\n')}
        grade={course.grade}
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        onOpen={() => setTutorOpen(true)}
      />
    </>
  );
}
