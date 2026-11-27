import React, { useState, useRef, useEffect } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { TutorChatMessage } from '../types';
import { sendTutorChatMessage } from '../services/api';
import { RichContent } from '../utils/richText';
import { usePresence } from '../utils/usePresence';

interface TutorDrawerProps {
  courseTitle: string;
  lessonTitle: string;
  lessonContent: string;
  grade: string;
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  courseTitle,
  lessonTitle,
  lessonContent,
  grade,
  isOpen,
  onClose,
  onOpen,
}) => {
  const [messages, setMessages] = useState<TutorChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I'm Curio, your AI learning buddy. I'm exploring "${lessonTitle}" with you today. Ask me anything about what we're learning, or ask for a fun example! ✨`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: TutorChatMessage = { role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const reply = await sendTutorChatMessage({
        courseTitle,
        lessonTitle,
        lessonContent,
        grade,
        history: messages.slice(-6),
        question: text,
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error
              ? `Note: ${err.message}`
              : 'Could not connect to Curio AI. Please ensure your OpenRouter API key is configured in .env!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const { mounted, closing } = usePresence(isOpen);

  if (!mounted) {
    return (
      <button className="tutor-toggle-btn" onClick={onOpen} aria-label="Open AI Learning Companion">
        <Sparkles size={16} />
        <span>Ask Curio</span>
      </button>
    );
  }

  return (
    <div className={`tutor-drawer ${closing ? 'is-closing' : ''}`}>
      <div className="tutor-header">
        <div>
          <h4>
            <Sparkles size={16} /> Curio Learning Companion
          </h4>
          <span>Powered by Curio AI · {grade}</span>
        </div>
        <button className="tutor-close" onClick={onClose} aria-label="Close Curio Tutor">
          <X size={18} />
        </button>
      </div>

      <div className="tutor-messages">
        {messages.map((m, idx) => (
          <div key={idx} className={`tutor-bubble ${m.role}`}>
            {m.role === 'assistant' ? <RichContent text={m.content} className="compact" /> : m.content}
          </div>
        ))}

        {loading && (
          <div className="tutor-bubble assistant" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="spinner" style={{ borderColor: '#8b5cf6 transparent' }} />
            <span>Curio is thinking...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="tutor-input-box" onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${lessonTitle.slice(0, 20)}...`}
          disabled={loading}
        />
        <button
          type="submit"
          className="button primary small-button"
          disabled={!input.trim() || loading}
          style={{ width: '36px', height: '36px', padding: 0 }}
          aria-label="Send message"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};
