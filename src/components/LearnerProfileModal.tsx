import React, { useState } from 'react';
import { Award, Check, Copy, Sparkles, User, X } from 'lucide-react';
import type { Learner } from '../types';
import { saveLearner } from '../services/storage';
import { usePresence } from '../utils/usePresence';

interface LearnerProfileModalProps {
  learner: Learner;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updated: Learner) => void;
  onNotify: (msg: string) => void;
}

const AVATARS = ['🌈', '🚀', '🦊', '🦉', '🎨', '🔬', '⚡', '🌟', '🐬', '🪐', '🦄', '🦁'];

const GRADES = ['Kindergarten', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)];

export const LearnerProfileModal: React.FC<LearnerProfileModalProps> = ({
  learner,
  isOpen,
  onClose,
  onUpdate,
  onNotify,
}) => {
  const [name, setName] = useState(learner.name);
  const [avatar, setAvatar] = useState(learner.avatar);
  const [grade, setGrade] = useState(learner.grade);
  const [copied, setCopied] = useState(false);

  const { mounted, closing } = usePresence(isOpen);
  if (!mounted) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(learner.id);
    setCopied(true);
    onNotify(`Learner ID ${learner.id} copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    const updated: Learner = {
      ...learner,
      name: name.trim() || 'Curious Explorer',
      avatar,
      grade,
    };
    saveLearner(updated);
    onUpdate(updated);
    onNotify('Profile preferences updated!');
    onClose();
  };

  return (
    <div className={`modal-overlay ${closing ? 'is-closing' : ''}`} onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close profile">
          <X size={18} />
        </button>

        <h3 className="modal-title">Learner Space</h3>
        <p className="modal-subtitle">Your private profile and achievements in the AI Learning Universe.</p>

        {/* Public Learner ID */}
        <div style={{ background: '#f5f4fd', border: '1px solid #e7e2fd', borderRadius: '12px', padding: '12px 14px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '9px', fontWeight: 800, color: '#7c6de4', letterSpacing: '0.8px' }}>
              PUBLIC LEARNER ID
            </div>
            <div style={{ font: '800 20px Nunito, sans-serif', color: '#2d284a', letterSpacing: '2px', marginTop: '2px' }}>
              {learner.id}
            </div>
          </div>
          <button className="button secondary small-button" onClick={handleCopyId} style={{ gap: '5px' }}>
            {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy ID'}
          </button>
        </div>

        {/* Edit Name & Grade */}
        <div className="form-row" style={{ marginBottom: '16px' }}>
          <label>
            Name or Nickname
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              style={{ height: '37px', border: '1px solid #e9e8ef', borderRadius: '9px', padding: '0 10px', fontSize: '11px', outlineColor: '#8976df' }}
            />
          </label>
          <label>
            Grade Level
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>
              {GRADES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
        </div>

        {/* Choose Avatar */}
        <div style={{ fontSize: '10px', fontWeight: 750, color: '#69697c', marginBottom: '8px' }}>
          Choose your Companion Avatar
        </div>
        <div className="avatar-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', marginBottom: '16px' }}>
          {AVATARS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={`avatar-option ${avatar === emoji ? 'active' : ''}`}
              style={{ height: '44px', fontSize: '20px' }}
              onClick={() => setAvatar(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Badges Earned */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '10px', fontWeight: 750, color: '#69697c', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Award size={14} color="#7158e8" />
            Badges & Milestones ({learner.badges.length})
          </div>
          <div className="badge-grid">
            {learner.badges.map((b) => (
              <span key={b} className="badge-chip">
                <Sparkles size={11} /> {b}
              </span>
            ))}
          </div>
        </div>

        {/* Save button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
