import React, { useRef } from 'react';
import { Award, CheckCircle2, Download, Printer, Share2, Sparkles, X } from 'lucide-react';
import type { CourseCertificate } from '../types';

interface CourseCertificateModalProps {
  certificate: CourseCertificate | null;
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export function CourseCertificateModal({
  certificate,
  isOpen,
  onClose,
  onNotify,
}: CourseCertificateModalProps) {
  const certRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/verify/${certificate.verificationCode}`;
    navigator.clipboard.writeText(link).then(() => {
      onNotify?.('Certificate verification link copied to clipboard!');
    }).catch(() => {
      onNotify?.(`Verification Code: ${certificate.verificationCode}`);
    });
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(certificate.completedAt));

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="certificate-modal-wrapper"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '850px',
          width: '94%',
          maxHeight: '94vh',
          overflowY: 'auto',
          background: '#0f172a',
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.5)',
          border: '1px solid #334155',
        }}
      >
        {/* Actions Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            color: 'white',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} className="text-amber-400" />
            <span style={{ font: '800 15px Nunito, sans-serif' }}>Official Course Credential</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handlePrint}
              style={{
                background: '#334155',
                border: 0,
                borderRadius: '8px',
                padding: '7px 14px',
                color: 'white',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Printer size={14} /> Print / Save PDF
            </button>
            <button
              onClick={handleCopyLink}
              style={{
                background: '#4f46e5',
                border: 0,
                borderRadius: '8px',
                padding: '7px 14px',
                color: 'white',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Share2 size={14} /> Share Verification
            </button>
            <button
              onClick={onClose}
              aria-label="Close certificate"
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 0,
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                color: 'white',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* The Printable Certificate Document */}
        <div
          ref={certRef}
          className="printable-certificate"
          style={{
            background: 'linear-gradient(135deg, #fdfbf7 0%, #fffefc 100%)',
            border: '10px double #b45309',
            borderRadius: '16px',
            padding: '48px 56px',
            color: '#1e293b',
            position: 'relative',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            textAlign: 'center',
          }}
        >
          {/* Top Gold Corner Accents */}
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              width: '40px',
              height: '40px',
              borderTop: '3px solid #d97706',
              borderLeft: '3px solid #d97706',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              width: '40px',
              height: '40px',
              borderTop: '3px solid #d97706',
              borderRight: '3px solid #d97706',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              width: '40px',
              height: '40px',
              borderBottom: '3px solid #d97706',
              borderLeft: '3px solid #d97706',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              right: '12px',
              width: '40px',
              height: '40px',
              borderBottom: '3px solid #d97706',
              borderRight: '3px solid #d97706',
            }}
          />

          {/* Issuer Brand */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '20px' }}>✨</span>
            <span style={{ font: '800 18px/1 Nunito, sans-serif', letterSpacing: '2px', color: '#7c3aed' }}>
              CURIO LEARNING UNIVERSE
            </span>
          </div>

          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '3px',
              color: '#d97706',
              textTransform: 'uppercase',
              marginBottom: '28px',
            }}
          >
            ADAPTIVE ONLINE COURSEWORK ACCREDITATION
          </div>

          <h1
            style={{
              font: '800 32px Georgia, serif',
              letterSpacing: '1px',
              color: '#1e1b4b',
              margin: '0 0 16px',
            }}
          >
            Certificate of Completion
          </h1>

          <p style={{ fontStyle: 'italic', fontSize: '14px', color: '#64748b', margin: '0 0 20px' }}>
            This is to certify that
          </p>

          {/* Student Name & ID */}
          <div
            style={{
              font: '800 34px Nunito, sans-serif',
              color: '#4c1d95',
              borderBottom: '2px solid #e2e8f0',
              paddingBottom: '8px',
              display: 'inline-block',
              minWidth: '320px',
              margin: '0 auto 8px',
            }}
          >
            {certificate.learnerName}
          </div>

          <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginBottom: '24px' }}>
            Permanent Learner ID: <b style={{ letterSpacing: '1px', color: '#1e293b' }}>{certificate.learnerId}</b>
          </div>

          <p
            style={{
              fontSize: '13px',
              lineHeight: 1.7,
              color: '#334155',
              maxWidth: '560px',
              margin: '0 auto 28px',
            }}
          >
            has successfully completed all required modules, interactive laboratory exercises, and graded knowledge
            assessments for the accredited curriculum:
          </p>

          {/* Course Title Banner */}
          <div
            style={{
              background: '#ede9fe',
              border: '1px solid #ddd6fe',
              borderRadius: '12px',
              padding: '14px 24px',
              display: 'inline-block',
              margin: '0 auto 28px',
            }}
          >
            <h2 style={{ font: '800 22px Nunito, sans-serif', color: '#4c1d95', margin: 0 }}>
              {certificate.courseTitle}
            </h2>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#7c3aed', marginTop: '4px' }}>
              Level: {certificate.grade} · Final Assessment Mastery: {certificate.scorePercent}%
            </div>
          </div>

          {/* Skills Covered */}
          {certificate.skills && certificate.skills.length > 0 && (
            <div style={{ marginBottom: '32px' }}>
              <span style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase' }}>
                Demonstrated Competencies:
              </span>
              <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                {certificate.skills.map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      padding: '3px 10px',
                      borderRadius: '12px',
                      fontSize: '10px',
                      fontWeight: 600,
                      color: '#475569',
                    }}
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer Signatures & Gold Seal */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '24px',
              borderTop: '1px solid #e2e8f0',
              marginTop: '16px',
            }}
          >
            {/* Left: Date */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b' }}>{formattedDate}</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>Date of Issuance</div>
            </div>

            {/* Center: Gold Seal */}
            <div
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #fde047 0%, #d97706 100%)',
                border: '4px solid #fff',
                boxShadow: '0 4px 14px rgba(217, 119, 6, 0.4)',
                display: 'grid',
                placeItems: 'center',
                color: '#78350f',
                fontSize: '10px',
                fontWeight: 900,
                textTransform: 'uppercase',
                textAlign: 'center',
                lineHeight: 1.1,
              }}
            >
              <span>
                CURIO
                <br />
                ★ VERIFIED ★
                <br />
                MASTER
              </span>
            </div>

            {/* Right: Verification Code */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 700, color: '#4338ca' }}>
                {certificate.verificationCode}
              </div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>Credential Verification Hash</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
