import { RefreshCw } from 'lucide-react';

export function Archive({ items, onRefresh }) {
  return (
    <section className="gallery-panel">
      <div className="gallery-head">
        <div>
          <span className="eyebrow">Public gallery</span>
          <h2>Saved outputs</h2>
        </div>
        <button type="button" className="icon-btn" onClick={onRefresh} title="Refresh gallery">
          <RefreshCw size={17} />
        </button>
      </div>

      {items.length === 0 ? (
        <p className="gallery-empty">No saved gallery items yet. Generate something, then save the last result.</p>
      ) : (
        <div className="gallery-list">
          {items.map((item) => (
            <article key={`${item.id}-${item.title}`} className="gallery-item">
              <div>
                <span className="gallery-id">#{item.id}</span>
                <h3>{item.title}</h3>
                <p>{item.preview}</p>
              </div>
              <div className="gallery-meta">
                <span>{item.mode}</span>
                <span>{item.language}</span>
              </div>
              <div className="tag-row compact">
                {item.tags.map((tag) => <span key={tag}>#{tag}</span>)}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
