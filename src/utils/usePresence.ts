import { useEffect, useRef, useState } from 'react';

// Keeps a dialog mounted for its exit animation after `open` turns false.
// `closing` is true during that window so CSS can play the exit animation.
export const EXIT_MS = 200;

export function usePresence(open: boolean, exitMs = EXIT_MS): { mounted: boolean; closing: boolean } {
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);

  useEffect(() => {
    if (open || !rendered) return;
    const timer = setTimeout(() => setRendered(false), exitMs);
    return () => clearTimeout(timer);
  }, [open, rendered, exitMs]);

  return { mounted: open || rendered, closing: !open && rendered };
}

// Remembers the last non-null value, so a dialog can keep showing its content
// while it animates out after the parent has already cleared it.
export function useLastValue<T>(value: T | null | undefined): T | null {
  const last = useRef<T | null>(value ?? null);
  if (value !== null && value !== undefined) last.current = value;
  return last.current;
}
