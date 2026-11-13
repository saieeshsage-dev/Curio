import React from 'react';

/**
 * Minimal markdown-lite renderer for AI-generated text.
 * Supports **bold** spans; everything else passes through untouched
 * (paragraph breaks are handled by `white-space: pre-line` in CSS).
 */
export function renderRich(text: string | undefined): React.ReactNode {
  if (!text) return null;
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <b key={i}>{part.slice(2, -2)}</b>
    ) : (
      part
    )
  );
}
