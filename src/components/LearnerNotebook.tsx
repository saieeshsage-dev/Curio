import React, { useState } from 'react';
import { BookOpen, Copy, Download, FileText, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { LearnerNote } from '../types';

interface LearnerNotebookProps {
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  notes: LearnerNote[];
  onSaveNote: (content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onNotify?: (msg: string) => void;
  currentSlideKeyPoints?: string[];
}

export function LearnerNotebook({
  courseId,
  courseTitle,
  lessonId,
  lessonTitle,
  notes,
  onSaveNote,
  onDeleteNote,
  onNotify,
  currentSlideKeyPoints,
}: LearnerNotebookProps) {
  const [content, setContent] = useState('');
  const [filter, setFilter] = useState<'current' | 'all'>('current');

  const filteredNotes = filter === 'current'
    ? notes.filter((n) => n.lessonId === lessonId)
    : notes;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSaveNote(content.trim());
    setContent('');
    onNotify?.('Note saved to your personal study notebook! 📝');
  };

  const handleInsertTakeaways = () => {
    if (!currentSlideKeyPoints || currentSlideKeyPoints.length === 0) return;
    const formatted = currentSlideKeyPoints.map((pt) => `• ${pt}`).join('\n');
    setContent((prev) => (prev ? `${prev}\n\nKey Takeaways:\n${formatted}` : `Key Takeaways:\n${formatted}`));
  };

  const handleExportNotes = () => {
    if (notes.length === 0) {
      onNotify?.('No notes available to export yet.');
      return;
    }

    const text = notes
      .map(
        (n) =>
          `=== ${n.lessonTitle} (${new Date(n.createdAt).toLocaleDateString()}) ===\n${n.content}\n`
      )
      .join('\n\n');

    const blob = new Blob([`Study Notes: ${courseTitle}\n\n${text}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${courseTitle.replace(/\s+/g, '_')}_Notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Notes downloaded as text file!');
  };

  const handleCopyNotes = () => {
    if (notes.length === 0) return;
    const text = notes
      .map((n) => `[${n.lessonTitle}]\n${n.content}`)
      .join('\n\n');
    navigator.clipboard.writeText(text).then(() => {
      onNotify?.('All course notes copied to clipboard!');
    });
  };

  return (
    <div className="learner-notebook" style={{ marginTop: '20px' }}>
      {/* Notebook Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #065f46 0%, #047857 100%)',
          color: 'white',
          padding: '20px 24px',
          borderRadius: '16px',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.8px', color: '#a7f3d0', textTransform: 'uppercase' }}>
              PERSONAL STUDY NOTEBOOK
            </div>
            <h2 style={{ font: '800 18px Nunito, sans-serif', margin: '4px 0 2px', color: '#ffffff' }}>
              {lessonTitle} Notes
            </h2>
            <p style={{ fontSize: '11px', color: '#d1fae5', margin: 0 }}>
              Jot down observations, lecture takeaways, and questions as you learn. Notes persist across your sessions.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleCopyNotes}
              title="Copy notes to clipboard"
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 0,
                borderRadius: '8px',
                padding: '6px 12px',
                color: 'white',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Copy size={13} /> Copy
            </button>
            <button
              onClick={handleExportNotes}
              title="Download notes file"
              style={{
                background: '#ffffff',
                border: 0,
                borderRadius: '8px',
                padding: '6px 12px',
                color: '#065f46',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Download size={13} /> Export
            </button>
          </div>
        </div>
      </div>

      {/* Note Input Box */}
      <form onSubmit={handleAddNote} style={{ marginBottom: '20px' }}>
        <div
          style={{
            background: 'white',
            border: '1px solid #cbd5e1',
            borderRadius: '14px',
            padding: '12px 14px',
            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
          }}
        >
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder={`Type your personal takeaway for "${lessonTitle}"...`}
            style={{
              width: '100%',
              border: 0,
              outline: 'none',
              fontSize: '12px',
              lineHeight: 1.6,
              color: '#334155',
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '10px',
              borderTop: '1px solid #f1f5f9',
              marginTop: '8px',
            }}
          >
            {currentSlideKeyPoints && currentSlideKeyPoints.length > 0 ? (
              <button
                type="button"
                onClick={handleInsertTakeaways}
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#15803d',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Sparkles size={12} /> Insert Slide Key Points
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              disabled={!content.trim()}
              style={{
                background: content.trim() ? '#059669' : '#94a3b8',
                color: 'white',
                border: 0,
                borderRadius: '8px',
                padding: '6px 16px',
                fontSize: '11px',
                fontWeight: 800,
                cursor: content.trim() ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Plus size={14} /> Save Note
            </button>
          </div>
        </div>
      </form>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setFilter('current')}
            style={{
              background: filter === 'current' ? '#e0e7ff' : '#f8fafc',
              color: filter === 'current' ? '#4338ca' : '#64748b',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '5px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Current Lesson ({notes.filter((n) => n.lessonId === lessonId).length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            style={{
              background: filter === 'all' ? '#e0e7ff' : '#f8fafc',
              color: filter === 'all' ? '#4338ca' : '#64748b',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '5px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            All Course Notes ({notes.length})
          </button>
        </div>
      </div>

      {/* Notes List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10px', fontWeight: 800, color: '#059669', background: '#ecfdf5', padding: '2px 8px', borderRadius: '4px' }}>
                {note.lessonTitle}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteNote(note.id)}
                  aria-label="Delete note"
                  style={{
                    background: 'none',
                    border: 0,
                    color: '#94a3b8',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <p style={{ fontSize: '12px', lineHeight: 1.6, color: '#334155', margin: 0, whiteSpace: 'pre-line' }}>
              {note.content}
            </p>
          </div>
        ))}

        {filteredNotes.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '24px',
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: '12px',
              color: '#64748b',
              fontSize: '12px',
            }}
          >
            No notes added for this section yet. Use the box above to capture key insights while reading!
          </div>
        )}
      </div>
    </div>
  );
}
