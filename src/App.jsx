import { useCallback, useEffect, useRef, useState } from 'react';
import Stage from './components/Stage.jsx';
import StepPanel from './components/StepPanel.jsx';
import OrganDetail from './components/OrganDetail.jsx';
import Summary from './components/Summary.jsx';
import { ORGANS, ORGAN_ORDER } from './data/organs.js';
import { STEPS } from './data/steps.js';
import { steps as MOTION } from './three/motion.js';

const SPEEDS = [0.5, 1, 1.5, 2];
const LOOPS_PER_STEP = 2; // putar otomatis: pindah tahap setelah animasi berulang 2 kali

export default function App() {
  const [mode, setMode] = useState('jelajah'); // 'jelajah' | 'simulasi'
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [auto, setAuto] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [tab, setTab] = useState('tahap'); // 'tahap' | 'organ' | 'ringkasan'
  const [labels, setLabels] = useState(true);
  const [xray, setXray] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const panelRef = useRef(null);

  const sceneStep = mode === 'simulasi' ? step : null;

  const scrollPanelTop = () => panelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

  const goStep = useCallback((i) => {
    setMode('simulasi');
    setSelected(null); // lepas fokus organ agar kamera kembali ke framing tahap
    setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
    setTab('tahap');
    setPlaying(true);
    scrollPanelTop();
  }, []);

  const openOrgan = useCallback((id) => {
    setSelected(id);
    if (id) { setTab('organ'); scrollPanelTop(); }
  }, []);

  // Putar otomatis berdasarkan durasi loop animasi di scene.
  useEffect(() => {
    if (mode !== 'simulasi' || !auto || !playing) return undefined;
    if (step >= STEPS.length - 1) return undefined;
    const ms = (MOTION[step].duration * LOOPS_PER_STEP * 1000) / speed;
    const t = setTimeout(() => setStep((s) => s + 1), ms);
    return () => clearTimeout(t);
  }, [mode, auto, playing, step, speed]);

  // Pintasan keyboard: panah kiri/kanan untuk tahap, spasi untuk jeda.
  useEffect(() => {
    const onKey = (e) => {
      if (mode !== 'simulasi' || e.target.closest('input, select, textarea, button, summary')) return;
      if (e.key === 'ArrowRight') goStep(step + 1);
      else if (e.key === 'ArrowLeft') goStep(step - 1);
      else if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, step, goStep]);

  // Esc melepas fokus organ.
  useEffect(() => {
    if (!selected) return undefined;
    const onEsc = (e) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [selected]);

  const hint = selected
    ? hovered && hovered !== selected
      ? `Klik untuk pindah fokus ke ${ORGANS[hovered]?.nama ?? ''}`
      : 'Organ lain dibuat transparan. Klik area kosong atau tekan Esc untuk kembali ke tampilan penuh.'
    : hovered
    ? `Klik untuk fokus dan membaca penjelasan: ${ORGANS[hovered]?.nama ?? ''}`
    : mode === 'simulasi'
      ? 'Seret untuk memutar, gulir untuk memperbesar. Panah kiri/kanan berpindah tahap, spasi menjeda.'
      : 'Seret untuk memutar, gulir untuk memperbesar, klik organ untuk membaca penjelasannya.';

  return (
    <div className="app">
      <section className="stage" aria-label="Model 3D sistem pencernaan">
        <Stage
          step={sceneStep}
          playing={playing}
          speed={speed}
          selected={selected}
          labels={labels}
          xray={xray}
          resetSignal={resetSignal}
          onSelect={openOrgan}
          onHover={setHovered}
        />

        <div className="modebar" role="group" aria-label="Mode">
          <button type="button" aria-pressed={mode === 'jelajah'} onClick={() => { setMode('jelajah'); }}>Jelajahi</button>
          <button type="button" aria-pressed={mode === 'simulasi'} onClick={() => goStep(step)}>Simulasi</button>
        </div>

        <p className="hint">{hint}</p>

        {selected && (
          <div className="focusbar" role="status">
            <i className="swatch" style={{ background: ORGANS[selected].warna }} aria-hidden="true" />
            <span>Fokus: <b>{ORGANS[selected].nama}</b></span>
            <button type="button" onClick={() => setSelected(null)}>Tampilkan semua organ</button>
          </div>
        )}

        {mode === 'simulasi' && (
          <div className="player" role="group" aria-label="Kontrol simulasi">
            <ol className="timeline">
              {STEPS.map((s, i) => (
                <li key={s.singkat + i}>
                  <button
                    type="button"
                    aria-current={i === step ? 'step' : undefined}
                    className={i < step ? 'done' : undefined}
                    onClick={() => goStep(i)}
                    title={s.judul}
                  >
                    <b>{i + 1}</b><span>{s.singkat}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="controls">
              <button type="button" className="ctrl" onClick={() => goStep(step - 1)} disabled={step === 0} aria-label="Tahap sebelumnya">‹</button>
              <button type="button" className="ctrl primary" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Jeda animasi' : 'Putar animasi'}>
                {playing ? '❚❚' : '▶'}
              </button>
              <button type="button" className="ctrl" onClick={() => goStep(step + 1)} disabled={step === STEPS.length - 1} aria-label="Tahap berikutnya">›</button>
              <label className="speed">
                Kecepatan
                <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                  {SPEEDS.map((v) => <option key={v} value={v}>{String(v).replace('.', ',')}×</option>)}
                </select>
              </label>
              <label className="auto">
                <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
                Lanjut otomatis
              </label>
            </div>
          </div>
        )}
      </section>

      <aside className="panel" ref={panelRef}>
        <header className="intro">
          <h1>Sistem pencernaan</h1>
          <p>Ikuti perjalanan makanan dari mulut sampai anus. Putar model, klik organ untuk membaca anatomi, histologi, fisiologi dan korelasi klinisnya, atau jalankan simulasi tahap demi tahap.</p>
        </header>

        <div className="tabs" role="tablist" aria-label="Isi panel">
          {[
            ['tahap', 'Tahap'],
            ['organ', 'Organ'],
            ['ringkasan', 'Ringkasan'],
          ].map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>

        {tab === 'tahap' && (
          mode === 'simulasi' ? (
            <StepPanel index={step} onOrgan={openOrgan} />
          ) : (
            <div className="start">
              <p>Simulasi membagi proses pencernaan menjadi {STEPS.length} tahap. Setiap tahap menampilkan animasi di model 3D, penjelasan proses, pencernaan kimia, regulasi dan poin kunci.</p>
              <ol className="step-index">
                {STEPS.map((s, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => goStep(i)}>
                      <b>{i + 1}</b>
                      <span>{s.judul}<small>{s.durasi}</small></span>
                    </button>
                  </li>
                ))}
              </ol>
              <button type="button" className="btn primary" onClick={() => goStep(0)}>Mulai simulasi dari awal</button>
            </div>
          )
        )}

        {tab === 'organ' && (
          selected ? (
            <OrganDetail id={selected} onGoStep={goStep} onClose={() => setSelected(null)} />
          ) : (
            <div className="organ-index">
              <p className="small">Pilih organ di sini atau klik langsung pada model 3D.</p>
              <ul>
                {ORGAN_ORDER.map((id) => (
                  <li key={id}>
                    <button type="button" onClick={() => openOrgan(id)}>
                      <i className="swatch" style={{ background: ORGANS[id].warna }} aria-hidden="true" />
                      <span>{ORGANS[id].nama}<small>{ORGANS[id].latin}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        )}

        {tab === 'ringkasan' && <Summary />}

        <section className="view">
          <h2>Tampilan</h2>
          <label><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Nama organ</label>
          <label><input type="checkbox" checked={xray} onChange={(e) => setXray(e.target.checked)} /> Tembus pandang (lihat isi lumen)</label>
          <button type="button" className="btn" onClick={() => setResetSignal((n) => n + 1)}>Kembalikan sudut pandang</button>
        </section>

        <footer>
          Model 3D bersifat skematik untuk pembelajaran: posisi dan hubungan antarorgan dipertahankan, tetapi ukuran dan bentuk disederhanakan. Nilai fisiologis adalah kisaran umum pada orang dewasa sehat dan dapat berbeda antarsumber. Gunakan buku teks rujukan dan penilaian klinis untuk keputusan medis.
        </footer>
      </aside>
    </div>
  );
}
