# Sistem Pencernaan 3D Interaktif

Media pembelajaran sistem pencernaan untuk mahasiswa kedokteran. Model 3D interaktif (Three.js) dengan simulasi perjalanan makanan dari mulut sampai anus dalam 8 tahap, serta penjelasan komprehensif setiap organ.

## Fitur

- **Ilustrasi 2D** bergaya buku teks anatomi (SVG), dengan animasi tiap tahap, zoom/geser, dan mode fokus organ.
- **Model 3D** (sementara disembunyikan; aktifkan dengan `SHOW_3D = true` di `src/App.jsx`) 12 organ dan kelenjar aksesori (rongga mulut, kelenjar ludah, faring, esofagus, lambung, hati, kandung empedu, pankreas, duodenum, jejunum-ileum, usus besar, rektum-anus). Bisa diputar dan diperbesar. Klik organ untuk mode fokus: kamera zoom ke organ itu dan organ lain menjadi transparan (Esc atau klik area kosong untuk kembali).
- **Simulasi 8 tahap** dengan animasi: fase oral, deglutisi, peristaltik esofagus, pengadukan dan pengosongan lambung, sekresi empedu dan pankreas di duodenum, segmentasi dan absorpsi usus halus, absorpsi air dan gerakan massa kolon, serta defekasi.
- **Penjelasan tiap tahap**: proses, pencernaan kimia per makronutrien, regulasi saraf dan hormon, poin kunci.
- **Penjelasan tiap organ**: anatomi, histologi, vaskularisasi dan limfe, inervasi, fisiologi, korelasi klinis.
- **Ringkasan**: tabel pencernaan karbohidrat, protein, lemak, dan hormon gastrointestinal.
- Mode tembus pandang, label organ, kecepatan animasi, lanjut otomatis, pintasan keyboard (← → dan spasi), mode gelap/terang (tombol di panel, tersimpan di browser), tampilan responsif.

## Menjalankan

```bash
npm install
npm run dev      # server pengembangan
npm run build    # hasil produksi di folder dist/
npm run preview  # pratinjau hasil build
```

## Struktur

```
src/
  App.jsx                 tata letak, state, kontrol simulasi
  components/             Stage (pembungkus 3D), StepPanel, OrganDetail, Summary
  data/organs.js          materi organ
  data/steps.js           materi 8 tahap, tabel nutrien, hormon, rujukan
  two/                    ilustrasi SVG 2D dan animasinya
  three/                  scene Three.js prosedural (anatomi, animasi, label)
```

**Demo online:** https://iqram31.github.io/sistem-pencernaan-interaktif/

Model 3D bersifat skematik untuk pembelajaran. Materi disusun dari buku teks standar (Guyton & Hall, Ganong, Moore, Junqueira, Robbins); verifikasi dengan rujukan terkini untuk keputusan klinis.
