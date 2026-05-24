import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Boxes, Cpu, Palette, RadioTower } from 'lucide-react';
import { CONTRACT_ADDRESS } from '@/config/genlayer';
import { useSignalSmith } from '@/hooks/useSignalSmith';
import { useWallet } from '@/contexts/WalletContext';
import { Gallery } from '@/components/Gallery';
import { SignalForm } from '@/components/SignalForm';
import { ResultStudio } from '@/components/ResultStudio';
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
      <path d="M10 34 34 10" />
      <path d="M12 14h14M12 24h24M22 34h14" />
      <path d="M34 8v8h8M6 32v8h8" />
    </svg>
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
    generate,
    saveLastToGallery,
    refreshGallery,
    readLast,
    readDebug,
  } = useSignalSmith();
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialized && CONTRACT_ADDRESS) {
      void refreshGallery();
      void readLast();
      void readDebug();
    }
  }, [initialized, readDebug, readLast, refreshGallery]);

  const hasOutput = Boolean(result.primary_output);
  const contractStatus = CONTRACT_ADDRESS ? 'Contract ready' : 'Awaiting deployment';
  const signerLabel = walletType === 'metamask' ? 'Wallet signer' : 'Session signer';

  const stats = useMemo(() => [
    ['Mode', form.mode.replaceAll('_', ' ')],
    ['Signer', signerLabel],
    ['Gallery', `${gallery.length} shown`],
  ], [form.mode, gallery.length, signerLabel]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (form.topic.trim().length < 8) {
      setFormError('Give SignalSmith a clearer topic or prompt first.');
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
            <strong>SignalSmith</strong>
            <small>GenLayer creator studio</small>
          </span>
        </button>
        <WalletDock />
      </header>

      <section className="hero-band">
        <div className="hero-copy">
          <span className="eyebrow">Onchain generation lab</span>
          <h1>Shape creator assets, then pin the best ones to a public gallery.</h1>
          <p>
            SignalSmith turns a rough idea into structured scripts, threads, landing copy, outlines, or image prompt packs through a GenLayer intelligent contract.
          </p>
          <div className="status-line">
            <span className={CONTRACT_ADDRESS ? 'status-dot ready' : 'status-dot'} />
            {contractStatus}
          </div>
        </div>

        <div className="instrument-panel">
          <div className="dial-grid">
            {stats.map(([label, value]) => (
              <div key={label} className="dial">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="signal-card">
            <RadioTower size={28} />
            <div>
              <span className="eyebrow">Active account</span>
              <p>{account?.address || 'No signer'}</p>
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
        <SignalForm form={form} setForm={setForm} disabled={loading || !initialized} onSubmit={handleSubmit} />
        <ResultStudio result={result} debug={debug} saving={saving} canSave={hasOutput} onSave={handleSave} />
      </section>

      <section className="mechanics">
        <article>
          <Cpu size={26} />
          <h3>Generate</h3>
          <p>The contract asks validators for strict JSON that the frontend can render immediately.</p>
        </article>
        <article>
          <Palette size={26} />
          <h3>Shape</h3>
          <p>Modes tune the output for scripts, threads, outlines, landing pages, or image prompts.</p>
        </article>
        <article>
          <Boxes size={26} />
          <h3>Save</h3>
          <p>Any last output can be saved to the gallery for lightweight public browsing.</p>
        </article>
      </section>

      <Gallery items={gallery} onRefresh={() => refreshGallery()} />

      <footer className="footer">
        <span>SignalSmith</span>
        <span>{CONTRACT_ADDRESS ? 'StudioNet contract configured' : 'Set VITE_CONTRACT_ADDRESS after deployment'}</span>
      </footer>
    </main>
  );
}
