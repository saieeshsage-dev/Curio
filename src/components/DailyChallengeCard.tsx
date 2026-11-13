import { useMemo, useState } from 'react';
import { Trophy, Zap } from 'lucide-react';
import type { Course, DailyChallengeQuestion } from '../types';
import { buildDailyChallenge, todayStamp } from '../services/learning';
import { getDailyChallengeState, saveDailyChallengeState } from '../services/storage';
import { fireConfetti } from '../utils/confetti';

export function DailyChallengeCard({
  courses,
  enrolled,
  onAwardXp,
  onNotify,
}: {
  courses: Course[];
  enrolled: string[];
  onAwardXp: (amount: number, reason: string) => void;
  onNotify: (msg: string) => void;
}) {
  const today = todayStamp();
  const questions = useMemo(() => buildDailyChallenge(courses, enrolled, 3), [courses, enrolled]);

  const [state, setState] = useState(() => getDailyChallengeState());
  const [open, setOpen] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const completedToday = state?.date === today && state.completed;

  if (questions.length === 0) return null;

  const startChallenge = () => {
    setOpen(true);
    setQIndex(0);
    setSelected(null);
    setScore(0);
  };

  const current: DailyChallengeQuestion | undefined = questions[qIndex];

  const handlePick = (idx: number) => {
    if (selected !== null || !current) return;
    setSelected(idx);
    const correct = idx === current.correctIndex;
    const nextScore = correct ? score + 1 : score;
    if (correct) setScore(nextScore);

    setTimeout(() => {
      if (qIndex + 1 < questions.length) {
        setQIndex(qIndex + 1);
        setSelected(null);
      } else {
        // finish
        const finalState = { date: today, completed: true, score: nextScore, total: questions.length };
        saveDailyChallengeState(finalState);
        setState(finalState);
        setOpen(false);
        const xp = 25 + nextScore * 15;
        onAwardXp(xp, 'Daily challenge');
        if (nextScore === questions.length) fireConfetti();
        onNotify(`⚡ Daily Challenge done! ${nextScore}/${questions.length} correct · +${xp} XP`);
      }
    }, 1200);
  };

  return (
    <>
      <div className={`daily-challenge-card ${completedToday ? 'done' : ''}`}>
        <div className="dc-icon">{completedToday ? <Trophy size={20} /> : <Zap size={20} />}</div>
        <div className="dc-copy">
          <b>{completedToday ? `Daily Challenge complete! ${state?.score}/${state?.total} ⭐` : 'Daily Challenge'}</b>
          <span>
            {completedToday
              ? 'Come back tomorrow for 3 fresh questions from your courses.'
              : '3 quick questions picked from your courses. Bonus XP every day!'}
          </span>
        </div>
        {!completedToday && (
          <button className="button primary small-button" onClick={startChallenge}>
            <Zap size={13} /> Play
          </button>
        )}
      </div>

      {open && current && (
        <div className="generation-overlay" role="dialog" aria-label="Daily challenge">
          <div className="generation-box dc-box">
            <span className="eyebrow">
              DAILY CHALLENGE · QUESTION {qIndex + 1} OF {questions.length}
            </span>
            <p className="dc-course-tag">from “{current.courseTitle}”</p>
            <h3>{current.question}</h3>
            <div className="quiz-options" style={{ textAlign: 'left' }}>
              {current.options.map((opt, idx) => {
                let cls = 'quiz-option-btn';
                if (selected !== null) {
                  if (idx === current.correctIndex) cls += ' correct';
                  else if (idx === selected) cls += ' wrong';
                }
                return (
                  <button key={idx} className={cls} onClick={() => handlePick(idx)} disabled={selected !== null}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {selected !== null && (
              <div className={`quiz-feedback ${selected === current.correctIndex ? 'correct' : 'wrong'}`} style={{ textAlign: 'left' }}>
                {current.explanation}
              </div>
            )}
            <button className="text-link" style={{ margin: '14px auto 0' }} onClick={() => setOpen(false)}>
              Pause — finish later
            </button>
          </div>
        </div>
      )}
    </>
  );
}
