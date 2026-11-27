import React, { useState, useEffect } from 'react';
import { HelpCircle, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import type { WordPuzzle } from '../types';
import { fireConfetti } from '../utils/confetti';

interface WordPuzzleActivityProps {
  puzzles: WordPuzzle[];
  onComplete: () => void;
}

export const WordPuzzleActivity: React.FC<WordPuzzleActivityProps> = ({ puzzles, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPuzzle = puzzles[currentIndex] || puzzles[0];

  const targetUpper = (currentPuzzle?.targetWord || '').toUpperCase();
  const [availableLetters, setAvailableLetters] = useState<{ id: number; letter: string }[]>([]);
  const [selectedLetters, setSelectedLetters] = useState<{ id: number; letter: string }[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [solvedCount, setSolvedCount] = useState(0);

  // Setup scrambled letters when puzzle changes
  useEffect(() => {
    if (!targetUpper) return;
    const letters = targetUpper.split('').map((letter, idx) => ({ id: idx, letter }));
    // Shuffle
    const scrambled = [...letters].sort(() => Math.random() - 0.5);
    setAvailableLetters(scrambled);
    setSelectedLetters([]);
    setStatus('idle');
  }, [currentIndex, targetUpper]);

  if (!currentPuzzle) return null;

  const handlePickLetter = (item: { id: number; letter: string }) => {
    setAvailableLetters((prev) => prev.filter((l) => l.id !== item.id));
    setSelectedLetters((prev) => [...prev, item]);
    setStatus('idle');
  };

  const handleReturnLetter = (item: { id: number; letter: string }) => {
    setSelectedLetters((prev) => prev.filter((l) => l.id !== item.id));
    setAvailableLetters((prev) => [...prev, item]);
    setStatus('idle');
  };

  const handleReset = () => {
    const letters = targetUpper.split('').map((letter, idx) => ({ id: idx, letter }));
    setAvailableLetters([...letters].sort(() => Math.random() - 0.5));
    setSelectedLetters([]);
    setStatus('idle');
  };

  const handleCheck = () => {
    const formed = selectedLetters.map((l) => l.letter).join('');
    if (formed === targetUpper) {
      setStatus('correct');
      fireConfetti();
      setSolvedCount((c) => c + 1);

      if (currentIndex === puzzles.length - 1) {
        onComplete();
      }
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    if (currentIndex < puzzles.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  return (
    <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '16px', padding: '20px', marginTop: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} className="text-amber-500" />
          <h4 style={{ font: '800 15px Nunito, sans-serif', margin: 0, color: '#1e293b' }}>
            Vocabulary Word Scramble ({currentIndex + 1} of {puzzles.length})
          </h4>
        </div>
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', background: '#e2e8f0', padding: '3px 8px', borderRadius: '6px' }}>
          {currentPuzzle.category.toUpperCase()}
        </span>
      </div>

      {/* Clue / Hint */}
      <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', marginBottom: '4px', letterSpacing: '0.5px' }}>
          CLUE
        </div>
        <div style={{ fontSize: '12px', color: '#1e293b', fontWeight: 600, lineHeight: 1.5 }}>
          "{currentPuzzle.hint}"
        </div>
      </div>

      {/* Selected Letters Answer Slots */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', minHeight: '52px', margin: '20px 0', flexWrap: 'wrap' }}>
        {Array.from({ length: targetUpper.length }).map((_, slotIdx) => {
          const letterObj = selectedLetters[slotIdx];
          return (
            <button
              key={slotIdx}
              type="button"
              onClick={() => letterObj && handleReturnLetter(letterObj)}
              style={{
                width: '42px',
                height: '48px',
                borderRadius: '10px',
                border: status === 'correct' ? '2px solid #22c55e' : status === 'wrong' ? '2px solid #ef4444' : '2px dashed #94a3b8',
                background: letterObj ? (status === 'correct' ? '#dcfce7' : status === 'wrong' ? '#fee2e2' : '#ffffff') : '#f1f5f9',
                color: status === 'correct' ? '#15803d' : status === 'wrong' ? '#b91c1c' : '#0f172a',
                font: '800 18px Nunito, sans-serif',
                display: 'grid',
                placeItems: 'center',
                cursor: letterObj ? 'pointer' : 'default',
                transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
              }}
            >
              {letterObj?.letter || ''}
            </button>
          );
        })}
      </div>

      {/* Available Scrambled Letter Bank */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', minHeight: '44px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {availableLetters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handlePickLetter(item)}
            style={{
              width: '38px',
              height: '42px',
              borderRadius: '8px',
              background: '#ede9fe',
              border: '1.5px solid #c4b5fd',
              color: '#5b21b6',
              font: '800 16px Nunito, sans-serif',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
              transition: 'transform 0.1s',
            }}
          >
            {item.letter}
          </button>
        ))}
      </div>

      {/* Action Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
        <button className="button secondary small-button" onClick={handleReset} style={{ gap: '5px' }}>
          <RotateCcw size={13} /> Reset Letters
        </button>

        {status === 'correct' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={16} /> Solved! +25 XP
            </span>
            {currentIndex < puzzles.length - 1 && (
              <button className="button primary small-button" onClick={handleNext}>
                Next Word Puzzle →
              </button>
            )}
          </div>
        ) : (
          <button
            className="button primary small-button"
            disabled={selectedLetters.length !== targetUpper.length}
            onClick={handleCheck}
          >
            Check Word
          </button>
        )}
      </div>

      {status === 'wrong' && (
        <div style={{ marginTop: '10px', fontSize: '11px', color: '#b91c1c', textAlign: 'center', fontWeight: 600 }}>
          Not quite right! Try rearranging the letters or click a letter in the slot to take it back.
        </div>
      )}
    </div>
  );
};
