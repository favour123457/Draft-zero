import { Loader2, Wand2 } from 'lucide-react';
import { MODES } from '@/config/genlayer';

export function SignalForm({ form, setForm, disabled, onSubmit }) {
  const activeMode = MODES.find((mode) => mode.value === form.mode) || MODES[0];
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <section className="signal-console">
      <div className="panel-heading">
        <span>Prompt deck</span>
        <strong>{activeMode.hint}</strong>
      </div>

      <form className="signal-form" onSubmit={onSubmit}>
        <div className="mode-grid" role="radiogroup" aria-label="Content mode">
          {MODES.map((mode) => (
            <button
              key={mode.value}
              type="button"
              className={`mode-button ${form.mode === mode.value ? 'active' : ''}`}
              onClick={() => update('mode', mode.value)}
            >
              <span>{mode.label}</span>
              <small>{mode.hint}</small>
            </button>
          ))}
        </div>

        <label className="field span-2">
          <span>Topic or raw prompt</span>
          <textarea
            value={form.topic}
            onChange={(event) => update('topic', event.target.value)}
            placeholder="Example: launch thread for an AI browser extension that summarizes messy tabs into a daily workspace map"
            rows={6}
            maxLength={900}
          />
        </label>

        <label className="field">
          <span>Audience</span>
          <input
            value={form.audience}
            onChange={(event) => update('audience', event.target.value)}
            placeholder="solo founders, creators, DAO voters..."
            maxLength={120}
          />
        </label>

        <label className="field">
          <span>Tone</span>
          <input
            value={form.tone}
            onChange={(event) => update('tone', event.target.value)}
            placeholder="sharp, calm, contrarian, cinematic..."
            maxLength={120}
          />
        </label>

        <label className="field span-2">
          <span>Constraints</span>
          <input
            value={form.constraints}
            onChange={(event) => update('constraints', event.target.value)}
            placeholder="No hype. Include practical examples. Mention privacy. Keep CTA soft."
            maxLength={240}
          />
        </label>

        <label className="field seed-field">
          <span>Seed</span>
          <input
            value={form.seed}
            onChange={(event) => update('seed', event.target.value)}
            placeholder="0"
            maxLength={40}
          />
        </label>

        <button type="submit" className="signal-submit" disabled={disabled || !form.topic.trim()}>
          {disabled ? <Loader2 className="spin" size={18} /> : <Wand2 size={18} />}
          Shape content
        </button>
      </form>
    </section>
  );
}
