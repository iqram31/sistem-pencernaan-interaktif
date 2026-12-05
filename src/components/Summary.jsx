import { NUTRIEN, HORMON, REFERENSI } from '../data/steps.js';

export default function Summary() {
  return (
    <article className="summary">
      <h2>Ringkasan pencernaan makronutrien</h2>
      <p className="small">Urutan enzim dari proksimal ke distal, beserta produk dan jalur absorpsinya.</p>
      {NUTRIEN.map((n) => (
        <section key={n.zat} className="block-static">
          <h3>{n.zat}</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Lokasi</th><th scope="col">Enzim atau agen</th><th scope="col">Hasil</th></tr></thead>
              <tbody>
                {n.tahap.map((r) => (
                  <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th scope="row" key={i}>{c}</th> : <td key={i}>{c}</td>))}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="absorb"><strong>Absorpsi:</strong> {n.absorpsi}</p>
        </section>
      ))}

      <h2 className="mt">Hormon gastrointestinal</h2>
      <div className="hormones">
        {HORMON.map((h) => (
          <section key={h.nama} className="hormone">
            <h3>{h.nama}</h3>
            <dl>
              <dt>Sel penghasil</dt><dd>{h.sel}</dd>
              <dt>Stimulus</dt><dd>{h.stimulus}</dd>
              <dt>Aksi utama</dt><dd>{h.aksi}</dd>
              <dt>Dihambat oleh</dt><dd>{h.inhibisi}</dd>
            </dl>
          </section>
        ))}
      </div>

      <h2 className="mt">Bacaan rujukan</h2>
      <ul className="refs">
        {REFERENSI.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </article>
  );
}
