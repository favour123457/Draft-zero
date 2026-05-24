import { Copy, Image, ListChecks, Save, Sparkles } from 'lucide-react';
import { useState } from 'react';

export function ResultStudio({ result, debug, onSave, saving, canSave }) {
  const [copied, setCopied] = useState(false);
  const hasOutput = Boolean(result?.primary_output);

  const copyOutput = async () => {
    if (!hasOutput) return;
    const text = [
      result.title,
      '',
      result.primary_output,
      '',
      result.cta ? `CTA: ${result.cta}` : '',
      result.tags?.length ? `Tags: ${result.tags.map((tag) => `#${tag}`).join(' ')}` : '',
    ].filter(Boolean).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section className="result-studio">
      <div className="studio-topline">
        <div>
          <span className="eyebrow">Generated artifact</span>
          <h2>{hasOutput ? result.title : 'Signal output appears here'}</h2>
        </div>
        {result?.fallback && <span className="fallback-badge">Fallback</span>}
      </div>

      {hasOutput ? (
        <>
          <div className="output-body">{result.primary_output}</div>

          <div className="output-actions">
            <button type="button" className="text-btn" onClick={copyOutput}>
              <Copy size={17} />
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="text-btn" onClick={onSave} disabled={!canSave || saving}>
              <Save size={17} />
              {saving ? 'Saving' : 'Save to gallery'}
            </button>
          </div>

          <div className="result-grid">
            <div className="result-block">
              <h3><ListChecks size={18} /> Sections</h3>
              <ul>
                {(result.sections || []).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="result-block">
              <h3><Sparkles size={18} /> Variants</h3>
              <ul>
                {(result.variants || []).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>

          <div className="tag-row">
            {(result.tags || []).map((tag) => <span key={tag}>#{tag}</span>)}
          </div>
        </>
      ) : (
        <div className="empty-output">
          <Image size={48} />
          <p>Pick a format, describe the idea, and the contract will generate a structured JSON artifact.</p>
        </div>
      )}

      <details className="debug-panel">
        <summary>Debug trace</summary>
        <pre>{JSON.stringify(debug, null, 2)}</pre>
      </details>
    </section>
  );
}
