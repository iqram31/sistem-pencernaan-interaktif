// Delapan tahap simulasi pencernaan. Indeks array = indeks setStep() di scene 3D.

export const STEPS = [
  {
    judul: 'Fase oral: mastikasi dan salivasi',
    singkat: 'Mulut',
    organ: ['mulut', 'kelenjar_ludah'],
    durasi: 'Sekitar 5 sampai 30 detik per suapan',
    wujud: 'Potongan makanan → bolus lembap',
    ringkasan:
      'Makanan dipecah secara mekanik oleh gigi dan lidah, dibasahi saliva, lalu dibentuk menjadi bolus yang licin dan siap ditelan. Pencernaan kimia karbohidrat dan lemak dimulai di sini.',
    proses: [
      '**Fase sefalik** sudah berjalan sebelum makanan masuk: melihat, mencium dan memikirkan makanan merangsang salivasi serta sekresi asam lambung dan enzim pankreas melalui n. vagus.',
      '**Mastikasi**: otot mastikasi (n. V3) menggerakkan mandibula; insisivus memotong, molar menggiling. Lidah dan m. buccinator terus mengembalikan makanan ke permukaan oklusal gigi.',
      '**Salivasi**: refleks dari reseptor kecap dan mekanoreseptor mulut ke nucleus salivatorius superior dan inferior meningkatkan aliran saliva hingga beberapa kali lipat dari laju istirahat; parotis menjadi kontributor terbesar saat makan.',
      '**Pembentukan bolus**: musin melumasi dan merekatkan partikel; lidah mengumpulkan makanan menjadi bolus di dorsumnya.',
      '**Fase oral menelan (volunter)**: ujung lidah menekan palatum durum, lalu gelombang tekanan lidah dari depan ke belakang mendorong bolus ke orofaring.',
    ],
    kimia: [
      { zat: 'Karbohidrat', isi: '**α-amilase saliva** memutus ikatan α-1,4 pati menjadi maltosa, maltotriosa dan α-limit dekstrin. Disakarida (sukrosa, laktosa) belum dicerna.' },
      { zat: 'Lemak', isi: '**Lipase lingual** mulai menghidrolisis trigliserida; aktivitasnya berlanjut di lambung karena tahan asam.' },
      { zat: 'Protein', isi: 'Belum ada pencernaan kimia; hanya pengecilan ukuran secara mekanik.' },
    ],
    regulasi: [
      'Sepenuhnya **saraf** (tidak hormonal): parasimpatis melalui n. VII dan n. IX, simpatis melalui ganglion cervicale superius.',
      'Refleks tak terkondisi (rasa, tekstur) dan terkondisi (penglihatan, bau, pikiran tentang makanan).',
    ],
    kunci: [
      'Saliva hipotonik karena duktus striata menyerap Na⁺ dan Cl⁻ tetapi relatif kedap air.',
      'Parasimpatis dan simpatis sama-sama merangsang salivasi.',
      'Pencernaan pati di mulut secara kuantitatif kecil; amilase pankreas yang paling berperan.',
    ],
  },
  {
    judul: 'Deglutisi: fase faringeal',
    singkat: 'Faring',
    organ: ['mulut', 'faring'],
    durasi: 'Kurang dari 1 detik',
    wujud: 'Bolus',
    ringkasan:
      'Refleks menelan yang involunter memindahkan bolus melewati persimpangan jalan napas dan jalan makanan. Seluruh urutan dikendalikan pusat menelan di batang otak, dengan napas dihentikan sesaat.',
    proses: [
      '**Pemicu**: bolus menyentuh reseptor di pilar tonsil, palatum molle, pangkal lidah dan dinding faring. Impuls aferen n. IX dan n. X menuju **nucleus tractus solitarius**.',
      '**Penutupan nasofaring**: palatum molle terangkat (m. levator veli palatini) dan menempel ke dinding posterior faring.',
      '**Elevasi laring**: otot suprahioid dan m. thyrohyoideus menarik os hyoideum dan laring ke atas dan depan, ke bawah pangkal lidah.',
      '**Proteksi jalan napas**: plica vokalis dan vestibularis menutup, **epiglotis melipat ke bawah** menutupi aditus laringis, dan napas berhenti (**apnea deglutisi**, umumnya diikuti ekspirasi untuk membersihkan sisa).',
      '**Pembukaan UES**: m. cricopharyngeus relaksasi; tarikan laring ke depan membuka sfingter secara mekanik.',
      '**Kontraksi faring**: konstriktor superior, medius dan inferior berkontraksi berurutan, mendorong bolus ke esofagus. UES lalu menutup kembali dengan tonus tinggi.',
    ],
    kimia: [
      { zat: 'Semua makronutrien', isi: 'Tidak ada pencernaan baru; amilase dan lipase lingual di dalam bolus tetap bekerja.' },
    ],
    regulasi: [
      '**Pusat menelan** di medula oblongata: nucleus tractus solitarius (aferen) dan nucleus ambiguus (eferen untuk otot rangka faring, laring dan esofagus atas).',
      'Pusat menelan menghambat pusat napas selama fase faringeal.',
    ],
    kunci: [
      'Adduksi plica vokalis adalah mekanisme proteksi jalan napas yang paling penting, bukan epiglotis.',
      'Semua otot faring dipersarafi n. X, kecuali m. stylopharyngeus (n. IX).',
      'Stroke batang otak atau hemisfer adalah penyebab tersering disfagia orofaringeal dan pneumonia aspirasi.',
    ],
  },
  {
    judul: 'Transport esofagus',
    singkat: 'Esofagus',
    organ: ['esofagus'],
    durasi: 'Sekitar 5 sampai 10 detik',
    wujud: 'Bolus',
    ringkasan:
      'Gelombang peristaltik primer membawa bolus sepanjang sekitar 25 cm menuju lambung. Sfingter esofagus bawah (LES) membuka lebih dulu, lalu menutup kembali untuk mencegah refluks.',
    proses: [
      '**Peristaltik primer** merupakan lanjutan refleks menelan: kontraksi sirkuler berjalan dari atas ke bawah, didahului relaksasi otot di depan bolus.',
      'Di 1/3 atas (otot rangka) gelombang dikendalikan langsung oleh urutan impuls dari nucleus ambiguus; di 1/3 bawah (otot polos) oleh **pleksus mienterik** di bawah pengaruh vagus (dorsal motor nucleus).',
      '**Relaksasi LES** dimulai segera setelah menelan, jauh sebelum bolus tiba, melalui neuron inhibitorik yang melepas **NO dan VIP**. Bersamaan dengan itu, fundus lambung melemas (**relaksasi reseptif**).',
      'Bila bolus tertinggal, distensi lokal memicu **peristaltik sekunder** tanpa perlu menelan ulang.',
      'Setelah bolus melewati kardia, LES kembali berkontraksi tonik. Crus kanan diafragma, sudut His dan segmen esofagus intraabdominal ikut menjaga penghalang antirefluks.',
    ],
    kimia: [
      { zat: 'Semua makronutrien', isi: 'Esofagus tidak menyekresi enzim dan tidak mengabsorpsi nutrien. Kelenjar submukosanya hanya menghasilkan mukus untuk lubrikasi dan HCO3⁻ untuk menetralkan sedikit refluks asam.' },
    ],
    regulasi: [
      'N. vagus (eksitasi melalui ACh, inhibisi melalui NO/VIP) dan sistem saraf enterik.',
      'Tonus LES meningkat oleh ACh dan gastrin; menurun oleh NO, VIP, progesteron, CCK, sekretin, lemak, cokelat, kafein, alkohol dan nikotin.',
    ],
    kunci: [
      'Akalasia: hilangnya neuron inhibitorik → LES tidak relaksasi dan tidak ada peristaltik → disfagia padat dan cair sejak awal.',
      'Esofagus distal adalah lokasi anastomosis portosistemik (v. gastrica sinistra ↔ v. azygos).',
      'Esofagus tidak memiliki serosa (kecuali segmen abdominal).',
    ],
  },
  {
    judul: 'Lambung: penyimpanan, pencampuran dan pengosongan',
    singkat: 'Lambung',
    organ: ['lambung'],
    durasi: 'Sekitar 2 sampai 4 jam',
    wujud: 'Bolus → kimus',
    ringkasan:
      'Lambung menampung makanan, mencampurnya dengan getah lambung (HCl, pepsin, lipase, faktor intrinsik, mukus) sampai menjadi kimus semi-cair, lalu mengalirkannya sedikit demi sedikit melewati pilorus sesuai kemampuan duodenum.',
    proses: [
      '**Relaksasi reseptif dan akomodasi**: fundus dan korpus proksimal melemas (refleks vagovagal, NO/VIP) sehingga lambung terisi hingga sekitar 1 sampai 1,5 L tanpa kenaikan tekanan berarti.',
      '**Sekresi getah lambung** sekitar 1,5 sampai 2,5 L/hari: **fase sefalik** (vagus) dan **fase gastrik** (distensi dan peptida merangsang gastrin) adalah yang terbesar.',
      '**Gelombang peristaltik** dari pacemaker di korpus (sekitar 3 kali/menit) makin kuat di antrum. Pilorus menutup lebih dulu saat gelombang tiba, sehingga isi antrum terlempar balik (**retropulsi**) dan tergiling (**triturasi**).',
      '**Pembentukan kimus**: makanan tercampur asam dan enzim menjadi cairan kental seperti bubur; partikel dikecilkan sampai sekitar 1 sampai 2 mm.',
      '**Pengosongan**: setiap gelombang antral meloloskan sejumlah kecil kimus (beberapa mL) melewati pilorus. Cairan keluar lebih cepat daripada makanan padat; lemak paling lambat.',
    ],
    kimia: [
      { zat: 'Protein', isi: '**Pepsinogen** dari chief cell diubah oleh HCl (pH < sekitar 3) menjadi **pepsin**, endopeptidase yang memotong protein menjadi polipeptida dan oligopeptida. Sekitar 10 sampai 20% pencernaan protein terjadi di lambung. HCl juga mendenaturasi protein.' },
      { zat: 'Lemak', isi: '**Lipase gaster** (dan lipase lingual) menghidrolisis sekitar 10 sampai 30% trigliserida. Pengadukan antrum mengemulsi lemak secara kasar.' },
      { zat: 'Karbohidrat', isi: 'Amilase saliva diinaktivasi saat asam meresap ke dalam bolus; tidak ada enzim karbohidrat dari lambung.' },
      { zat: 'Vitamin dan mineral', isi: '**Faktor intrinsik** disekresi sel parietal untuk B12. HCl membantu melarutkan dan mereduksi besi non-heme (Fe³⁺ → Fe²⁺). Lambung hampir tidak mengabsorpsi nutrien, kecuali alkohol dan sebagian obat lipofilik (misalnya aspirin).' },
    ],
    regulasi: [
      '**Stimulasi asam**: ACh (M3), **gastrin** (dari sel G antrum; dirangsang peptida, asam amino, distensi dan GRP vagal) dan **histamin** (H2, dari sel ECL).',
      '**Inhibisi asam**: **somatostatin** dari sel D saat pH antrum < sekitar 3; sekretin, GIP dan prostaglandin.',
      '**Pengosongan dihambat** oleh refleks enterogastrik dan hormon duodenum (CCK, sekretin, GIP) bila kimus kaya lemak, asam atau hiperosmolar memasuki duodenum.',
      '**Ghrelin** dari fundus meningkat saat lapar dan turun setelah makan.',
    ],
    kunci: [
      'Faktor intrinsik adalah satu-satunya produk lambung yang mutlak diperlukan untuk hidup.',
      'Pepsin tidak esensial; protease pankreas dapat mengambil alih seluruh pencernaan protein.',
      'Muntah berkepanjangan → kehilangan HCl → alkalosis metabolik hipokloremik hipokalemik.',
    ],
  },
  {
    judul: 'Duodenum: netralisasi dan pertemuan empedu serta getah pankreas',
    singkat: 'Duodenum',
    organ: ['duodenum', 'hati', 'kandung_empedu', 'pankreas'],
    durasi: 'Sekitar beberapa menit (pencampuran berlanjut ke jejunum)',
    wujud: 'Kimus asam → kimus netral bercampur empedu dan enzim',
    ringkasan:
      'Kimus asam memicu pelepasan sekretin dan CCK. Pankreas mengirim bikarbonat dan enzim, kandung empedu berkontraksi mengirim empedu, dan keduanya bermuara di papila duodeni mayor. Di sinilah fase pencernaan kimia terbesar dimulai.',
    proses: [
      '**Netralisasi**: asam di duodenum (pH < sekitar 4,5) merangsang **sel S** melepas **sekretin** → sel duktus pankreas dan kolangiosit menyekresi cairan kaya **HCO3⁻**; kelenjar Brunner menambah mukus alkali.',
      '**Kontraksi kandung empedu**: lemak dan asam amino merangsang **sel I** melepas **CCK** → kandung empedu berkontraksi dan sfingter Oddi relaksasi. Empedu mengalir melalui duktus sistikus → duktus koledokus.',
      '**Sekresi enzim pankreas**: CCK dan asetilkolin vagal merangsang sel asinar; getah pankreas mengalir melalui duktus Wirsung.',
      '**Pertemuan di ampula Vater**: duktus koledokus dan duktus pankreatikus mayor bermuara bersama di **papila duodeni mayor** (pars descendens, dinding posteromedial).',
      '**Aktivasi enzim**: **enteropeptidase** brush border mengubah tripsinogen menjadi tripsin, yang lalu mengaktifkan semua zimogen pankreas lainnya.',
      '**Emulsifikasi**: garam empedu memecah tetes lemak besar menjadi tetesan kecil dan kemudian membentuk misel.',
      '**Duodenal brake**: hormon dan refleks enterogastrik memperlambat pengosongan lambung sehingga beban kimus sesuai kapasitas netralisasi dan pencernaan.',
    ],
    kimia: [
      { zat: 'Karbohidrat', isi: '**Amilase pankreas** menghidrolisis sisa pati menjadi maltosa, maltotriosa dan α-limit dekstrin. Ini adalah tahap pencernaan pati terbesar.' },
      { zat: 'Protein', isi: 'Endopeptidase (**tripsin, kimotripsin, elastase**) dan eksopeptidase (**karboksipeptidase A dan B**) memecah polipeptida menjadi oligopeptida dan asam amino bebas. Protease pankreas juga memecah haptokorin sehingga B12 berpindah ke faktor intrinsik.' },
      { zat: 'Lemak', isi: '**Lipase pankreas** dengan **kolipase** menghidrolisis trigliserida menjadi 2-monogliserida dan asam lemak bebas. **Fosfolipase A2** dan **kolesterol esterase** mencerna fosfolipid dan ester kolesterol. Produk dikemas garam empedu menjadi **misel**.' },
      { zat: 'Mineral', isi: 'Duodenum adalah tempat utama absorpsi **besi** (DMT1, ferroportin, diatur hepsidin) dan **kalsium** (transport aktif bergantung kalsitriol).' },
    ],
    regulasi: [
      '**Sekretin** (sel S, rangsang asam): HCO3⁻ pankreas dan bilier ↑, sekresi asam lambung ↓.',
      '**CCK** (sel I, rangsang lemak dan protein): kontraksi kandung empedu, relaksasi sfingter Oddi, enzim pankreas ↑, pengosongan lambung ↓, rasa kenyang.',
      '**GIP** (sel K, rangsang glukosa dan lemak): pelepasan insulin bergantung glukosa (inkretin).',
      'Fase intestinal sekresi pankreas menyumbang sekitar 70 sampai 80% total sekresi.',
    ],
    kunci: [
      'Papila duodeni mayor menandai batas foregut (trunkus coeliacus) dan midgut (a. mesenterica superior).',
      'Batu di ampula dapat menyebabkan ikterus obstruktif sekaligus pankreatitis akut.',
      'Defisiensi lipase pankreas atau garam empedu → steatorea dan defisiensi vitamin A, D, E, K.',
    ],
  },
  {
    judul: 'Jejunum dan ileum: pencernaan akhir dan absorpsi',
    singkat: 'Usus halus',
    organ: ['usus_halus'],
    durasi: 'Sekitar 3 sampai 5 jam',
    wujud: 'Kimus cair → sisa cair kaya serat',
    ringkasan:
      'Enzim brush border menyelesaikan pencernaan menjadi monosakarida, asam amino dan di/tripeptida yang diserap ke darah portal, sedangkan lemak dikemas menjadi kilomikron yang masuk ke limfe. Ileum terminal menyerap vitamin B12 dan garam empedu.',
    proses: [
      '**Segmentasi**: kontraksi cincin bergantian mencampur kimus dengan enzim dan terus memperbarui lapisan yang menyentuh mukosa.',
      '**Peristaltik**: refleks peristaltik (kontraksi di belakang, relaksasi di depan) mendorong kimus perlahan ke distal.',
      '**Pencernaan membran (brush border)** oleh disakaridase dan peptidase yang menempel di mikrovili enterosit.',
      '**Absorpsi** melalui epitel vilus: nutrien larut air masuk kapiler menuju **v. porta**; kilomikron masuk **lakteal** menuju duktus torasikus.',
      '**Ileal brake**: nutrien yang sampai ke ileum merangsang sel L melepas **PYY dan GLP-1** untuk memperlambat motilitas proksimal.',
      'Di antara waktu makan, **migrating motor complex** (siklus sekitar 90 sampai 120 menit) menyapu sisa isi dan bakteri ke kolon.',
    ],
    kimia: [
      { zat: 'Karbohidrat', isi: '**Maltase-glukoamilase**, **sukrase-isomaltase** dan **laktase** menghasilkan glukosa, galaktosa dan fruktosa. Glukosa dan galaktosa masuk melalui **SGLT1** (bersama Na⁺), fruktosa melalui **GLUT5**; semua keluar melalui **GLUT2**.' },
      { zat: 'Protein', isi: '**Aminopeptidase** dan **dipeptidase** brush border menghasilkan asam amino (transporter bergantung Na⁺) serta di/tripeptida (**PepT1**, bersama H⁺) yang dipecah lebih lanjut di dalam enterosit. Asam amino keluar ke darah portal.' },
      { zat: 'Lemak', isi: 'Misel melepas asam lemak dan 2-monogliserida yang masuk ke enterosit; trigliserida disintesis ulang di RE halus, dikemas dengan **apoB-48** menjadi **kilomikron**, lalu masuk ke **lakteal**. Asam lemak rantai pendek dan sedang langsung ke darah portal.' },
      { zat: 'Vitamin, garam empedu, air', isi: 'Vitamin larut lemak (A, D, E, K) ikut misel. **Ileum terminal**: kompleks B12-faktor intrinsik (cubilin) dan garam empedu (ASBT, sekitar 95% direabsorpsi). Usus halus menyerap sekitar 6,5 sampai 7,5 L air per hari, mengikuti absorpsi Na⁺ dan nutrien.' },
    ],
    regulasi: [
      '**Sistem saraf enterik** dominan; vagus meningkatkan dan simpatis menurunkan motilitas.',
      '**Serotonin (5-HT)** dari sel enterokromafin memicu refleks peristaltik dan sekresi.',
      '**Motilin** memicu MMC saat puasa; makan menghentikan MMC dan memunculkan pola segmentasi.',
      '**PYY dan GLP-1** (sel L ileum): ileal brake, rasa kenyang, dan efek inkretin (GLP-1).',
    ],
    kunci: [
      'Hanya monosakarida yang dapat diserap; defisiensi laktase menimbulkan diare osmotik dan kembung.',
      'Kilomikron melewati limfe sehingga lemak diet tidak melalui hati lebih dulu.',
      'Reseksi atau penyakit ileum terminal (misalnya Crohn) → defisiensi B12, diare garam empedu, batu empedu dan batu oksalat ginjal.',
    ],
  },
  {
    judul: 'Usus besar: absorpsi air, fermentasi dan pembentukan feses',
    singkat: 'Usus besar',
    organ: ['usus_besar'],
    durasi: 'Sekitar 10 jam sampai beberapa hari (rata-rata 1 sampai 2 hari)',
    wujud: 'Sisa cair → feses semi-padat',
    ringkasan:
      'Sisa yang tidak tercerna melewati katup ileosekal masuk sekum. Kolon menyerap sebagian besar air dan Na⁺ yang tersisa, mikrobiota memfermentasi serat, dan isi perlahan dipadatkan menjadi feses lalu didorong ke rektum oleh gerakan massa.',
    proses: [
      '**Katup ileosekal** membuka saat distensi ileum dan refleks gastroileal setelah makan, serta menutup bila sekum teregang, sehingga refluks bakteri kolon ke ileum terbatas.',
      '**Kontraksi haustra** mengaduk isi secara lambat dan memaparkannya ke mukosa untuk absorpsi; isi bergerak dari kolon asendens → transversum → desendens → sigmoid.',
      '**Absorpsi air dan elektrolit**: dari sekitar 1 sampai 1,5 L isi ileum per hari, hanya sekitar 100 sampai 200 mL air yang keluar bersama feses.',
      '**Fermentasi** oleh mikrobiota menghasilkan asam lemak rantai pendek dan gas.',
      '**Gerakan massa** 1 sampai 3 kali per hari (sering dipicu **refleks gastrokolik** setelah makan) mendorong isi dari kolon transversum ke sigmoid dan rektum.',
    ],
    kimia: [
      { zat: 'Serat dan karbohidrat tak tercerna', isi: 'Difermentasi bakteri anaerob menjadi **asetat, propionat dan butirat** (SCFA), serta gas H2, CO2 dan CH4. Butirat adalah sumber energi utama kolonosit; SCFA juga mendorong absorpsi Na⁺ dan air.' },
      { zat: 'Air dan elektrolit', isi: 'Absorpsi Na⁺ melalui **ENaC** (ditingkatkan aldosteron), penukar Na⁺/H⁺ dan Cl⁻/HCO3⁻; **sekresi K⁺ dan HCO3⁻**.' },
      { zat: 'Vitamin', isi: 'Bakteri mensintesis **vitamin K2**, biotin dan sebagian folat.' },
      { zat: 'Pigmen dan asam empedu', isi: 'Bilirubin → urobilinogen → **sterkobilin** (warna cokelat feses). Asam empedu primer yang lolos dari ileum diubah menjadi asam empedu sekunder.' },
    ],
    regulasi: [
      '**Midgut** (sampai sekitar 2/3 kolon transversum): vagus. **Hindgut**: **nn. splanchnici pelvici (S2 sampai S4)**.',
      '**Refleks gastrokolik** (melalui sistem saraf enterik dan otonom, dibantu gastrin dan CCK) memicu gerakan massa setelah makan.',
      '**Aldosteron** meningkatkan absorpsi Na⁺ dan sekresi K⁺ di kolon distal.',
    ],
    kunci: [
      'Diare berat → hipokalemia dan asidosis metabolik anion gap normal (kehilangan K⁺ dan HCO3⁻).',
      'Antibiotik spektrum luas dapat mengganggu mikrobiota (C. difficile) dan menurunkan sintesis vitamin K.',
      'Nyeri apendisitis berpindah dari periumbilikal (viseral) ke titik McBurney (somatik).',
    ],
  },
  {
    judul: 'Rektum dan defekasi',
    singkat: 'Rektum',
    organ: ['rektum_anus', 'usus_besar'],
    durasi: 'Refleks dalam hitungan detik sampai menit; frekuensi normal 3 kali/minggu sampai 3 kali/hari',
    wujud: 'Feses',
    ringkasan:
      'Feses yang masuk rektum meregangkan dindingnya, memicu refleks inhibisi rektoanal dan keinginan defekasi. Defekasi terjadi bila sfingter eksternus dan m. puborectalis direlaksasikan secara volunter bersamaan dengan refleks defekasi parasimpatis dan peningkatan tekanan intraabdomen.',
    proses: [
      '**Pengisian rektum** oleh gerakan massa meregangkan dinding ampulla recti; mekanoreseptor mengirim sinyal melalui nn. splanchnici pelvici ke medula spinalis sakral dan korteks (sensasi ingin BAB).',
      '**Refleks inhibisi rektoanal (RAIR)**: sfingter ani internus relaksasi melalui pleksus mienterik; isi turun sedikit ke kanal anal atas dan anoderm membedakan gas, cair atau padat (**sampling**).',
      '**Bila ditunda**: sfingter eksternus dan puborectalis berkontraksi secara volunter; rektum berakomodasi dan keinginan mereda.',
      '**Bila dilakukan**: refleks defekasi parasimpatis (S2 sampai S4) memperkuat kontraksi kolon desendens, sigmoid dan rektum; sfingter eksternus dan **puborectalis relaksasi** sehingga **sudut anorektal melurus**; **manuver Valsalva** meningkatkan tekanan intraabdomen; feses dikeluarkan.',
      'Setelah evakuasi, sfingter eksternus berkontraksi sesaat (closing reflex) dan tonus sfingter internus pulih.',
    ],
    kimia: [
      { zat: 'Komposisi feses', isi: 'Sekitar 75% air dan 25% padatan. Padatan terdiri dari bakteri (bagian terbesar), serat yang tidak tercerna, sel epitel yang terlepas, lemak, garam anorganik, mukus, dan pigmen (sterkobilin). Rektum hampir tidak menyerap nutrien, tetapi obat supositoria dapat diserap di sini.' },
    ],
    regulasi: [
      '**Viseral di atas linea pectinata** (peka regangan) dan **somatik di bawahnya** (n. pudendus, peka nyeri).',
      '**Refleks spinal sakral** (S2 sampai S4), dimodulasi pusat di pons dan korteks frontal (kontrol volunter).',
      '**Sfingter internus** involunter (otot polos, menjaga sebagian besar tonus istirahat); **sfingter eksternus dan puborectalis** volunter (otot rangka, n. pudendus).',
    ],
    kunci: [
      'Linea pectinata membagi suplai vena (portal vs sistemik), limfe (iliaka interna vs inguinal superfisial) dan saraf (viseral vs somatik).',
      'Hemoroid interna tidak nyeri; hemoroid eksterna trombosis dan fisura ani sangat nyeri.',
      'RAIR tidak ada pada penyakit Hirschsprung.',
    ],
  },
];

// Ringkasan pencernaan makronutrien (tab "Ringkasan").
export const NUTRIEN = [
  {
    zat: 'Karbohidrat',
    tahap: [
      ['Mulut', 'α-amilase saliva', 'Pati → maltosa, maltotriosa, α-limit dekstrin'],
      ['Duodenum (lumen)', 'α-amilase pankreas', 'Sisa pati → oligosakarida (tahap terbesar)'],
      ['Brush border jejunum', 'Maltase-glukoamilase, sukrase-isomaltase, laktase, trehalase', 'Oligo- dan disakarida → glukosa, galaktosa, fruktosa'],
    ],
    absorpsi: 'Glukosa dan galaktosa: SGLT1 (Na⁺) di apikal. Fruktosa: GLUT5. Semuanya keluar melalui GLUT2 → v. porta → hati.',
  },
  {
    zat: 'Protein',
    tahap: [
      ['Lambung', 'Pepsin (dari pepsinogen, diaktifkan HCl)', 'Protein → polipeptida (10 sampai 20%)'],
      ['Duodenum (lumen)', 'Tripsin, kimotripsin, elastase, karboksipeptidase A dan B', 'Polipeptida → oligopeptida dan asam amino'],
      ['Brush border dan sitosol enterosit', 'Aminopeptidase, dipeptidase, peptidase sitosol', 'Oligopeptida → asam amino, di/tripeptida → asam amino'],
    ],
    absorpsi: 'Asam amino: transporter bergantung Na⁺ (dan sebagian independen). Di/tripeptida: PepT1 (H⁺). Keluar sebagai asam amino → v. porta → hati.',
  },
  {
    zat: 'Lemak',
    tahap: [
      ['Mulut dan lambung', 'Lipase lingual, lipase gaster', 'Trigliserida → digliserida dan asam lemak (10 sampai 30%)'],
      ['Duodenum (lumen)', 'Garam empedu (emulsifikasi), lipase pankreas + kolipase, fosfolipase A2, kolesterol esterase', 'Trigliserida → 2-monogliserida + 2 asam lemak; dikemas dalam misel'],
      ['Enterosit (RE halus)', 'Re-esterifikasi, apoB-48', 'Trigliserida baru → kilomikron'],
    ],
    absorpsi: 'Kilomikron → lakteal → duktus torasikus → v. subclavia sinistra (melewati hati pada awalnya). Asam lemak rantai pendek dan sedang → v. porta.',
  },
];

// Hormon gastrointestinal utama.
export const HORMON = [
  { nama: 'Gastrin', sel: 'Sel G (antrum, duodenum)', stimulus: 'Peptida dan asam amino, distensi lambung, vagus (GRP)', aksi: 'Sekresi HCl ↑ (terutama melalui histamin sel ECL), pertumbuhan mukosa lambung', inhibisi: 'pH antrum < sekitar 3 (somatostatin)' },
  { nama: 'Sekretin', sel: 'Sel S (duodenum)', stimulus: 'Asam di duodenum (pH < sekitar 4,5), asam lemak', aksi: 'HCO3⁻ pankreas dan bilier ↑, sekresi asam dan pengosongan lambung ↓', inhibisi: 'Netralisasi asam duodenum' },
  { nama: 'Kolesistokinin (CCK)', sel: 'Sel I (duodenum, jejunum)', stimulus: 'Asam lemak, monogliserida, peptida dan asam amino', aksi: 'Kontraksi kandung empedu, relaksasi sfingter Oddi, enzim pankreas ↑, pengosongan lambung ↓, rasa kenyang', inhibisi: 'Berkurangnya lemak dan protein di lumen' },
  { nama: 'GIP', sel: 'Sel K (duodenum, jejunum)', stimulus: 'Glukosa, asam lemak, asam amino', aksi: 'Insulin ↑ bergantung glukosa (inkretin), sedikit menghambat asam lambung', inhibisi: 'Penurunan nutrien' },
  { nama: 'GLP-1', sel: 'Sel L (ileum, kolon)', stimulus: 'Nutrien (glukosa, lemak) di usus distal', aksi: 'Inkretin, glukagon ↓, pengosongan lambung ↓, rasa kenyang (dasar terapi agonis GLP-1)', inhibisi: 'Didegradasi cepat oleh DPP-4' },
  { nama: 'Peptida YY (PYY)', sel: 'Sel L (ileum, kolon)', stimulus: 'Lemak dan nutrien di ileum dan kolon', aksi: 'Ileal brake: pengosongan lambung, sekresi pankreas dan motilitas ↓; rasa kenyang', inhibisi: 'Puasa' },
  { nama: 'Motilin', sel: 'Sel M (duodenum, jejunum)', stimulus: 'Puasa (siklik, sekitar setiap 90 sampai 120 menit)', aksi: 'Memicu fase III migrating motor complex', inhibisi: 'Makan' },
  { nama: 'Somatostatin', sel: 'Sel D (lambung, duodenum, pulau pankreas)', stimulus: 'Asam di lumen, lemak', aksi: 'Menghambat hampir semua hormon dan sekresi saluran cerna (gastrin, HCl, enzim pankreas, insulin, glukagon)', inhibisi: 'Vagus' },
  { nama: 'Ghrelin', sel: 'Sel X/A (fundus lambung)', stimulus: 'Puasa, lambung kosong', aksi: 'Rasa lapar ↑, pelepasan hormon pertumbuhan ↑', inhibisi: 'Makan' },
];

export const REFERENSI = [
  'Hall JE, Hall ME. Guyton and Hall Textbook of Medical Physiology. Edisi 14. Elsevier.',
  'Barrett KE, dkk. Ganong\'s Review of Medical Physiology. Edisi 26. McGraw-Hill.',
  'Barrett KE. Gastrointestinal Physiology (Lange). Edisi 2. McGraw-Hill.',
  'Moore KL, Dalley AF, Agur AMR. Clinically Oriented Anatomy. Edisi 9. Wolters Kluwer.',
  'Mescher AL. Junqueira\'s Basic Histology: Text and Atlas. Edisi 16. McGraw-Hill.',
  'Kumar V, Abbas AK, Aster JC. Robbins and Cotran Pathologic Basis of Disease. Edisi 10. Elsevier.',
];
