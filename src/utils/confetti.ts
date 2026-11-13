import confetti from 'canvas-confetti';

export function fireConfetti() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#7259e8', '#f29a36', '#45a470', '#3b82f6', '#ec4899'],
    });
  } catch {
    // ignore in environments without canvas
  }
}

export function fireStars() {
  try {
    confetti({
      particleCount: 40,
      spread: 100,
      shapes: ['star'],
      colors: ['#ffd700', '#ff9a58', '#917cf0'],
      origin: { y: 0.5 },
    });
  } catch {
    // ignore
  }
}
