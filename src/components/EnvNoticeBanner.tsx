import React, { useState } from 'react';
import { Cpu, Info, Key, X, CheckCircle } from 'lucide-react';
import type { ServerStatusResponse } from '../types';

interface EnvNoticeBannerProps {
  status: ServerStatusResponse | null;
  onRefresh: () => void;
}

export const EnvNoticeBanner: React.FC<EnvNoticeBannerProps> = ({ status, onRefresh }) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !status) return null;

  if (status.keyPresent) {
    return null; // When key is present and ready, no warning banner needed!
  }

  return (
    <div className="env-notice-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <Key size={14} className="text-amber-600 flex-shrink-0" />
        <span>
          <b>OpenRouter Key Setup:</b> To generate live courses with{' '}
          <code>nvidia/nemotron-3.5-super-vl:free</code>, paste your API key into{' '}
          <code>.env</code> in the project root: <code>OPENROUTER_API_KEY=sk-or-v1-...</code>
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={onRefresh}
          style={{ textDecoration: 'underline', fontSize: '11px', fontWeight: 700 }}
        >
          Check Again
        </button>
        <button onClick={() => setDismissed(true)} aria-label="Dismiss banner">
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
