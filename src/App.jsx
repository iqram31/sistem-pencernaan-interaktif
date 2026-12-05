import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Digestive2D from './two/Digestive2D.jsx';
import StepPanel from './components/StepPanel.jsx';
import OrganDetail from './components/OrganDetail.jsx';
import Summary from './components/Summary.jsx';
import { ORGANS, ORGAN_ORDER } from './data/organs.js';
import { STEPS } from './data/steps.js';
// Durasi loop animasi (ms) dari ilustrasi 2D; tidak mengimpor modul 3D agar Three.js tetap terpisah.
import { STEPS as LOOPS_2D } from './two/geometry2d.js';

// Mode 3D disembunyikan sementara. Ubah ke true untuk memunculkan pilihan 2D/3D lagi.
const SHOW_3D = false;
// Modul 3D (Three.js) dimuat terpisah hanya bila mode 3D dipakai.
const Stage3D = lazy(() => import('./components/Stage.jsx'));

const REDUCED_MOTION = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || systemTheme());
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('tema', theme); } catch { /* penyimpanan tidak tersedia */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark';
  return (
    <button type="button" className="theme-toggle" onClick={onToggle}
      aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'} title={dark ? 'Mode terang' : 'Mode gelap'}>
      {dark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
      )}
      <span>{dark ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}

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
  const [view, setView] = useState('2d'); // '2d' | '3d'
  const [theme, toggleTheme] = useTheme();
  const activeView = SHOW_3D ? view : '2d';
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
    const ms = (LOOPS_2D[step].duration * LOOPS_PER_STEP) / speed;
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
      ? (activeView === '3d' ? 'Seret untuk memutar' : 'Seret untuk menggeser') + ', gulir untuk memperbesar. Panah kiri/kanan berpindah tahap, spasi menjeda.'
      : (activeView === '3d' ? 'Seret untuk memutar' : 'Seret untuk menggeser') + ', gulir untuk memperbesar, klik organ untuk membaca penjelasannya.';

  return (
    <div className="app">
      <section className={`stage${mode === 'simulasi' ? ' is-sim' : ''}`} aria-label={activeView === '3d' ? 'Model 3D sistem pencernaan' : 'Ilustrasi 2D sistem pencernaan'}>
        {activeView === '3d' ? (
          <Suspense fallback={<p className="load">Menyiapkan model 3D…</p>}>
            <Stage3D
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
          </Suspense>
        ) : (
          <Digestive2D
            step={sceneStep}
            playing={playing}
            speed={speed}
            selected={selected}
            labels={labels}
            xray={xray}
            resetSignal={resetSignal}
            reducedMotion={REDUCED_MOTION}
            onSelect={openOrgan}
            onHover={setHovered}
          />
        )}

        <div className="topbar">
          <div className="modebar" role="group" aria-label="Mode">
            <button type="button" aria-pressed={mode === 'jelajah'} onClick={() => { setMode('jelajah'); }}>Jelajahi</button>
            <button type="button" aria-pressed={mode === 'simulasi'} onClick={() => goStep(step)}>Simulasi</button>
          </div>
          {SHOW_3D && (
            <div className="modebar" role="group" aria-label="Tampilan model">
              <button type="button" aria-pressed={view === '2d'} onClick={() => setView('2d')}>2D</button>
              <button type="button" aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D</button>
            </div>
          )}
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
          <div className="intro-top">
            <h1>Sistem pencernaan</h1>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
          <p>Ikuti perjalanan makanan dari mulut sampai anus. Klik organ pada ilustrasi untuk membaca anatomi, histologi, fisiologi dan korelasi klinisnya, atau jalankan simulasi tahap demi tahap.</p>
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
              <p>Simulasi membagi proses pencernaan menjadi {STEPS.length} tahap. Setiap tahap menampilkan animasi pada ilustrasi, penjelasan proses, pencernaan kimia, regulasi dan poin kunci.</p>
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
          Ilustrasi bersifat skematik untuk pembelajaran: posisi dan hubungan antarorgan dipertahankan, tetapi ukuran dan bentuk disederhanakan. Nilai fisiologis adalah kisaran umum pada orang dewasa sehat dan dapat berbeda antarsumber. Gunakan buku teks rujukan dan penilaian klinis untuk keputusan medis.
        </footer>
      </aside>
    </div>
  );
}
