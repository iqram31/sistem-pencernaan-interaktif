import RichText from './RichText.jsx';
import { ORGANS, ORGAN_SECTIONS } from '../data/organs.js';
import { STEPS } from '../data/steps.js';

export default function OrganDetail({ id, onGoStep, onClose }) {
  const o = ORGANS[id];
  if (!o) return null;
  const relatedSteps = STEPS.map((s, i) => ({ ...s, i })).filter((s) => s.organ.includes(id));

  return (
    <article className="organ" aria-live="polite">
      <header className="organ-head">
        <span className="swatch lg" style={{ background: o.warna }} aria-hidden="true" />
        <div>
          <h2>{o.nama}</h2>
          <p className="latin">{o.latin}</p>
        </div>
        {onClose && (
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup penjelasan organ">×</button>
        )}
      </header>
      <p className="lead"><RichText text={o.ringkas} /></p>

      {relatedSteps.length > 0 && (
        <div className="related">
          <span>Terlibat pada tahap:</span>
          {relatedSteps.map((s) => (
            <button type="button" key={s.i} className="chip-btn" onClick={() => onGoStep(s.i)}>
              {s.i + 1}. {s.singkat}
            </button>
          ))}
        </div>
      )}

      {ORGAN_SECTIONS.map((sec, idx) => (
        <details key={sec.key} className="block" open={idx === 0 || sec.key === 'fisiologi'}>
          <summary>{sec.judul}</summary>
          <ul className="prose">
            {o[sec.key].map((t, i) => (
              <li key={i} className={t.startsWith('•') ? 'sub' : undefined}>
                <RichText text={t.replace(/^•\s*/, '')} />
              </li>
            ))}
          </ul>
        </details>
      ))}

      <details className="block" open>
        <summary>Korelasi klinis</summary>
        <div className="clin">
          {o.klinis.map((k) => (
            <section key={k.judul} className="clin-card">
              <h4>{k.judul}</h4>
              <p><RichText text={k.isi} /></p>
            </section>
          ))}
        </div>
      </details>
    </article>
  );
}
