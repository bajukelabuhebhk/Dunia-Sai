/* Peta Wilayah: Lembah Sungai Ilmu (6 Bandar + 5 Laluan) — Safe-Zone Teaser & Kad DSKP. */
(() => {
  'use strict';
  const { L, tx, esc } = HS;
  let sel = null;

  function buildPlaces() {
    const st = HS.st(), D = HS.D, F = st.f || {}, full = HS.full(), uji = HS.uji();
    const mut = new Set(HS.mutiara());
    return {
      'bandar-1': {
        em: '🏡', art: 'watak/buaya.webp', x: 74, y: 248, fasa: 0,
        nama: L('Kampung Tepi Sungai', 'Riverside Village'),
        tema: L('Terapung, tenggelam & 7 Makmal Mini Sains', 'Float, sink & 7 Mini Science Labs'),
        kssr: L('KSSR Thn 3 · 7.1 Ketumpatan', 'KSSR Yr 3 · Density'),
        kp27: L('KP2027 Thn 1 · Indahnya Alam', 'KP2027 Yr 1 · Nature'),
        boss: L('Bos: Sang Buaya Empangan', 'Boss: Dam Crocodile'),
        keHref: 'index.html#main', buka: () => true, siap: () => !!F.buaya, mutiara: 1,
      },
      'laluan-1': {
        em: '🧭', art: 'watak/kabus.webp', route: true, fasa: 1,
        nama: L('Laluan Kompas', 'Compass Trail'),
        tema: L('Puzzle maze kompas dalam kabus & 3 kambing Pak Cik Musa', 'Compass maze in the fog & Uncle Musa\'s 3 goats'),
        kssr: L('KSSR Thn 1–3 · Arah & Magnet', 'KSSR Yr 1–3 · Directions & Magnets'),
        kp27: L('KP2027 · Jendela Dunia', 'KP2027 · World Window'),
        boss: L('Bos: Si Kabus Kelabu', 'Boss: Grey Mist'),
        keSpa: 'laluan-1', buka: () => (full && !!F.buaya) || uji, siap: () => !!D.f['laluan-1:siap'],
      },
      'bandar-2': {
        em: '🧲', art: 'watak/kumbang.webp', x: 160, y: 222, fasa: 1,
        nama: L('Pekan Bukit Besi', 'Iron Hill Town'),
        tema: L('Baiki 3 litar lampu pekan & Kren Magnet Pak Ali', 'Fix 3 town lamp circuits & Uncle Ali\'s Magnet Crane'),
        kssr: L('KSSR Thn 1–2 · Magnet & Litar Elektrik', 'KSSR Yr 1–2 · Magnets & Circuits'),
        kp27: L('KP2027 · Teknologi & Tenaga', 'KP2027 · Tech & Energy'),
        boss: L('Bos: Sang Kumbang Besi', 'Boss: Iron Beetle'),
        keSpa: 'bandar-2', buka: () => (full && !!D.f['laluan-1:siap']) || uji, siap: () => mut.has(2), mutiara: 2,
      },
      'laluan-2': {
        em: '🪨', route: true, fasa: 2,
        nama: L('Gua Batu Tolak', 'Boulder Cave'),
        tema: L('Puzzle tolak bongkah batu atas plat tekanan (daya tolak & tarik)', 'Push boulders onto pressure plates (push & pull forces)'),
        kssr: L('KSSR Thn 4 · Daya & Geseran', 'KSSR Yr 4 · Force & Friction'),
        kp27: L('KP2027 · Dunia Fizikal', 'KP2027 · Physical World'),
        boss: L('Intipan Bos: Batu Sengkang', 'Boss Teaser: Stone Blocker'),
      },
      'bandar-3': {
        em: '🌿', x: 252, y: 246, fasa: 2,
        nama: L('Rimba Hijau', 'Green Forest'),
        tema: L('Fotosintesis, kitaran hidup & siratan makanan rimba', 'Photosynthesis, life cycles & rainforest food webs'),
        kssr: L('KSSR Thn 3–5 · Tumbuhan & Haiwan', 'KSSR Yr 3–5 · Plants & Animals'),
        kp27: L('KP2027 · Hidupan & Habitat', 'KP2027 · Living Things'),
        boss: L('Intipan Bos: Akar Pencuri Cahaya', 'Boss Teaser: Light-Stealing Roots'),
        mutiara: 3,
      },
      'laluan-3': {
        em: '🛷', route: true, fasa: 3,
        nama: L('Lembah Lumpur Licin', 'Slippery Mud Valley'),
        tema: L('Puzzle gelongsor geseran permukaan (lumpur, pasir & papan)', 'Surface friction sliding puzzle (mud, sand & wood)'),
        kssr: L('KSSR Thn 4 · Geseran Permukaan', 'KSSR Yr 4 · Surface Friction'),
        kp27: L('KP2027 · Sifat Bahan', 'KP2027 · Material Properties'),
        boss: L('Intipan Bos: Sang Selut', 'Boss Teaser: Mud Spirit'),
      },
      'bandar-4': {
        em: '🔦', x: 296, y: 160, fasa: 3,
        nama: L('Pelabuhan Cahaya', 'Harbour of Light'),
        tema: L('Cahaya lurus, bayang-bayang, pantulan cermin & pembiasan kanta', 'Straight light, shadows, mirrors & lenses'),
        kssr: L('KSSR Thn 4 · 5.1 Sifat Cahaya', 'KSSR Yr 4 · Properties of Light'),
        kp27: L('KP2027 · Cahaya & Warna', 'KP2027 · Light & Colour'),
        boss: L('Intipan Bos: Kurita Bayang', 'Boss Teaser: Shadow Octopus'),
        mutiara: 4,
      },
      'laluan-4': {
        em: '🪞', route: true, fasa: 4,
        nama: L('Menara Cermin', 'Mirror Tower'),
        tema: L('Puzzle halakan pancaran cahaya dengan cermin sudut tepat', 'Aim light beams with angled mirrors'),
        kssr: L('KSSR Thn 4 · 5.2 Pantulan Cahaya', 'KSSR Yr 4 · Light Reflection'),
        kp27: L('KP2027 · Optik Asas', 'KP2027 · Basic Optics'),
        boss: L('Intipan Bos: Cermin Seribu', 'Boss Teaser: Thousand Mirrors'),
      },
      'bandar-5': {
        em: '☁️', x: 196, y: 102, fasa: 4,
        nama: L('Desa Awan', 'Cloud Village'),
        tema: L('Penyejatan, kondensasi, awan hujan & perubahan keadaan jirim', 'Evaporation, condensation, rain & states of matter'),
        kssr: L('KSSR Thn 5 · 8.1 Jirim & Kitaran Air', 'KSSR Yr 5 · Matter & Water Cycle'),
        kp27: L('KP2027 · Cuaca & Iklim', 'KP2027 · Weather & Climate'),
        boss: L('Intipan Bos: Wap Kelabu', 'Boss Teaser: Grey Vapour'),
        mutiara: 5,
      },
      'laluan-5': {
        em: '🌉', route: true, fasa: 5,
        nama: L('Titian Awan', 'Cloud Bridge'),
        tema: L('Puzzle gabung paip air & litar tenaga suria menuju puncak', 'Combine water pipes & solar circuits to the peak'),
        kssr: L('KSSR Thn 5 · Tenaga Boleh Baharu', 'KSSR Yr 5 · Renewable Energy'),
        kp27: L('KP2027 · Kelestarian Alam', 'KP2027 · Sustainability'),
        boss: L('Intipan Bos: Bara Kembang', 'Boss Teaser: Ember Spark'),
      },
      'bandar-6': {
        em: '⛰️', x: 342, y: 52, fasa: 5,
        nama: L('Puncak Mata Air', 'Spring Peak'),
        tema: L('Bumi, fasa bulan, sistem suria & pertarungan akhir memulihkan sungai', 'Earth, moon phases, solar system & final river restoration'),
        kssr: L('KSSR Thn 5 · 9.1 Bumi & Angkasa', 'KSSR Yr 5 · Earth & Space'),
        kp27: L('KP2027 · Alam Semesta', 'KP2027 · The Universe'),
        boss: L('Bos Akhir: Raja Kemarau', 'Final Boss: The Drought King'),
        mutiara: 6,
      },
    };
  }

  const ORDER = ['bandar-1', 'laluan-1', 'bandar-2', 'laluan-2', 'bandar-3', 'laluan-3', 'bandar-4', 'laluan-4', 'bandar-5', 'laluan-5', 'bandar-6'];
  const CURVE = { 'laluan-1': [110, 262], 'laluan-2': [205, 262], 'laluan-3': [300, 220], 'laluan-4': [262, 104], 'laluan-5': [270, 40] };

  function render(root) {
    const P = buildPlaces();
    const ends = id => { const i = ORDER.indexOf(id); return [P[ORDER[i - 1]], P[ORDER[i + 1]]]; };
    const D = HS.D, ms = HS.isMs(), mut = new Set(HS.mutiara()), full = HS.full();
    const at = D.at && P[D.at] ? D.at : 'bandar-1';
    if (!sel || !P[sel]) sel = at;

    const routes = ORDER.filter(id => P[id].route).map(id => {
      const [a, b] = ends(id), [cx, cy] = CURVE[id], p = P[id], open = p.buka && p.buka(), done = p.siap && p.siap();
      const d = `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`;
      const mx = .25 * a.x + .5 * cx + .25 * b.x, my = .25 * a.y + .5 * cy + .25 * b.y;
      return `<g class="node${sel === id ? ' sel' : ''}${open ? '' : ' lock'}" data-id="${id}">
        <path class="route" d="${d}" stroke="#5a3a1e" stroke-width="9" opacity=".35"/>
        <path class="route" d="${d}" stroke="${done ? '#ffd76f' : open ? '#fff6d8' : '#d9d2c0'}" stroke-width="5" stroke-dasharray="${open ? '0' : '2 8'}"/>
        <path class="route" d="${d}" stroke="transparent" stroke-width="22"/>
        <g class="ring"><circle cx="${mx}" cy="${my}" r="13" fill="${open ? '#fffdf4' : '#f1ede3'}" stroke="${sel === id ? '#ed8550' : '#5a3a1e'}" stroke-width="${sel === id ? '3.5' : '2.5'}"/>
        <text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="13">${open ? p.em : '🔒'}</text></g></g>`;
    }).join('');

    const cities = ORDER.filter(id => !P[id].route).map(id => {
      const p = P[id], open = p.buka && p.buka(), done = p.siap && p.siap();
      return `<g class="node${sel === id ? ' sel' : ''}${open ? '' : ' lock'}" data-id="${id}">
        <g class="ring"><circle cx="${p.x}" cy="${p.y}" r="19" fill="${open ? (done ? '#fff1b8' : '#ffffff') : '#ece7dc'}" stroke="${sel === id ? '#ed8550' : done ? '#d9a24a' : '#2f6b5a'}" stroke-width="${sel === id ? '4.5' : '3.5'}"/>
        <text x="${p.x}" y="${p.y + 7}" text-anchor="middle" font-size="20">${open ? p.em : '🔒'}</text></g>
        <text x="${p.x}" y="${p.y + 34}" text-anchor="middle" font-size="10.2" fill="${open ? '#1f4f45' : '#6c6f6d'}">${esc(tx(p.nama))}</text>
        ${done && p.mutiara ? `<text x="${p.x + 17}" y="${p.y - 12}" font-size="11">💎</text>` : ''}</g>`;
    }).join('');

    const me = P[at].route
      ? (() => { const [a, b] = ends(at), [cx, cy] = CURVE[at]; return { x: .25 * a.x + .5 * cx + .25 * b.x, y: .25 * a.y + .5 * cy + .25 * b.y - 19 }; })()
      : { x: P[at].x, y: P[at].y - 31 };

    const svgHtml = `<svg viewBox="0 0 400 300" role="img" aria-label="${esc(ms ? 'Peta Lembah Sungai Ilmu' : 'Map of the River of Knowledge valley')}">
      <defs>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9a5"/><stop offset="1" stop-color="#8fcf74"/></linearGradient>
        <pattern id="waves" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 Q4 0 8 4 T16 4" stroke="#bfeaf6" stroke-width="1.2" fill="none"/></pattern>
        <clipPath id="meClip"><circle cx="${me.x}" cy="${me.y - 2}" r="10"/></clipPath>
      </defs>
      <rect width="400" height="300" fill="#7cc8e2"/><rect width="400" height="300" fill="url(#waves)" opacity=".7"/>
      <path d="M0,0 H355 Q338,70 352,120 Q372,150 330,182 Q312,210 340,250 Q356,282 330,300 H0 Z" fill="#e9d8a6"/>
      <path d="M0,0 H346 Q330,70 343,120 Q362,150 322,180 Q302,210 330,250 Q345,282 320,300 H0 Z" fill="url(#land)"/>
      <path d="M270,0 L300,38 L322,10 L352,62 L380,30 L400,60 L400,0 Z" fill="#b8c2b0"/><path d="M296,34 l26,-24 l14,22 Z M352,62 l20,-28 l10,16 Z" fill="#fff" opacity=".85"/>
      <path d="M330,52 C300,80 260,70 236,100 C210,130 170,120 140,150 C110,180 150,205 170,232 C185,250 110,250 70,268 C40,282 20,290 0,296" fill="none" stroke="#3aa6d6" stroke-width="7" stroke-linecap="round"/>
      <path d="M330,52 C300,80 260,70 236,100 C210,130 170,120 140,150 C110,180 150,205 170,232 C185,250 110,250 70,268 C40,282 20,290 0,296" fill="none" stroke="#9fe0f6" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="6 9"/>
      ${[[40, 60], [70, 40], [30, 110], [60, 160], [110, 180], [215, 292], [150, 60], [100, 100], [230, 160], [20, 210], [140, 290]].map(([x, y]) => `<g opacity=".9"><circle cx="${x}" cy="${y}" r="9" fill="#3f9a5a"/><circle cx="${x - 6}" cy="${y + 4}" r="6.5" fill="#3f9a5a"/><circle cx="${x + 6}" cy="${y + 4}" r="6.5" fill="#3f9a5a"/><circle cx="${x - 2}" cy="${y - 3}" r="3.5" fill="#6cc27f"/></g>`).join('')}
      <g opacity=".85"><ellipse cx="230" cy="40" rx="22" ry="8" fill="#fff"/><ellipse cx="244" cy="34" rx="14" ry="8" fill="#fff"/><ellipse cx="120" cy="24" rx="18" ry="6" fill="#fff"/></g>
      <text x="372" y="240" font-size="18" opacity=".8">⛵</text>
      ${routes}${cities}
      <g class="me-marker">
        <circle cx="${me.x}" cy="${me.y - 2}" r="12" fill="#ffd76f" stroke="#a86520" stroke-width="2.2"/>
        <image href="watak/${HS.heroKey()}.webp" x="${me.x - 10}" y="${me.y - 12}" width="20" height="22" preserveAspectRatio="xMidYMin slice" clip-path="url(#meClip)"/>
      </g>
    </svg>`;

    const p = P[sel], open = !!(p.buka && p.buka()), done = !!(p.siap && p.siap()), soon = !p.keSpa && !p.keHref;
    const statusTag = soon
      ? `<span class="pw-tag lock">🛠️ ${esc(ms ? `Fasa ${p.fasa} · Akan Datang` : `Phase ${p.fasa} · Coming Soon`)}</span>`
      : done ? `<span class="pw-tag done">✔ ${esc(ms ? 'Selesai' : 'Done')}</span>`
      : open ? `<span class="pw-tag">✨ ${esc(ms ? 'Boleh Dilawati' : 'Open Now')}</span>`
      : `<span class="pw-tag lock">🔒 ${esc(ms ? 'Belum Dibuka' : 'Locked')}</span>`;

    let why = '';
    if (!open && !soon) {
      why = !full && sel !== 'bandar-1'
        ? (ms ? 'Wilayah Fasa 1 ini tersedia dalam Versi Penuh Hikayat Sungai Ilmu (sekali bayar, 100% luar talian & tanpa iklan).' : 'This Phase 1 region opens in the Full Version of Hikayat Sungai Ilmu (one-time purchase, 100% offline & ad-free).')
        : sel === 'laluan-1'
        ? (ms ? 'Kalahkan Sang Buaya di Kampung Tepi Sungai dahulu untuk membuka jambatan kabus ini.' : 'Beat Sang Buaya in Riverside Village first to unlock this trail.')
        : (ms ? 'Rentasi Laluan Kompas dan tewaskan Si Kabus Kelabu dahulu.' : 'Cross the Compass Trail and beat Grey Mist first.');
    } else if (soon) {
      why = ms
        ? 'Sedang dibina mengikut sukatan DSKP KSSR & KP2027 — percuma untuk pemilik lesen versi penuh apabila dilancarkan!'
        : 'In active development aligned to KSSR & KP2027 — included free for full-licence owners upon release!';
    }

    const artHtml = p.art
      ? `<div class="pw-card-art${!open ? ' sil' : ''}"><img src="${p.art}" alt=""></div>`
      : `<div class="pw-card-art"><span class="big-em">${p.em}</span></div>`;

    let ctaHtml = '';
    if (open && (p.keSpa || p.keHref)) {
      ctaHtml = `<div class="pw-card-cta"><button class="btn" id="pwGo" type="button">${esc(sel === at ? (ms ? '▶ Sambung di sini' : '▶ Continue here') : (ms ? '▶ Masuk Wilayah' : '▶ Enter Region'))}</button></div>`;
    } else if (!full && !soon) {
      // Safe-Zone Compliance: sebarang butang info belian/lesen MESTI melalui Gerbang Ibu Bapa (a x b = ?)
      ctaHtml = `<div class="pw-card-cta"><button class="btn ghost" id="pwUnlock" type="button">🔓 ${esc(ms ? 'Info Versi Penuh (Ibu Bapa)' : 'Full Version Info (Parents)')}</button></div>`;
    } else if (!open && !soon && full) {
      const preTarget = sel === 'bandar-2' ? 'laluan-1' : 'bandar-1';
      ctaHtml = `<div class="pw-card-cta"><button class="btn secondary" id="pwPre" type="button">🧭 ${esc(ms ? (preTarget === 'laluan-1' ? 'Ke Laluan Kompas' : 'Ke Kampung') : (preTarget === 'laluan-1' ? 'Go to Compass Trail' : 'Go to Village'))}</button></div>`;
    }

    root.innerHTML = `<div class="pw">
      <div class="pw-head">
        <h1><span class="brand-emoji">🗺️</span><span><span>${esc(ms ? 'Peta Wilayah' : 'Region Map')}</span><small>${esc(ms ? 'LEMBAH SUNGAI ILMU · KSSR & KP2027' : 'RIVER OF KNOWLEDGE VALLEY')}</small></span></h1>
        <div class="pw-actions">
          <div class="pw-gems">${[1, 2, 3, 4, 5, 6].map(n => `<i class="${mut.has(n) ? 'on' : ''}">💎</i>`).join('')} <span>${mut.size}/6</span></div>
          <button class="pw-btn gold" id="pwHome" type="button">🏡 ${esc(ms ? 'Kampung' : 'Village')}</button>
          <button class="pw-btn" id="pwWard" type="button">👕 ${esc(ms ? 'Almari' : 'Wardrobe')}</button>
          <button class="pw-btn parent" id="pwDskp" type="button">📊 ${esc(ms ? 'Ibu Bapa (DSKP)' : 'Parents (DSKP)')}</button>
          <button class="pw-btn" id="pwLang" type="button">${ms ? 'EN' : 'BM'}</button>
        </div>
      </div>
      <div class="pw-map" id="pwMapBox">${svgHtml}</div>
      <div class="pw-card">
        ${artHtml}
        <div class="tx">
          <h2>${esc(tx(p.nama))} ${statusTag}</h2>
          <p>${esc(tx(p.tema))}</p>
          <div class="pw-badges">
            <span class="pw-tag kssr">📘 ${esc(tx(p.kssr))}</span>
            <span class="pw-tag kp27">🌱 ${esc(tx(p.kp27))}</span>
            <span class="pw-tag boss">⚔️ ${esc(tx(p.boss))}</span>
          </div>
          ${why ? `<p style="color:#6d5b33;font-size:.84rem;margin-top:6px">${esc(why)}</p>` : ''}
        </div>
        ${ctaHtml}
      </div>
      <div class="pw-uji" id="pwUji" ${HS.UJI_HOST ? '' : 'hidden'}></div>
      <p class="pw-foot">${esc(ms ? 'Kumpul 6 Mutiara Sungai di seluruh lembah dan pulangkan ke Puncak Mata Air supaya Sungai Ilmu mengalir penuh semula. 100% Luar Talian · Tanpa Iklan.' : 'Collect 6 River Pearls across the valley and return them to Spring Peak so the River of Knowledge flows again. 100% Offline · Ad-Free.')}</p>
    </div>`;

    root.querySelectorAll('.node').forEach(n => n.onclick = () => { sel = n.dataset.id; HS.SFX.talk(); render(root); });
    root.querySelector('#pwHome').onclick = () => HS.pergi('index.html#main', L('Kampung Tepi Sungai', 'Riverside Village'));
    root.querySelector('#pwWard').onclick = () => HS.openWardrobe();
    root.querySelector('#pwDskp').onclick = () => HS.openParentReport();
    root.querySelector('#pwLang').onclick = () => HS.toggleLang();

    const goBtn = root.querySelector('#pwGo');
    if (goBtn) goBtn.onclick = () => {
      if (p.keSpa) HS.goto(p.keSpa, { from: 'peta' });
      else if (p.keHref) HS.pergi(p.keHref, p.nama);
    };
    const unlockBtn = root.querySelector('#pwUnlock');
    if (unlockBtn) unlockBtn.onclick = () => HS.openParentReport({ title: L('Zon Ibu Bapa · Versi Penuh', 'Parents Zone · Full Version') });
    const preBtn = root.querySelector('#pwPre');
    if (preBtn) preBtn.onclick = () => {
      if (sel === 'bandar-2') HS.goto('laluan-1', { from: 'peta' });
      else HS.pergi('index.html#main', L('Kampung Tepi Sungai', 'Riverside Village'));
    };

    if (HS.UJI_HOST) {
      const ub = root.querySelector('#pwUji');
      ub.innerHTML = `🧪 <span style="flex:1;min-width:180px">${esc(ms ? 'Mod uji pratonton (hanya pautan pratonton/localhost, tiada di laman live): buka semua peta Fasa 1 tanpa lesen.' : 'Preview test mode (preview links/localhost only, never on live): open all Phase 1 maps without a licence.')}</span>
        <button class="btn ${HS.uji() ? '' : 'ghost'}" id="pwUjiBtn" type="button">${HS.uji() ? (ms ? 'HIDUP' : 'ON') : (ms ? 'MATI' : 'OFF')}</button>`;
      ub.querySelector('#pwUjiBtn').onclick = () => { HS.setUji(!HS.uji()); render(root); };
    }
  }

  HS.daftar('peta', { render });
})();
