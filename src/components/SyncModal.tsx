import { useEffect, useState } from 'react';
import { Check, Cloud, CloudOff, Copy, Eye, EyeOff, Link2, RefreshCw, Server, Smartphone, X } from 'lucide-react';
import type { Learner } from '../types';
import { getApiBase, isNativeApp, setApiBase } from '../services/apiBase';
import { usePresence } from '../utils/usePresence';
import {
  disconnectDevice,
  enableSync,
  getSyncConfig,
  getSyncStatus,
  linkDevice,
  onSyncStatusChange,
  syncNow,
  type SyncStatus,
} from '../services/sync';

function formatWhen(iso?: string): string {
  if (!iso) return 'never';
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)} min ago`;
  return new Date(iso).toLocaleString();
}

export function SyncModal({
  learner,
  isOpen,
  onClose,
  onNotify,
}: {
  learner: Learner | null;
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [status, setStatus] = useState<SyncStatus>(() => getSyncStatus());
  const [config, setConfig] = useState(() => getSyncConfig());
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [linkId, setLinkId] = useState('');
  const [linkKey, setLinkKey] = useState('');
  const [serverInput, setServerInput] = useState(() => getApiBase());

  useEffect(() => onSyncStatusChange(setStatus), []);
  useEffect(() => {
    if (isOpen) {
      setConfig(getSyncConfig());
      setStatus(getSyncStatus());
      setServerInput(getApiBase());
      setError('');
    }
  }, [isOpen]);

  const { mounted, closing } = usePresence(isOpen);
  if (!mounted) return null;

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
      setConfig(getSyncConfig());
    }
  };

  const handleEnable = () =>
    run(async () => {
      if (!learner) return;
      const key = await enableSync(learner.id);
      setFreshKey(key);
      setShowKey(true);
      onNotify('☁️ Sync is on! Use your Sync Key to link the Android app.');
    });

  const handleLink = () =>
    run(async () => {
      if (!/^[A-Za-z0-9]{5}$/.test(linkId.trim())) throw new Error('Learner IDs are 5 letters or numbers, e.g. K9W4X.');
      if (linkKey.replace(/[^A-Za-z0-9]/g, '').length !== 16) throw new Error('Sync Keys look like ABCD-EFGH-JKLM-NPQR.');
      await linkDevice(linkId, linkKey);
      onNotify('🔗 This device is linked — your courses and progress are synced.');
      onClose();
    });

  const handleSaveServer = () => {
    setApiBase(serverInput);
    setServerInput(getApiBase());
    onNotify('Server address saved.');
    if (getSyncConfig()) void syncNow();
  };

  const handleDisconnect = () => {
    if (!window.confirm('Stop syncing this device? Everything stays on this device, and your account keeps its copy.')) return;
    disconnectDevice();
    setConfig(null);
    setFreshKey(null);
    onNotify('This device is no longer syncing.');
  };

  const handleCopy = async () => {
    if (!config) return;
    try {
      await navigator.clipboard.writeText(`Learner ID: ${config.learnerId}\nSync Key: ${config.syncKey}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShowKey(true);
    }
  };

  const statusLabel: Record<SyncStatus['state'], string> = {
    off: 'Sync is off — progress is only on this device',
    syncing: 'Syncing…',
    synced: `Synced ${formatWhen(status.lastSyncAt)}`,
    offline: `Offline — last synced ${formatWhen(status.lastSyncAt)}`,
    error: 'Sync needs attention',
  };

  return (
    <div className={`modal-overlay ${closing ? 'is-closing' : ''}`} onClick={onClose}>
      <div className="modal-content sync-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close sync settings">
          <X size={18} />
        </button>

        <h3 className="modal-title">Sync &amp; Devices</h3>
        <p className="modal-subtitle">
          Keep your courses, progress, notes and flashcards in step between the Curio website and the Android app.
        </p>

        <div className={`sync-status-row ${status.state}`}>
          {status.state === 'syncing' ? (
            <RefreshCw size={15} className="spin" />
          ) : status.state === 'off' || status.state === 'offline' ? (
            <CloudOff size={15} />
          ) : (
            <Cloud size={15} />
          )}
          <span>{statusLabel[status.state]}</span>
        </div>

        {isNativeApp && (
          <div className="sync-section">
            <div className="sync-section-title">
              <Server size={13} /> Curio server address
            </div>
            <p className="sync-help">
              The app works offline. Creating courses, the AI tutor and syncing need the Curio server, e.g.{' '}
              <code>http://192.168.1.20:5173</code>.
            </p>
            <div className="sync-inline">
              <input
                className="topic-input"
                value={serverInput}
                onChange={(e) => setServerInput(e.target.value)}
                placeholder="http://your-computer-ip:5173"
                inputMode="url"
                autoCapitalize="off"
                autoCorrect="off"
              />
              <button className="button secondary small-button" onClick={handleSaveServer}>
                Save
              </button>
            </div>
          </div>
        )}

        {config ? (
          <div className="sync-section">
            <div className="sync-section-title">
              <Smartphone size={13} /> Link another device
            </div>
            <p className="sync-help">
              {freshKey
                ? 'Save this Sync Key somewhere safe — it is the only way to reach your account from another device.'
                : 'In the Curio Android app (or another browser), open Sync & Devices → Link this device and enter:'}
            </p>
            <div className="sync-credentials">
              <div>
                <span>LEARNER ID</span>
                <b>{config.learnerId}</b>
              </div>
              <div>
                <span>SYNC KEY</span>
                <b className="mono">{showKey ? config.syncKey : '••••-••••-••••-••••'}</b>
              </div>
              <div className="sync-cred-actions">
                <button className="icon-button" onClick={() => setShowKey((s) => !s)} aria-label={showKey ? 'Hide Sync Key' : 'Show Sync Key'}>
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button className="icon-button" onClick={handleCopy} aria-label="Copy Learner ID and Sync Key">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
            </div>
            <div className="sync-actions">
              <button className="button primary small-button" onClick={() => void syncNow()} disabled={status.state === 'syncing'}>
                <RefreshCw size={13} /> Sync now
              </button>
              <button className="button secondary small-button" onClick={handleDisconnect}>
                Stop syncing this device
              </button>
            </div>
          </div>
        ) : (
          <>
            {learner && (
              <div className="sync-section">
                <div className="sync-section-title">
                  <Cloud size={13} /> Turn on sync for {learner.name} ({learner.id})
                </div>
                <p className="sync-help">
                  Saves a copy of your learning to the Curio server and gives you a Sync Key for your other devices. No
                  email or password needed.
                </p>
                <button className="button primary small-button" onClick={handleEnable} disabled={busy}>
                  {busy ? <span className="spinner" /> : <Cloud size={13} />} Turn on sync
                </button>
              </div>
            )}

            <div className="sync-section">
              <div className="sync-section-title">
                <Link2 size={13} /> Already synced elsewhere? Link this device
              </div>
              <p className="sync-help">
                {learner
                  ? 'This device switches to that account. Courses and progress you made here are added to it, not lost.'
                  : 'Enter the Learner ID and Sync Key shown under Sync & Devices on your other device.'}
              </p>
              <div className="sync-link-grid">
                <input
                  className="topic-input"
                  value={linkId}
                  onChange={(e) => setLinkId(e.target.value.toUpperCase())}
                  placeholder="Learner ID (e.g. K9W4X)"
                  maxLength={5}
                  autoCapitalize="characters"
                  autoCorrect="off"
                />
                <input
                  className="topic-input mono"
                  value={linkKey}
                  onChange={(e) => setLinkKey(e.target.value.toUpperCase())}
                  placeholder="Sync Key (ABCD-EFGH-JKLM-NPQR)"
                  maxLength={19}
                  autoCapitalize="characters"
                  autoCorrect="off"
                />
              </div>
              <button className="button secondary small-button" onClick={handleLink} disabled={busy}>
                {busy ? <span className="spinner" style={{ borderColor: '#7259e8 transparent' }} /> : <Link2 size={13} />} Link this device
              </button>
            </div>
          </>
        )}

        {(error || (status.state === 'error' && status.error)) && <div className="sync-error">{error || status.error}</div>}
      </div>
    </div>
  );
}

// Compact status button for the top bar
export function SyncStatusButton({ onClick }: { onClick: () => void }) {
  const [status, setStatus] = useState<SyncStatus>(() => getSyncStatus());
  useEffect(() => onSyncStatusChange(setStatus), []);
  const label =
    status.state === 'off' ? 'Sync off' : status.state === 'syncing' ? 'Syncing' : status.state === 'synced' ? 'Synced' : status.state === 'offline' ? 'Offline' : 'Sync issue';
  return (
    <button className={`sync-pill ${status.state}`} onClick={onClick} title="Sync & Devices" aria-label={`Sync & Devices: ${label}`}>
      {status.state === 'syncing' ? (
        <RefreshCw size={14} className="spin" />
      ) : status.state === 'off' || status.state === 'offline' ? (
        <CloudOff size={14} />
      ) : (
        <Cloud size={14} />
      )}
      <span>{label}</span>
    </button>
  );
}
