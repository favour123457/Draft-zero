import { Loader2, Zap } from 'lucide-react';
import { MODES } from '@/config/genlayer';

export function DraftForm({ form, setForm, disabled, onSubmit }) {
  const activeMode = MODES.find((mode) => mode.value === form.mode) || MODES[0];
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <section className="signal-console">
      <div className="panel-heading">
        <span>Draft Engine Console</span>
        <strong>{activeMode.hint}</strong>
      </div>

      <form className="signal-form" onSubmit={onSubmit}>
        <div className="mode-grid" role="radiogroup" aria-label="Draft mode">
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
          <span>Objective / Raw Prompt</span>
          <textarea
            value={form.topic}
            onChange={(event) => update('topic', event.target.value)}
            placeholder="Specify draft requirements..."
            rows={6}
            maxLength={900}
          />
        </label>

        <label className="field">
          <span>Target Audience</span>
          <input
            value={form.audience}
            onChange={(event) => update('audience', event.target.value)}
            placeholder="e.g. builders, devs..."
            maxLength={120}
          />
        </label>

        <label className="field">
          <span>Tone / Profile</span>
          <input
            value={form.tone}
            onChange={(event) => update('tone', event.target.value)}
            placeholder="e.g. industrial, sharp..."
            maxLength={120}
          />
        </label>

        <label className="field span-2">
          <span>Logic Constraints</span>
          <input
            value={form.constraints}
            onChange={(event) => update('constraints', event.target.value)}
            placeholder="e.g. max 5 points, no filler..."
            maxLength={240}
          />
        </label>

        <label className="field seed-field">
          <span>System Seed</span>
          <input
            value={form.seed}
            onChange={(event) => update('seed', event.target.value)}
            placeholder="0"
            maxLength={40}
          />
        </label>

        <button type="submit" className="signal-submit" disabled={disabled || !form.topic.trim()}>
          {disabled ? <Loader2 className="spin" size={18} /> : <Zap size={18} />}
          EXECUTE DRAFT
        </button>
      </form>
    </section>
  );
}
