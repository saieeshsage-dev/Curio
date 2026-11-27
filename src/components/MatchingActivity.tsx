import React, { useState, useEffect } from 'react';
import { Check, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import type { MatchingPair } from '../types';
import { fireConfetti } from '../utils/confetti';

interface MatchingActivityProps {
  pairs: MatchingPair[];
  onComplete: () => void;
}

export const MatchingActivity: React.FC<MatchingActivityProps> = ({ pairs, onComplete }) => {
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [selectedDef, setSelectedDef] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<{ termId: string; defId: string } | null>(null);
  const [shuffledDefs, setShuffledDefs] = useState<MatchingPair[]>([]);

  useEffect(() => {
    // Shuffle definitions so they don't line up directly across from terms
    const shuffled = [...pairs].sort(() => Math.random() - 0.5);
    setShuffledDefs(shuffled);
    setMatchedIds([]);
    setSelectedTerm(null);
    setSelectedDef(null);
    setMismatch(null);
  }, [pairs]);

  const handleSelectTerm = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedTerm(id);
    if (selectedDef) {
      checkMatch(id, selectedDef);
    }
  };

  const handleSelectDef = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedDef(id);
    if (selectedTerm) {
      checkMatch(selectedTerm, id);
    }
  };

  const checkMatch = (termId: string, defId: string) => {
    if (termId === defId) {
      // Correct match!
      const nextMatched = [...matchedIds, termId];
      setMatchedIds(nextMatched);
      setSelectedTerm(null);
      setSelectedDef(null);
      setMismatch(null);

      if (nextMatched.length === pairs.length) {
        fireConfetti();
        onComplete();
      }
    } else {
      // Mismatch
      setMismatch({ termId, defId });
      setTimeout(() => {
        setSelectedTerm(null);
        setSelectedDef(null);
        setMismatch(null);
      }, 900);
    }
  };

  const isCompleted = matchedIds.length === pairs.length && pairs.length > 0;

  return (
    <div className="activity-card" style={{ background: '#fcfaff', border: '1.5px solid #eae5f8', borderRadius: '16px', padding: '20px', marginTop: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} className="text-purple-600" />
          <h4 style={{ font: '800 15px Nunito, sans-serif', margin: 0, color: '#312c52' }}>
            Concept Matcher Challenge
          </h4>
        </div>
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#745ce3' }}>
          {matchedIds.length} of {pairs.length} Paired
        </span>
      </div>

      <p style={{ fontSize: '11px', color: '#6e6c84', margin: '0 0 16px', lineHeight: 1.6 }}>
        Click a term on the left, then click its corresponding description on the right to link them together!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {/* Terms Column */}
        <div style={{ display: 'grid', gap: '8px' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, color: '#8d8ba0', letterSpacing: '0.6px' }}>TERMS</div>
          {pairs.map((p) => {
            const isMatched = matchedIds.includes(p.id);
            const isSelected = selectedTerm === p.id;
            const isWrong = mismatch?.termId === p.id;

            let bg = '#ffffff';
            let border = '#e2dfed';
            let color = '#3c3a50';

            if (isMatched) {
              bg = '#ecfdf5';
              border = '#6ee7b7';
              color = '#065f46';
            } else if (isWrong) {
              bg = '#fef2f2';
              border = '#fca5a5';
              color = '#991b1b';
            } else if (isSelected) {
              bg = '#f3f0ff';
              border = '#7c3aed';
              color = '#5b21b6';
            }

            return (
              <button
                key={p.id}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectTerm(p.id)}
                style={{
                  background: bg,
                  borderColor: border,
                  color: color,
                  borderWidth: '1.5px',
                  borderStyle: 'solid',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: isMatched ? 'default' : 'pointer',
                  transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
                  opacity: isMatched ? 0.75 : 1,
                }}
              >
                <span>{p.term}</span>
                {isMatched && <CheckCircle2 size={15} className="text-emerald-500" />}
              </button>
            );
          })}
        </div>

        {/* Definitions Column */}
        <div style={{ display: 'grid', gap: '8px' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, color: '#8d8ba0', letterSpacing: '0.6px' }}>DEFINITIONS</div>
          {shuffledDefs.map((p) => {
            const isMatched = matchedIds.includes(p.id);
            const isSelected = selectedDef === p.id;
            const isWrong = mismatch?.defId === p.id;

            let bg = '#ffffff';
            let border = '#e2dfed';
            let color = '#454359';

            if (isMatched) {
              bg = '#ecfdf5';
              border = '#6ee7b7';
              color = '#065f46';
            } else if (isWrong) {
              bg = '#fef2f2';
              border = '#fca5a5';
              color = '#991b1b';
            } else if (isSelected) {
              bg = '#f3f0ff';
              border = '#7c3aed';
              color = '#5b21b6';
            }

            return (
              <button
                key={p.id}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectDef(p.id)}
                style={{
                  background: bg,
                  borderColor: border,
                  color: color,
                  borderWidth: '1.5px',
                  borderStyle: 'solid',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  fontSize: '11px',
                  lineHeight: 1.5,
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: isMatched ? 'default' : 'pointer',
                  transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
                  opacity: isMatched ? 0.75 : 1,
                }}
              >
                <span>{p.definition}</span>
                {isMatched && <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {isCompleted && (
        <div style={{ marginTop: '16px', background: '#dcfce7', border: '1px solid #86efac', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#14532d', fontSize: '12px', fontWeight: 800 }}>
            <Sparkles size={16} /> All concepts linked successfully! +30 XP awarded!
          </div>
          <button
            className="button secondary small-button"
            onClick={() => {
              setMatchedIds([]);
              setSelectedTerm(null);
              setSelectedDef(null);
            }}
          >
            <RefreshCw size={12} /> Play Again
          </button>
        </div>
      )}
    </div>
  );
};
