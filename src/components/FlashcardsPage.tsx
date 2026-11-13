import { useMemo, useState } from 'react';
import { ChevronLeft, Layers, RotateCcw, Sparkles } from 'lucide-react';
import type { CardSrsState, Course, Flashcard, FlashcardDeck, SrsGrade } from '../types';
import { buildAllDecks, defaultSrsState, getDueCards, gradeSrsCard } from '../services/learning';
import { getSrsStates, saveSrsState } from '../services/storage';
import { fireConfetti } from '../utils/confetti';

export function FlashcardsPage({
  courses,
  enrolled,
  onAwardXp,
  onNotify,
  onNavigate,
}: {
  courses: Course[];
  enrolled: string[];
  onAwardXp: (amount: number, reason: string) => void;
  onNotify: (msg: string) => void;
  onNavigate: (to: string) => void;
}) {
  const decks = useMemo(() => buildAllDecks(courses, enrolled), [courses, enrolled]);
  const [srs, setSrs] = useState<Record<string, CardSrsState>>(() => getSrsStates());

  const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(null);
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  const totalDue = decks.reduce((acc, d) => acc + getDueCards(d, srs).length, 0);

  const startSession = (deck: FlashcardDeck) => {
    const due = getDueCards(deck, srs);
    const cards = due.length > 0 ? due : deck.cards;
    setActiveDeck(deck);
    setQueue(cards.slice(0, 20));
    setFlipped(false);
    setSessionReviewed(0);
    setSessionCorrect(0);
    if (due.length === 0) {
      onNotify('No cards due — starting a free practice round!');
    }
  };

  const endSession = (finished: boolean) => {
    if (finished && sessionReviewed > 0) {
      const xp = 10 + sessionCorrect * 5;
      onAwardXp(xp, 'Flashcard review');
      fireConfetti();
      onNotify(`🧠 Review complete! ${sessionCorrect}/${sessionReviewed} remembered · +${xp} XP`);
    }
    setActiveDeck(null);
    setQueue([]);
  };

  const handleGrade = (grade: SrsGrade) => {
    const card = queue[0];
    if (!card) return;
    const prev = srs[card.id] || defaultSrsState(card.id);
    const next = gradeSrsCard(prev, grade);
    setSrs(saveSrsState(next));
    setSessionReviewed((n) => n + 1);
    if (grade !== 'again') setSessionCorrect((n) => n + 1);

    const rest = queue.slice(1);
    // "Again" cards return to the back of this session's queue
    const nextQueue = grade === 'again' ? [...rest, card] : rest;
    setFlipped(false);
    if (nextQueue.length === 0) {
      setQueue([]);
      // finish with the updated tallies
      const reviewed = sessionReviewed + 1;
      const correct = sessionCorrect + (grade !== 'again' ? 1 : 0);
      const xp = 10 + correct * 5;
      onAwardXp(xp, 'Flashcard review');
      fireConfetti();
      onNotify(`🧠 Review complete! ${correct}/${reviewed} remembered · +${xp} XP`);
      setActiveDeck(null);
    } else {
      setQueue(nextQueue);
    }
  };

  // ---------- Review session view ----------
  if (activeDeck && queue.length > 0) {
    const card = queue[0];
    return (
      <>
        <div className="player-top">
          <button className="back-link" onClick={() => endSession(false)}>
            <ChevronLeft size={15} /> End session
          </button>
          <span className="player-subject">
            {activeDeck.icon} {activeDeck.title} · {queue.length} card{queue.length === 1 ? '' : 's'} left
          </span>
        </div>

        <div className="flash-session">
          <button
            className={`flashcard ${flipped ? 'flipped' : ''} ${activeDeck.color}`}
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? 'Card answer' : 'Card question — tap to reveal'}
          >
            <div className="flashcard-inner">
              <div className="flashcard-face front">
                <span className="flash-label">QUESTION</span>
                <p>{card.front}</p>
                <small>Tap to reveal answer</small>
              </div>
              <div className="flashcard-face back">
                <span className="flash-label">ANSWER</span>
                <p>{card.back}</p>
                {card.hint && <em>{card.hint}</em>}
              </div>
            </div>
          </button>

          {flipped ? (
            <div className="flash-grade-row">
              <button className="button flash-again" onClick={() => handleGrade('again')}>
                <RotateCcw size={14} /> Again
              </button>
              <button className="button flash-good" onClick={() => handleGrade('good')}>
                Got it
              </button>
              <button className="button flash-easy" onClick={() => handleGrade('easy')}>
                Easy!
              </button>
            </div>
          ) : (
            <p className="flash-hint-text">Think of the answer, then tap the card to check yourself.</p>
          )}

          <div className="flash-session-stats">
            Reviewed {sessionReviewed} · Remembered {sessionCorrect}
          </div>
        </div>
      </>
    );
  }

  // ---------- Deck list view ----------
  return (
    <>
      <div className="page-title">
        <span className="eyebrow">MEMORY ENGINE</span>
        <h1>Flashcards</h1>
        <p>
          Auto-generated from every course you enrol in. Smart spaced repetition brings each card back right
          before you would forget it.
        </p>
      </div>

      {decks.length === 0 ? (
        <div className="empty-state">
          <span>🃏</span>
          <h2>No decks yet</h2>
          <p>Enrol in a course (or generate one with AI) and its flashcard deck appears here automatically.</p>
          <button className="button primary" onClick={() => onNavigate('/discover')}>
            Find a Course
          </button>
        </div>
      ) : (
        <>
          <div className="catalogue-note">
            <span>🧠</span>
            <div>
              <b>{totalDue} card{totalDue === 1 ? '' : 's'} due today across {decks.length} deck{decks.length === 1 ? '' : 's'}</b>
              <p>
                Cards you find hard return sooner; cards you know well wait longer. A few minutes a day builds
                long-term memory.
              </p>
            </div>
          </div>

          <div className="learning-grid">
            {decks.map((deck) => {
              const due = getDueCards(deck, srs).length;
              const newCards = deck.cards.filter((c) => !srs[c.id]).length;
              return (
                <div className="learning-card" key={deck.courseId}>
                  <div className={`learning-art ${deck.color}`}>{deck.icon}</div>
                  <span className="subject-tag">{deck.subject}</span>
                  <h3>{deck.title}</h3>
                  <p>
                    {deck.cards.length} cards · {newCards} new
                  </p>
                  <div className="learning-card-foot">
                    <span className={due > 0 ? 'flash-due-badge' : 'flash-due-badge zero'}>
                      {due > 0 ? `${due} due today` : 'All caught up ✓'}
                    </span>
                    <button className="button primary small-button" onClick={() => startSession(deck)}>
                      <Layers size={12} /> {due > 0 ? 'Review' : 'Practice'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="prototype-note" style={{ textAlign: 'center', marginTop: 18 }}>
            <Sparkles size={10} /> Decks stay in sync with your courses — new AI-generated courses add cards instantly.
          </p>
        </>
      )}
    </>
  );
}
