import RichText from './RichText.jsx';
import { ORGANS } from '../data/organs.js';
import { STEPS } from '../data/steps.js';

export default function StepPanel({ index, onOrgan }) {
  const s = STEPS[index];
  return (
    <article className="step" aria-live="polite">
      <p className="eyebrow">Tahap {index + 1} dari {STEPS.length}</p>
      <h2>{s.judul}</h2>
      <dl className="facts">
        <div><dt>Durasi</dt><dd>{s.durasi}</dd></div>
        <div><dt>Wujud isi lumen</dt><dd>{s.wujud}</dd></div>
      </dl>
      <p className="lead"><RichText text={s.ringkasan} /></p>

      <div className="related">
        <span>Organ:</span>
        {s.organ.map((id) => (
          <button type="button" key={id} className="chip-btn" onClick={() => onOrgan(id)}>
            <i className="swatch" style={{ background: ORGANS[id].warna }} aria-hidden="true" />
            {ORGANS[id].nama}
          </button>
        ))}
      </div>

      <section className="block-static">
        <h3>Apa yang terjadi</h3>
        <ol className="prose steps-list">
          {s.proses.map((t, i) => <li key={i}><RichText text={t} /></li>)}
        </ol>
      </section>

      <section className="block-static">
        <h3>Pencernaan kimia dan absorpsi</h3>
        <dl className="chem">
          {s.kimia.map((k) => (
            <div key={k.zat}>
              <dt>{k.zat}</dt>
              <dd><RichText text={k.isi} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="block-static">
        <h3>Regulasi saraf dan hormon</h3>
        <ul className="prose">
          {s.regulasi.map((t, i) => <li key={i}><RichText text={t} /></li>)}
        </ul>
      </section>

      <aside className="keypoints">
        <h3>Poin kunci</h3>
        <ul>
          {s.kunci.map((t, i) => <li key={i}><RichText text={t} /></li>)}
        </ul>
      </aside>
    </article>
  );
}
