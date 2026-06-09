import { Copy, FileCode, ListChecks, Save, Zap } from 'lucide-react';
import { useState } from 'react';

export function OutputForge({ result, debug, onSave, saving, canSave }) {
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
          <span className="eyebrow">Draft Output</span>
          <h2>{hasOutput ? result.title : 'Output Forge'}</h2>
        </div>
        {result?.fallback && <span className="fallback-badge">Fallback</span>}
      </div>

      {hasOutput ? (
        <>
          <div className="output-body">{result.primary_output}</div>

          <div className="output-actions">
            <button type="button" className="text-btn" onClick={copyOutput}>
              <Copy size={17} />
              {copied ? 'COPIED' : 'COPY'}
            </button>
            <button type="button" className="text-btn" onClick={onSave} disabled={!canSave || saving}>
              <Save size={17} />
              {saving ? 'ARCHIVING...' : 'SAVE TO ARCHIVE'}
            </button>
          </div>

          <div className="result-grid">
            <div className="result-block">
              <h3><ListChecks size={18} /> STRUCTURE</h3>
              <ul>
                {(result.sections || []).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="result-block">
              <h3><Zap size={18} /> VARIANTS</h3>
              <ul>
                {(result.variants || []).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>

          <div className="tag-row">
            {(result.tags || []).map((tag) => <span key={tag}>{tag.toUpperCase()}</span>)}
          </div>
        </>
      ) : (
        <div className="empty-output">
          <FileCode size={48} />
          <p>Execute a draft to generate a high-fidelity artifact on GenLayer.</p>
        </div>
      )}

      <details className="debug-panel">
        <summary>SYSTEM_TRACE_LOG</summary>
        <pre>{JSON.stringify(debug, null, 2)}</pre>
      </details>
    </section>
  );
}
