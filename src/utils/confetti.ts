import confetti from 'canvas-confetti';

// One shared full-screen canvas rendered from a Web Worker, so celebrations
// never block scrolling or taps on the main thread (noticeable on phones).
let shoot: confetti.CreateTypes | null = null;

function getShooter(): confetti.CreateTypes | null {
  if (shoot) return shoot;
  try {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '200',
    });
    document.body.appendChild(canvas);
    shoot = confetti.create(canvas, { resize: true, useWorker: true, disableForReducedMotion: true });
  } catch {
    shoot = null; // environments without canvas
  }
  return shoot;
}

// Fewer particles on small screens keeps the frame rate smooth
const scale = () => (window.innerWidth < 760 ? 0.55 : 1);

export function fireConfetti() {
  void getShooter()?.({
    particleCount: Math.round(80 * scale()),
    spread: 70,
    origin: { y: 0.65 },
    ticks: 160,
    colors: ['#7259e8', '#f29a36', '#45a470', '#3b82f6', '#ec4899'],
  });
}

export function fireStars() {
  void getShooter()?.({
    particleCount: Math.round(40 * scale()),
    spread: 100,
    shapes: ['star'],
    ticks: 160,
    colors: ['#ffd700', '#ff9a58', '#917cf0'],
    origin: { y: 0.5 },
  });
}
