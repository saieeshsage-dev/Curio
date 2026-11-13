import React from 'react';
import { Cpu, Key, CheckCircle2 } from 'lucide-react';
import type { ServerStatusResponse } from '../types';

interface ModelStatusPillProps {
  status: ServerStatusResponse | null;
  onOpenHelp: () => void;
}

export const ModelStatusPill: React.FC<ModelStatusPillProps> = ({ status, onOpenHelp }) => {
  const isReady = status?.keyPresent;

  return (
    <button
      className={`model-status-pill ${isReady ? 'ready' : 'unconfigured'}`}
      onClick={onOpenHelp}
      title={
        isReady
          ? `Connected to OpenRouter using ${status?.model || 'nvidia/nemotron-3.5-super-vl:free'}`
          : 'OpenRouter API key needs to be configured in .env'
      }
    >
      <span className="model-dot" />
      <Cpu size={14} />
      <span className="model-name">
        {isReady ? 'Nemotron 3.5 Super-VL' : 'Setup .env Key'}
      </span>
      {isReady ? (
        <CheckCircle2 size={13} className="text-emerald-500" />
      ) : (
        <Key size={13} className="text-amber-500" />
      )}
    </button>
  );
};
