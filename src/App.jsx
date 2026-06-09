import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Boxes, Cpu, Palette, RadioTower } from 'lucide-react';
import { CONTRACT_ADDRESS } from '@/config/genlayer';
import { useDraftZero } from '@/hooks/useDraftZero';
import { useWallet } from '@/contexts/WalletContext';
import { Archive } from '@/components/Archive';
import { DraftForm } from '@/components/DraftForm';
import { OutputForge } from '@/components/OutputForge';
import { WalletDock } from '@/components/WalletDock';

const initialForm = {
  mode: 'youtube_script',
  topic: '',
  audience: '',
  tone: '',
  constraints: '',
  seed: '0',
};

function LogoMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="10" y="10" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M10 24h28" stroke="currentColor" strokeWidth="4" />
      <circle cx="24" cy="24" r="4" fill="currentColor" />
    </svg>
  );
}

function PersonalizationSection({ engineName, onUpdate, loading }) {
  const [value, setValue] = useState(engineName);

  useEffect(() => {
    setValue(engineName);
  }, [engineName]);

  return (
    <section className="signal-console" style={{ padding: '24px' }}>
      <div className="panel-heading" style={{ marginBottom: '16px', borderBottomColor: '#222' }}>
        <span>Personalization</span>
        <strong>SYSTEM_OWNER</strong>
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        <input
          className="field"
          style={{ flexGrow: 1, margin: 0, background: '#000', border: '1px solid #333', color: '#fff', padding: '12px', fontFamily: 'IBM Plex Mono' }}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="New Engine Name"
        />
        <button
          type="button"
          className="text-btn"
          onClick={() => onUpdate(value)}
          disabled={loading || value === engineName}
          style={{ height: '46px' }}
        >
          {loading ? '...' : 'UPDATE'}
        </button>
      </div>
    </section>
  );
}

export default function App() {
  const { account, walletType } = useWallet();
  const {
    initialized,
    loading,
    saving,
    error,
    result,
    debug,
    gallery,
    config,
    generate,
    saveLastToGallery,
    refreshGallery,
    readLast,
    readDebug,
    readConfig,
    updateEngineName,
  } = useDraftZero();
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialized && CONTRACT_ADDRESS) {
      void refreshGallery();
      void readLast();
      void readDebug();
      void readConfig();
    }
  }, [initialized, readDebug, readLast, refreshGallery, readConfig]);

  const hasOutput = Boolean(result.primary_output);
  const isOwner = account?.address && config.owner && account.address.toLowerCase() === config.owner.toLowerCase();
  const contractStatus = CONTRACT_ADDRESS ? 'System connected' : 'Awaiting bridge';
  const signerLabel = walletType === 'metamask' ? 'Hardware signer' : 'Session signer';

  const stats = useMemo(() => [
    ['Mode', form.mode.replaceAll('_', ' ')],
    ['Signer', signerLabel],
    ['Gallery', `${gallery.length} items`],
  ], [form.mode, gallery.length, signerLabel]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const engineName = config.engine_name || 'DraftZero';
    if (form.topic.trim().length < 3) {
      setFormError(`Feed ${engineName} a more substantial prompt first (min 3 chars).`);
      return;
    }
    try {
      await generate(form);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleSave = async () => {
    setFormError('');
    try {
      await saveLastToGallery();
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="brand-symbol"><LogoMark /></span>
          <span>
            <strong>{config.engine_name || 'DraftZero'}</strong>
            <small>Logic Drafting Unit</small>
          </span>
        </button>
        <div className="wallet-dock">
          {isOwner && <span className="eyebrow" style={{ margin: 0, fontSize: '0.6rem', alignSelf: 'center' }}>SYSTEM_OWNER</span>}
          <WalletDock />
        </div>
      </header>

      <section className="hero-band">
        <div className="hero-copy">
          <span className="eyebrow">GenLayer Protocol Engine</span>
          <h1>{config.engine_name || 'DraftZero'} High-Fidelity.</h1>
          <p>
            An industrial-grade drafting engine running on GenLayer. 
            Generate verified content artifacts using decentralized logic and LLM validators.
          </p>
          <div className="status-line">
            <span className={initialized ? 'status-dot ready' : 'status-dot'} />
            {initialized ? `Operational at ${CONTRACT_ADDRESS.slice(0, 10)}...` : contractStatus}
          </div>
        </div>

        <div className="instrument-panel">
          {stats.map(([label, value]) => (
            <div key={label} className="dial">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
          <div className="signal-card">
            <RadioTower size={24} />
            <div>
              <span>AUTH_ACCOUNT</span>
              <p>{account?.address || 'UNAUTHORIZED'}</p>
            </div>
          </div>
        </div>
      </section>

      {(formError || error) && (
        <section className="alert-strip">
          <AlertTriangle size={18} />
          <span>{formError || error}</span>
        </section>
      )}

      <section className="workbench">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <DraftForm form={form} setForm={setForm} disabled={loading || !initialized} onSubmit={handleSubmit} />
          
          {isOwner && (
            <PersonalizationSection 
              engineName={config.engine_name}
              onUpdate={updateEngineName}
              loading={loading}
            />
          )}
        </div>
        <OutputForge result={result} debug={debug} saving={saving} canSave={hasOutput} onSave={handleSave} />
      </section>

      <section className="mechanics">
        <article>
          <Cpu size={32} />
          <h3>GEN_LAYER_LOGIC</h3>
          <p>Strict schema validation via GenLayer intelligent functions and nondeterministic validators.</p>
        </article>
        <article>
          <Palette size={32} />
          <h3>DRAFT_CALIBRATION</h3>
          <p>Custom modes for scripts, threads, and outlines provide industrial-grade content structure.</p>
        </article>
        <article>
          <Boxes size={32} />
          <h3>ARCHIVAL_PROTOCOL</h3>
          <p>Immutable onchain storage for verified drafts ensures transparency and accessibility.</p>
        </article>
      </section>

      <Archive items={gallery} onRefresh={() => refreshGallery()} />

      <footer className="footer">
        <span>&copy; 2026 {config.engine_name?.toUpperCase() || 'DRAFTZERO'}_SYSTEMS</span>
        <span>{CONTRACT_ADDRESS ? 'NETWORK_CONNECTED' : 'DISCONNECTED'}</span>
      </footer>
    </main>
  );
}
