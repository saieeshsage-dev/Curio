import { Award, Printer, Share2, X } from 'lucide-react';
import type { CourseCertificate } from '../types';
import { isNativeApp } from '../services/apiBase';
import { useLastValue, usePresence } from '../utils/usePresence';

interface CourseCertificateModalProps {
  certificate: CourseCertificate | null;
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

// Size class for text that must stay on one or two lines inside a fixed-shape document
function lengthClass(text: string, medium: number, long: number): string {
  return text.length > long ? 'is-long' : text.length > medium ? 'is-medium' : '';
}

export function CourseCertificateModal({ certificate: current, isOpen, onClose, onNotify }: CourseCertificateModalProps) {
  const { mounted, closing } = usePresence(isOpen && Boolean(current));
  const certificate = useLastValue(current);
  if (!mounted || !certificate) return null;

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(certificate.completedAt));

  const handleShare = async () => {
    const text =
      `${certificate.learnerName} completed "${certificate.courseTitle}" (${certificate.grade}) on Curio ` +
      `with ${certificate.scorePercent}% mastery on ${formattedDate}. Verification code: ${certificate.verificationCode}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Curio Certificate of Completion', text });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return; // user closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      onNotify?.('Certificate details copied — paste them anywhere to share.');
    } catch {
      onNotify?.(`Verification code: ${certificate.verificationCode}`);
    }
  };

  const skills = (certificate.skills || []).slice(0, 4);

  return (
    <div className={`modal-backdrop cert-backdrop ${closing ? 'is-closing' : ''}`} onClick={onClose} role="dialog" aria-modal="true" aria-label="Course certificate">
      <div className="cert-sheet" onClick={(e) => e.stopPropagation()}>
        <header className="cert-toolbar">
          <div className="cert-toolbar-title">
            <Award size={18} /> Course Certificate
          </div>
          <div className="cert-actions">
            {!isNativeApp && (
              <button type="button" className="cert-btn" onClick={() => window.print()}>
                <Printer size={15} /> <span>Print / PDF</span>
              </button>
            )}
            <button type="button" className="cert-btn primary" onClick={handleShare}>
              <Share2 size={15} /> <span>Share</span>
            </button>
            <button type="button" className="cert-close" onClick={onClose} aria-label="Close certificate">
              <X size={17} />
            </button>
          </div>
        </header>

        {/* A fixed-shape document: everything inside scales with its width */}
        <article className="printable-certificate cert-doc">
          <div className="cert-frame">
            <span className="cert-corner tl" />
            <span className="cert-corner tr" />
            <span className="cert-corner bl" />
            <span className="cert-corner br" />

            <div className="cert-brand">✨ CURIO LEARNING UNIVERSE</div>
            <div className="cert-kicker">Adaptive Online Coursework Accreditation</div>

            <h1 className="cert-title">Certificate of Completion</h1>
            <p className="cert-certify">This is to certify that</p>

            <div className={`cert-name ${lengthClass(certificate.learnerName, 18, 28)}`}>{certificate.learnerName}</div>
            <div className="cert-id">
              Learner ID <b>{certificate.learnerId}</b>
            </div>

            <p className="cert-body">
              has successfully completed all modules, interactive activities, and graded assessments of
            </p>

            <div className="cert-course">
              <h2 className={lengthClass(certificate.courseTitle, 38, 64)}>{certificate.courseTitle}</h2>
              <div>
                {certificate.grade} · Mastery {certificate.scorePercent}%
              </div>
            </div>

            {skills.length > 0 && (
              <div className="cert-skills">
                {skills.map((skill) => (
                  <span key={skill}>✓ {skill}</span>
                ))}
              </div>
            )}

            <footer className="cert-footer">
              <div className="cert-meta left">
                <b>{formattedDate}</b>
                <span>Date issued</span>
              </div>
              <div className="cert-seal" aria-hidden="true">
                <span>
                  CURIO
                  <br />★ VERIFIED ★
                  <br />
                  MASTER
                </span>
              </div>
              <div className="cert-meta right">
                <b className="mono">{certificate.verificationCode}</b>
                <span>Verification code</span>
              </div>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
