import React from 'react';

/**
 * Minimal markdown-lite renderer for AI-generated text.
 *
 * - `renderRich`   : inline formatting only (**bold**)
 * - `RichContent`  : block-level formatter — paragraphs separated by blank
 *   lines, "- " / "* " / "• " bullet lists, and "1." / "1)" numbered lists,
 *   with inline bold inside every block. Anything else passes through.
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

const BULLET_RE = /^\s*[-*•–]\s+(.*)$/;
const NUMBER_RE = /^\s*(\d{1,2})[.)]\s+(.*)$/;

export function RichContent({
  text,
  className,
  style,
}: {
  text: string | undefined;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (!text || !text.trim()) return null;

  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/);
  const rendered: React.ReactNode[] = [];

  blocks.forEach((block, bi) => {
    const lines = block
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);

    let i = 0;
    let seg = 0;
    while (i < lines.length) {
      const key = `b${bi}-s${seg++}`;

      if (BULLET_RE.test(lines[i])) {
        const items: string[] = [];
        while (i < lines.length && BULLET_RE.test(lines[i])) {
          items.push(lines[i].match(BULLET_RE)![1]);
          i++;
        }
        rendered.push(
          <ul key={key}>
            {items.map((item, j) => (
              <li key={j}>{renderRich(item)}</li>
            ))}
          </ul>
        );
        continue;
      }

      const numMatch = lines[i].match(NUMBER_RE);
      if (numMatch) {
        const start = parseInt(numMatch[1], 10);
        const items: string[] = [];
        while (i < lines.length && NUMBER_RE.test(lines[i])) {
          items.push(lines[i].match(NUMBER_RE)![2]);
          i++;
        }
        rendered.push(
          <ol key={key} start={Number.isFinite(start) ? start : undefined}>
            {items.map((item, j) => (
              <li key={j}>{renderRich(item)}</li>
            ))}
          </ol>
        );
        continue;
      }

      const textLines: string[] = [];
      while (i < lines.length && !BULLET_RE.test(lines[i]) && !NUMBER_RE.test(lines[i])) {
        textLines.push(lines[i]);
        i++;
      }
      rendered.push(
        <p key={key}>
          {textLines.map((line, j) => (
            <React.Fragment key={j}>
              {j > 0 && <br />}
              {renderRich(line)}
            </React.Fragment>
          ))}
        </p>
      );
    }
  });

  return (
    <div className={`rich-content${className ? ' ' + className : ''}`} style={style}>
      {rendered}
    </div>
  );
}
