/* ============================================================
   WEB AUDIO API – Sound System v2.0 (Petualangan Anak SD)
============================================================ */
let audioCtx = null;
let soundOn = true;

// ── Backsound state ─────────────────────────────────────────
let bgMusicOn = false;
let bgMusicNodes = [];        // node aktif untuk bisa di-stop
let bgMusicTimer = null;
let _bgMusicPausedByGame = false; // flag: backsound dijeda karena masuk mini game

function ctx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  // Resume jika suspended (autoplay policy)
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// ── Master volume helper ─────────────────────────────────────
function makeGain(c, vol) {
  const g = c.createGain();
  g.gain.value = vol;
  g.connect(c.destination);
  return g;
}

/* ──────────────────────────────────────────────────────────
    SOUND EFFECTS
────────────────────────────────────────────────────────── */

// Klik →"Pop!"ceria seperti game casual
let _lastClickSoundTime = 0;
function playClick() {
  if (!soundOn) return;
  const now = Date.now();
  if (now - _lastClickSoundTime < 80) return; // hindari double-trigger suara
  _lastClickSoundTime = now;
  try {
    const c = ctx(), t = c.currentTime;
    // Pop bubble
    const o = c.createOscillator(), g = makeGain(c, 0);
    o.connect(g);
    o.type = 'sine';
    o.frequency.setValueAtTime(600, t);
    o.frequency.exponentialRampToValueAtTime(1200, t + 0.04);
    o.frequency.exponentialRampToValueAtTime(400, t + 0.09);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.start(t); o.stop(t + 0.13);
  } catch (e) { }
}

// Jawaban Benar → Jingle"Coin + Ding"3 nada naik
function playBenar() {
  if (!soundOn) return;
  try {
    const c = ctx(), t = c.currentTime;
    // Tiga nada naik — do-mi-sol ceria
    [523, 659, 784].forEach((freq, i) => {
      const o = c.createOscillator(), g = makeGain(c, 0);
      o.connect(g);
      o.type = 'triangle';
      o.frequency.value = freq;
      const st = t + i * 0.13;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.22, st + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.28);
      o.start(st); o.stop(st + 0.30);
    });
    // Coin shimmer di atasnya
    setTimeout(() => {
      try {
        const c2 = ctx(), t2 = c2.currentTime;
        const o2 = c2.createOscillator(), g2 = makeGain(c2, 0);
        o2.connect(g2); o2.type = 'sine';
        o2.frequency.setValueAtTime(1200, t2);
        o2.frequency.linearRampToValueAtTime(1600, t2 + 0.06);
        g2.gain.setValueAtTime(0, t2);
        g2.gain.linearRampToValueAtTime(0.12, t2 + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.14);
        o2.start(t2); o2.stop(t2 + 0.15);
      } catch (e) { }
    }, 320);
  } catch (e) { }
}

// Jawaban Salah →"Boing"turun, bukan suara menyeramkan
function playSalah() {
  if (!soundOn) return;
  try {
    const c = ctx(), t = c.currentTime;
    // Boing turun
    const o = c.createOscillator(), g = makeGain(c, 0);
    o.connect(g); o.type = 'sine';
    o.frequency.setValueAtTime(440, t);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.25);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
    o.start(t); o.stop(t + 0.31);
    // Wobble effect
    const o2 = c.createOscillator(), g2 = makeGain(c, 0);
    o2.connect(g2); o2.type = 'sine';
    o2.frequency.setValueAtTime(220, t + 0.05);
    o2.frequency.exponentialRampToValueAtTime(110, t + 0.30);
    g2.gain.setValueAtTime(0, t + 0.05);
    g2.gain.linearRampToValueAtTime(0.08, t + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    o2.start(t + 0.05); o2.stop(t + 0.33);
  } catch (e) { }
}

// Sukses / Selesai → Fanfare pendek ceria (do-mi-sol-do tinggi)
function playSuccess() {
  if (!soundOn) return;
  try {
    const c = ctx(), t = c.currentTime;
    const melody = [523, 659, 784, 1047];
    melody.forEach((freq, i) => {
      const o = c.createOscillator(), g = makeGain(c, 0);
      o.connect(g); o.type = 'triangle';
      o.frequency.value = freq;
      const st = t + i * 0.14;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.20, st + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.28);
      o.start(st); o.stop(st + 0.30);
    });
    // Sparkle glitter di akhir
    [1200, 1400, 1600, 1800].forEach((freq, i) => {
      const o = c.createOscillator(), g = makeGain(c, 0);
      o.connect(g); o.type = 'sine';
      o.frequency.value = freq;
      const st = t + 0.56 + i * 0.06;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.08, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      o.start(st); o.stop(st + 0.13);
    });
  } catch (e) { }
}

// Notifikasi →"Ding-dong"lembut
function playNotif() {
  if (!soundOn) return;
  try {
    const c = ctx(), t = c.currentTime;
    [880, 1108].forEach((freq, i) => {
      const o = c.createOscillator(), g = makeGain(c, 0);
      o.connect(g); o.type = 'sine';
      o.frequency.value = freq;
      const st = t + i * 0.16;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.14, st + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
      o.start(st); o.stop(st + 0.37);
    });
  } catch (e) { }
}

// Perayaan Naik Level / Selesai Pos Belajar → Fanfare Megah + Sparkle Chime (Nintendo/Duolingo style)
function playLevelCelebration() {
  if (!soundOn) return;
  try {
    const c = ctx(), t = c.currentTime;

    // Arpeggio nada naik C mayor megah: C5, E5, G5, B5, C6 (harmonik ceria)
    const notes = [
      { f: 523.25, time: 0.00, dur: 0.14 }, // C5
      { f: 659.25, time: 0.12, dur: 0.14 }, // E5
      { f: 783.99, time: 0.24, dur: 0.14 }, // G5
      { f: 987.77, time: 0.36, dur: 0.16 }, // B5
      { f: 1046.50, time: 0.50, dur: 0.55 }, // C6 megah
      { f: 1318.51, time: 0.54, dur: 0.50 }  // E6 harmonik
    ];

    notes.forEach(n => {
      const o = c.createOscillator();
      const g = makeGain(c, 0);
      o.connect(g);
      o.type = 'triangle';
      o.frequency.value = n.f;
      const st = t + n.time;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.24, st + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, st + n.dur);
      o.start(st);
      o.stop(st + n.dur + 0.02);
    });

    // Glitter/Sparkle bintang di belakang fanfare
    [1200, 1500, 1800, 2200, 2600].forEach((freq, idx) => {
      const o = c.createOscillator();
      const g = makeGain(c, 0);
      o.connect(g);
      o.type = 'sine';
      o.frequency.value = freq;
      const st = t + 0.38 + idx * 0.08;
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.12, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
      o.start(st);
      o.stop(st + 0.24);
    });
  } catch (e) { }
}

/* ──────────────────────────────────────────────────────────
    BACKSOUND — Procedural"Petualangan Nusantara"
   Melodi looping bertema ceria petualangan anak
────────────────────────────────────────────────────────── */

// Tangga nada pentatonik ceria (Do-Re-Mi-Sol-La dalam C)
const BG_SCALE = [261.6, 293.7, 329.6, 392.0, 440.0,   // C4 D4 E4 G4 A4
  523.2, 587.3, 659.3, 784.0, 880.0];   // C5 D5 E5 G5 A5

// Melodi sederhana: indeks ke BG_SCALE + durasi (ketukan)
const BG_MELODY = [
  [4, 1], [3, 1], [2, 2], [4, 1], [5, 1], [6, 2],
  [5, 1], [4, 1], [3, 1], [2, 1], [1, 2], [0, 2],
  [2, 1], [3, 1], [4, 1], [5, 1], [4, 2], [3, 2],
  [6, 1], [5, 1], [4, 1], [3, 2], [2, 1], [1, 2]
];

const BG_BPM = 130;
const BG_BEAT = 60 / BG_BPM;       // detik per ketukan
const BG_VOL = 0.055;             // volume backsound (rendah agar tidak ganggu)

function _playBgNote(c, freq, startTime, dur, vol) {
  if (!soundOn || !bgMusicOn) return;
  const o = c.createOscillator();
  const g = c.createGain();
  // Reverb sederhana: filter low-pass agar suara lembut
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 2400;
  o.connect(lp); lp.connect(g); g.connect(c.destination);
  o.type = 'triangle';
  o.frequency.value = freq;
  const attack = 0.05, release = dur * 0.3;
  g.gain.setValueAtTime(0, startTime);
  g.gain.linearRampToValueAtTime(vol, startTime + attack);
  g.gain.setValueAtTime(vol, startTime + dur * BG_BEAT - release);
  g.gain.linearRampToValueAtTime(0, startTime + dur * BG_BEAT);
  o.start(startTime);
  o.stop(startTime + dur * BG_BEAT + 0.01);
  bgMusicNodes.push(o);
}

function _scheduleBgLoop() {
  if (!bgMusicOn || !soundOn) return;
  const c = ctx();
  const runSchedule = () => {
    if (!bgMusicOn || !soundOn) return;
    let t = c.currentTime + 0.1;   // mulai sedikit ke depan

    BG_MELODY.forEach(([noteIdx, beats]) => {
      _playBgNote(c, BG_SCALE[noteIdx], t, beats, BG_VOL);
      // Tambah bass sederhana (oktaf bawah) setiap 2 ketukan
      if (beats >= 2) {
        _playBgNote(c, BG_SCALE[noteIdx] * 0.5, t, beats * 0.8, BG_VOL * 0.4);
      }
      t += beats * BG_BEAT;
    });

    // Hitung total durasi lagu, lalu loop
    const totalBeats = BG_MELODY.reduce((s, [, b]) => s + b, 0);
    const totalSec = totalBeats * BG_BEAT * 1000;   // ms
    if (bgMusicTimer) clearTimeout(bgMusicTimer);
    bgMusicTimer = setTimeout(_scheduleBgLoop, totalSec - 120);
  };

  if (c.state === 'suspended') {
    c.resume().then(runSchedule).catch(() => {});
  } else {
    runSchedule();
  }
}

let _bgMusicExplicitOff = false;

function _saveAudioPref() {
  try {
    lsSet(SK.AUDIO_PREF, JSON.stringify({ soundOn, bgMusicExplicitOff: _bgMusicExplicitOff }));
  } catch { }
}

function _loadAudioPref() {
  try {
    const raw = lsGet(SK.AUDIO_PREF);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function startBgMusic() {
  _bgMusicExplicitOff = false;
  if (bgMusicOn) return;
  bgMusicOn = true;
  if (soundOn) _scheduleBgLoop();
  _updateBgMusicUI();
  _saveAudioPref();
}

function stopBgMusic() {
  _bgMusicExplicitOff = true;
  bgMusicOn = false;
  if (bgMusicTimer) { clearTimeout(bgMusicTimer); bgMusicTimer = null; }
  bgMusicNodes.forEach(n => { try { n.stop(); } catch (e) { } });
  bgMusicNodes = [];
  _updateBgMusicUI();
  _saveAudioPref();
}

function toggleBgMusic() {
  if (bgMusicOn) stopBgMusic(); else startBgMusic();
}

// Jeda backsound saat masuk mini game (tanpa mengubah bgMusicOn)
function pauseBgMusicForGame() {
  if (bgMusicOn && soundOn) {
    _bgMusicPausedByGame = true;
    if (bgMusicTimer) { clearTimeout(bgMusicTimer); bgMusicTimer = null; }
    bgMusicNodes.forEach(n => { try { n.stop(); } catch (e) {} });
    bgMusicNodes = [];
  } else {
    _bgMusicPausedByGame = false;
  }
}

// Lanjutkan backsound setelah keluar mini game
function resumeBgMusicAfterGame() {
  if (_bgMusicPausedByGame && soundOn) {
    _bgMusicPausedByGame = false;
    _scheduleBgLoop();
  } else {
    _bgMusicPausedByGame = false;
  }
}

function _updateBgMusicUI() {
  // Update tombol di screen pengaturan kalau ada
  const btn = document.getElementById('cfg-btn-bgmusic');
  if (btn) {
    btn.textContent = bgMusicOn ?'Matikan Musik':'Nyalakan Musik';
    btn.className = bgMusicOn ? 'cfg-btn primary' : 'cfg-btn secondary';
  }
  const statusEl = document.getElementById('cfg-bgmusic-status');
  if (statusEl) {
    statusEl.innerHTML = bgMusicOn
      ?'Status: <b>Musik Aktif</b>'
      :'Status: <b>Musik Mati</b>';
  }
}

// Auto-start backsound saat interaksi pertama user (kecuali sebelumnya dimatikan user)
document.addEventListener('click', function _firstInteraction() {
  document.removeEventListener('click', _firstInteraction);
  const pref = _loadAudioPref();
  if (pref && pref.bgMusicExplicitOff === true) return;
  if (document.body.classList.contains('eval-cbt-active')) {
    _bgMusicExplicitOff = false;
    bgMusicOn = true;
    _bgMusicPausedByGame = true;
    _updateBgMusicUI();
    return;
  }
  startBgMusic();
}, { once: true });

document.addEventListener('DOMContentLoaded', () => {
  const pref = _loadAudioPref();
  if (pref && typeof pref.bgMusicExplicitOff === 'boolean') {
    _bgMusicExplicitOff = pref.bgMusicExplicitOff;
  }
  if (pref && typeof pref.soundOn === 'boolean' && !pref.soundOn) {
    soundOn = false;
    const toggleBtn = document.getElementById('sound-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = '🔇';
      toggleBtn.classList.toggle('sound-active', false);
      toggleBtn.classList.toggle('sound-muted', true);
    }
  }
  if (_bgMusicExplicitOff) {
    _updateBgMusicUI();
  }
});

// Delegated click sound & visual sparkle burst (Modul 2) untuk semua tombol & elemen interaktif
const INTERACTIVE_CLICK_SELECTOR = 'button, a.mt-btn-bahanajar, a.ba-tool-btn, a.gm-btn-newtab, .menu-main-card, .menu-side-card, .menu-card, .tab-btn, .mt-tab, .mt-step, .action-btn, .cfg-btn, .opsi-btn, .ev-option, .ev-tf-btn, .ev-match-item, .unsur-btn, .cek-kilat-btn, .island-btn, .geo-badge, .manfaat-chip.clickable-chip, .ce-card, .p-materi-card, .p-stamp-card, .p-kuis-akhir-box, .peta-oz, .nav-btn, .modal-close, [role="button"]';

function spawnClickBurst(clientX, clientY) {
  if (!clientX && !clientY) return;
  try {
    const burst = document.createElement('div');
    burst.className = 'gm-click-burst';
    burst.style.left = clientX + 'px';
    burst.style.top = clientY + 'px';

    const ring = document.createElement('div');
    ring.className = 'gm-burst-ring';
    burst.appendChild(ring);

    const particles = [
      { tx: '-22px', ty: '-20px', color: '#FFD600', sym: '✦' },
      { tx: '22px', ty: '-18px', color: '#FF6B35', sym: '★' },
      { tx: '-18px', ty: '20px', color: '#00B0FF', sym: '•' },
      { tx: '20px', ty: '20px', color: '#43A047', sym: '✦' }
    ];

    particles.forEach(p => {
      const s = document.createElement('span');
      s.className = 'gm-burst-star';
      s.textContent = p.sym;
      s.style.setProperty('--tx', p.tx);
      s.style.setProperty('--ty', p.ty);
      s.style.setProperty('--star-color', p.color);
      burst.appendChild(s);
    });

    document.body.appendChild(burst);
    setTimeout(() => {
      burst.remove();
    }, 460);
  } catch (err) { }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest(INTERACTIVE_CLICK_SELECTOR);
  if (btn) {
    playClick();
    // Jika dipicu keyboard (clientX=0, clientY=0), ambil titik tengah elemen
    let cx = e.clientX;
    let cy = e.clientY;
    if (!cx && !cy) {
      const r = btn.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }
    spawnClickBurst(cx, cy);
  }
}, true);

function toggleSound() {
  soundOn = !soundOn;
  const toggleBtn = document.getElementById('sound-toggle');
  if (toggleBtn) {
    toggleBtn.textContent = soundOn ? '🔊' : '🔇';
    toggleBtn.classList.toggle('sound-active', soundOn);
    toggleBtn.classList.toggle('sound-muted', !soundOn);
  }
  if (!soundOn) {
    if (bgMusicTimer) { clearTimeout(bgMusicTimer); bgMusicTimer = null; }
    bgMusicNodes.forEach(n => { try { n.stop(); } catch (e) { } });
    bgMusicNodes = [];
  } else {
    if (bgMusicOn) {
      _scheduleBgLoop();
    } else if (!_bgMusicExplicitOff) {
      startBgMusic();
    }
  }
  if (typeof refreshPengaturan === 'function') refreshPengaturan();
  _saveAudioPref();
  if (soundOn) playClick();
}

function toggleFullscreen() {
  playClick();
  if (!document.fullscreenElement) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => { });
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => { });
    }
  }
}
document.addEventListener('fullscreenchange', () => {
  const btn = document.getElementById('fullscreen-toggle');
  if (btn) btn.innerHTML = document.fullscreenElement ? '<img src="iconappv2/icon-window-overlap.png" alt="Keluar Layar Penuh" class="icon-v2-topbar">' : '<img src="iconappv2/icon-fullscreen.png" alt="Layar Penuh" class="icon-v2-topbar">';
});

/* ============================================================
   NAVIGATION
============================================================ */
function goTo(name) {
  playClick();
  // Jika keluar dari screen-game, hentikan iframe game agar suaranya tidak bocor
  const gmFrame = document.getElementById('gm-scratch-frame');
  if (name !== 'game' && gmFrame && gmFrame.getAttribute('src')) {
    gmFrame.setAttribute('src', '');
    resumeBgMusicAfterGame(); // lanjutkan backsound saat keluar mini game
  }
  if (name !== 'materi') {
    stopMateriVideoA();
  }
  if (name !== 'kuis' && document.body.classList.contains('eval-cbt-active')) {
    document.body.classList.remove('eval-cbt-active');
    if (name !== 'game') resumeBgMusicAfterGame();
  }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('screen-' + name);
  if (el) { el.classList.add('active'); window.scrollTo(0, 0); }
  if (name === 'materi') { setTimeout(playNotif, 220); setTimeout(mtRevealVisible, 300); setTimeout(initLevelSystem, 80); setTimeout(renderAllKuisLaunchpads, 90); setTimeout(syncMobilePosStickyOffset, 80); }
  if (name === 'kuis') initKuis();
  if (name === 'peta') initMap();
  if (name === 'game') { pauseBgMusicForGame(); bukaMiniGameScratch(); }
  if (name === 'pencapaian') setTimeout(refreshPencapaian, 50);
  if (name === 'pengaturan') setTimeout(refreshPengaturan, 50);
  if (name === 'menu') setTimeout(checkTutorial, 600);
  if (name === 'intro' && typeof playIntroAnimation === 'function') playIntroAnimation();
  if (name === 'petunjuk' || name === 'tentang') setTimeout(initInteractiveCardsReveal, 80);
}

/* ============================================================
   INTRO PAGE – GSAP ANIMATIONS
============================================================ */
function playIntroAnimation() {
  if (typeof gsap === 'undefined') {
    setTimeout(playIntroAnimation, 80);
    return;
  }

  const introTargets = ['#intro-badge', '#intro-logo', '#btn-mulai-belajar', '#char-cowo', '#char-cewe', '.intro-top-logos', '.intro-footer'];
  gsap.killTweensOf(introTargets);
  gsap.set('#intro-badge', { opacity: 0, y: -16 });
  gsap.set('.intro-top-logos', { opacity: 0, y: -20 });
  gsap.set('#intro-logo', { opacity: 0, y: -40, scale: 0.85 });
  gsap.set('#btn-mulai-belajar', { opacity: 0, y: 30 });
  gsap.set('.intro-footer', { opacity: 0, y: 20 });
  gsap.set('#char-cowo', { x: 0, xPercent: -120, y: 0 });
  gsap.set('#char-cewe', { x: 0, xPercent: 120, y: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Badge dan logo instansi muncul pertama
  tl.to('#intro-badge', {
    opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.4)'
  })
    .to('.intro-top-logos', {
      opacity: 1, y: 0, duration: 0.55, ease: 'back.out(1.4)'
    }, '-=0.35')
    // Logo turun dan muncul
    .to('#intro-logo', {
      opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'back.out(1.6)'
    }, '-=0.35')
    // Tombol naik dan muncul
    .to('#btn-mulai-belajar', {
      opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.4)'
    }, '-=0.35')
    // Footer naik halus dari bawah
    .to('.intro-footer', {
      opacity: 1, y: 0, duration: 0.55, ease: 'power2.out'
    }, '-=0.4')
    // Karakter cowo masuk dari kiri
    .to('#char-cowo', {
      xPercent: 0, duration: 0.85, ease: 'power2.out'
    }, 0.05)
    // Karakter cewe masuk dari kanan
    .to('#char-cewe', {
      xPercent: 0, duration: 0.85, ease: 'power2.out'
    }, 0.15);

  // Floating karakter terus-menerus setelah masuk
  gsap.to('#char-cowo', {
    y: -12, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.0
  });
  gsap.to('#char-cewe', {
    y: -10, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.2
  });

  // Logo gentle pulse
  gsap.to('#intro-logo', {
    scale: 1.04, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.0
  });
}

(() => {
  // Bintang kelap-kelip
  const starsContainer = document.getElementById('intro-stars');
  if (starsContainer) {
    for (let i = 0; i < 45; i++) {
      const s = document.createElement('div');
      s.className = 'star-twinkle';
      const size = 2 + Math.random() * 5;
      const dur = (1.2 + Math.random() * 2.8).toFixed(2);
      s.style.cssText = `
        left:${Math.random() * 100}%;
        top:${Math.random() * 55}%;
        width:${size}px; height:${size}px;
        --dur:${dur}s;
        animation-delay:${(Math.random() * 3).toFixed(2)}s;
      `;
      starsContainer.appendChild(s);
    }
  }

  playIntroAnimation();
})();

/* ============================================================
   MATERI – TABS
============================================================ */
function switchTab(id, btn) {
  playClick();
  if (id !== 'a') stopMateriVideoA();
  document.querySelectorAll('.materi-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + id).classList.add('active');
  if (btn) btn.classList.add('active');

  // Sync new mt-tab UI
  document.querySelectorAll('.mt-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.panel === id);
  });

  // Switch sidebar steps
  ['a', 'b', 'c'].forEach(p => {
    const el = document.getElementById('mt-steps-' + p);
    if (el) el.style.display = p === id ? 'flex' : 'none';
  });

  // Sync level progress bar & locks for active tab
  if (typeof renderLevelUI === 'function') {
    renderLevelUI(id);
  }
  if (typeof renderKuisLaunchpad === 'function') {
    renderKuisLaunchpad(id);
  }

  // Re-run reveal for newly shown panel
  setTimeout(mtRevealVisible, 80);
  playNotif();
}

/* ── Sidebar scroll-to ── */
function mtScrollTo(targetId, stepEl) {
  playClick();
  const el = document.getElementById(targetId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const stepsWrap = stepEl.closest('.mt-steps');
  if (stepsWrap) stepsWrap.querySelectorAll('.mt-step').forEach(s => s.classList.remove('active'));
  stepEl.classList.add('active');
}

/* ── Scroll reveal observer ── */
function mtRevealVisible() {
  document.querySelectorAll('.mt-reveal:not(.visible)').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight - 40) el.classList.add('visible');
  });
}

// Stagger delay for reveal
(function setupReveal() {
  document.addEventListener('DOMContentLoaded', function () {
    // Add stagger delays within each card group
    document.querySelectorAll('.mt-reveal').forEach((el, i) => {
      el.style.transitionDelay = ((i % 6) * 0.08) + 's';
    });
    window.addEventListener('scroll', mtRevealVisible, { passive: true });
    mtRevealVisible();
  });
})();

/* ============================================================
   MATERI – UNSUR PETA & INTERAKSI BUKU PAKET
============================================================ */
const UNSUR = {
  judul: { title:'Judul Peta', desc:'Dalam setiap peta perlu ada judul untuk menginformasikan jenis dan wilayah peta. Biasanya ditulis di bagian atas dengan huruf besar agar mudah dibaca oleh siapa pun yang mengamati peta.'},
  legenda: { title: '<img src="iconapp/iconcatatanlist.png" alt="Catatan" class="icon-catatanlist-inline"> Legenda/Keterangan', desc: 'Legenda menjelaskan keterangan simbol-simbol pada suatu peta. Dengan legenda, kita bisa memahami arti setiap warna, garis, atau simbol yang ada di dalam peta.' },
  skala: { title: '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Skala Peta', desc: 'Skala adalah perbandingan ukuran besarnya gambar di peta dengan keadaan yang sebenarnya di lapangan. Contoh: skala 1:425.000 artinya setiap 1 cm di peta mewakili 425.000 cm atau 4,25 km sebenarnya.' },
  kompas: { title: '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> Arah Mata Angin', desc: 'Arah mata angin berfungsi sebagai alat bantu untuk menentukan orientasi arah dari peta (utara, selatan, barat, dan timur). Biasanya huruf U menunjuk ke arah atas.' },
  garis: { title: '<img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-inline"> Simbol dan Garis Koordinat', desc: 'Simbol adalah tanda pada peta untuk mewakili kondisi sesungguhnya (contoh: simbol gunung, sungai, kota provinsi, kabupaten). Sedangkan garis lintang dan garis bujur membantu menentukan koordinat lokasi.' },
  tatawarna: { title:'Tata Warna', desc:'Tata warna adalah penjelasan simbol warna sebagai penggambaran keadaan tempat di sebuah peta. Warna biru untuk wilayah perairan, hijau untuk dataran rendah, dan kuning sampai coklat untuk dataran tinggi.'},
  sisipan: { title:'Peta Sisipan', desc:'Peta sisipan adalah peta yang lebih detail atau menunjukkan posisi wilayah pada peta utama yang lebih luas. Misalnya peta Pulau Jawa yang disisipkan di pojok Peta Provinsi Jawa Tengah.'}
};

const _visitedUnsurSet = new Set();

function trackUnsurVisited(key) {
  if (!key) return;
  const wasVisited = _visitedUnsurSet.has(key);
  _visitedUnsurSet.add(key);
  try { lsSet(SK.UNSUR_VISITED, JSON.stringify([..._visitedUnsurSet])); } catch { }
  const btn = document.querySelector(`.unsur-btn[data-u="${key}"]`);
  if (btn) btn.classList.add('visited-unsur');
  const trackerEl = document.getElementById('komponen-tracker-text');
  if (trackerEl) {
    const count = _visitedUnsurSet.size;
    trackerEl.textContent = count >= 7
      ?'7/7 Komponen Diamati (Lengkap!)'
      : `${count}/7 Komponen Diamati`;
    if (!wasVisited) {
      trackerEl.classList.remove('skala-pulse');
      void trackerEl.offsetWidth;
      trackerEl.classList.add('skala-pulse');
    }
  }
  if (typeof recordPosActivity === 'function') recordPosActivity('a', 3, key);
}

function _restoreVisitedUnsur() {
  try {
    const arr = JSON.parse(lsGet(SK.UNSUR_VISITED) || '[]');
    if (!Array.isArray(arr) || arr.length === 0) return;
    arr.forEach(key => {
      _visitedUnsurSet.add(key);
      const btn = document.querySelector(`.unsur-btn[data-u="${key}"]`);
      if (btn) btn.classList.add('visited-unsur');
    });
    const trackerEl = document.getElementById('komponen-tracker-text');
    if (trackerEl) {
      const count = _visitedUnsurSet.size;
      trackerEl.textContent = count >= 7
        ?'7/7 Komponen Diamati (Lengkap!)'
        : `${count}/7 Komponen Diamati`;
    }
  } catch { }
}

document.addEventListener('DOMContentLoaded', _restoreVisitedUnsur);

function showUnsur(key, btn) {
  playClick();
  document.querySelectorAll('.unsur-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  trackUnsurVisited(key);
  const d = UNSUR[key];
  const infoEl = document.getElementById('unsur-info');
  if (d && infoEl) {
    infoEl.innerHTML = `<h4>${d.title}</h4><p>${d.desc}</p>`;
    infoEl.classList.remove('info-box-pop');
    void infoEl.offsetWidth;
    infoEl.classList.add('info-box-pop');
  }
}

/* ── Cek Kilat / Ayo Analisis Cerita ── */
function jawabCekKilat(btnEl, isCorrect, fbId, msg) {
  const wrap = btnEl.closest('.cek-kilat-card');
  if (wrap) {
    wrap.querySelectorAll('.cek-kilat-btn').forEach(b => {
      b.classList.remove('ck-correct', 'ck-wrong');
    });
  }
  btnEl.classList.add(isCorrect ? 'ck-correct' : 'ck-wrong');
  if (isCorrect) playBenar(); else playSalah();
  const fb = document.getElementById(fbId);
  if (fb) {
    fb.innerHTML = msg;
    fb.className = 'cek-kilat-fb show ' + (isCorrect ? 'ok' : 'err');
  }
  if (isCorrect && typeof recordPosActivity === 'function') {
    const ckMap = { 'ck-fb-a2': ['a', 2], 'ck-fb-b1': ['b', 1], 'ck-fb-c1': ['c', 1], 'ck-fb-c3': ['c', 3] };
    if (ckMap[fbId]) recordPosActivity(ckMap[fbId][0], ckMap[fbId][1], 'ok');
  }
}

/* ── Simulasi Penggaris Skala ── */
function updateSkalaSim(cmVal) {
  const cm = parseInt(cmVal, 10) || 1;
  const realCm = cm * 425000;
  const realKm = (cm * 4.25).toFixed(2).replace('.00', '').replace('.', ',');
  const realCmStr = realCm.toLocaleString('id-ID');
  const out = document.getElementById('skala-sim-output');
  if (out) {
    out.innerHTML = `Jarak di peta: <b>${cm} cm</b> ➔ Jarak sebenarnya: <b>${realCmStr} cm</b> = <b>${realKm} km</b> di dunia nyata.`;
    out.classList.remove('skala-pulse');
    void out.offsetWidth;
    out.classList.add('skala-pulse');
  }
  if (typeof recordPosActivity === 'function') recordPosActivity('a', 4, 'cm_' + cm);
}

/* ── Detail Posisi Geografis Sub B ── */
const GEO_DETAIL_DATA = {
  benua: '<b>Dua Benua (Asia dan Australia):</b> Indonesia terletak di antara Benua Asia (di sebelah utara) dan Benua Australia (di sebelah selatan). Hal ini membuat Indonesia menjadi jembatan penghubung dua benua besar.',
  samudra: '<b>Dua Samudra (Hindia dan Pasifik):</b> Indonesia berada di antara Samudra Hindia (di sebelah barat dan selatan) serta Samudra Pasifik (di sebelah timur dan utara).',
  khatulistiwa: '<img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-inline"> <b>Garis Khatulistiwa (Lintang 0°):</b> Garis khayal yang membagi bumi menjadi belahan utara dan selatan. Karena dilalui garis khatulistiwa, Indonesia beriklim tropis dan mendapat sinar matahari sepanjang tahun.',
  astronomis: '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> <b>Letak Astronomis (6°LU–11°LS dan 95°BT–141°BT):</b> Posisi Indonesia berdasarkan garis lintang dan garis bujur yang membuat Indonesia terbagi menjadi tiga zona waktu (WIB, WITA, dan WIT).'
};
function showGeoDetail(key) {
  playClick();
  const box = document.getElementById('geo-detail-box');
  if (box && GEO_DETAIL_DATA[key]) {
    box.innerHTML = GEO_DETAIL_DATA[key];
    box.classList.remove('info-box-pop');
    void box.offsetWidth;
    box.classList.add('info-box-pop');
  }
  if (typeof recordPosActivity === 'function' && GEO_DETAIL_DATA[key]) recordPosActivity('b', 2, key);
}

/* ── Detail 7 Manfaat Laut Sub C ── */
const MANFAAT_LAUT_DATA = [
  '<b>1. Sumber ikan dan makanan laut lainnya:</b> Laut Nusantara kaya akan ikan tuna, cakalang, udang, cumi-cumi, dan rumput laut yang menjadi sumber protein bergizi bagi masyarakat Indonesia.',
  '<b>2. Tempat wisata bahari:</b> Keindahan pantai, terumbu karang, dan bawah laut Indonesia (seperti Raja Ampat, Bali, Bunaken, dan Labuan Bajo) menarik wisatawan dari seluruh dunia.',
  '<b>3. Sumber energi alternatif:</b> Angin laut yang kencang serta arus dan gelombang laut dapat dimanfaatkan sebagai pembangkit listrik ramah lingkungan.',
  '<img src="iconapp/iconkapal.png" alt="Kapal" class="icon-kapal-inline"> <b>4. Penghubung antarpulau:</b> Sebagai negara kepulauan, laut menjadi jalur transportasi kapal feri dan kapal barang yang menyatukan pulau-pulau dari Sabang sampai Merauke.',
  '<b>5. Sumber daya lepas pantai (minyak bumi dan gas bumi):</b> Di bawah dasar laut Indonesia tersimpan cadangan minyak bumi dan gas alam yang diolah untuk kebutuhan energi nasional.',
  '<b>6. Sumber garam:</b> Air laut yang melimpah dengan bantuan sinar matahari tropis diolah oleh petani garam menjadi garam konsumsi dan bahan baku industri.',
  '<b>7. Sumber ilmu dan penelitian kelautan:</b> Keanekaragaman biota laut dan ekosistem terumbu karang Indonesia menjadi laboratorium alam bagi para ilmuwan dan pelajar.'
];
function showManfaatDetail(idx, chipEl) {
  playClick();
  document.querySelectorAll('.manfaat-chip.clickable-chip').forEach(c => c.classList.remove('active-chip'));
  if (chipEl) chipEl.classList.add('active-chip');
  const box = document.getElementById('manfaat-detail-box');
  if (box && MANFAAT_LAUT_DATA[idx]) {
    box.innerHTML = MANFAAT_LAUT_DATA[idx];
    box.classList.remove('info-box-pop');
    void box.offsetWidth;
    box.classList.add('info-box-pop');
  }
  if (typeof recordPosActivity === 'function' && MANFAAT_LAUT_DATA[idx]) recordPosActivity('c', 2, 'm_' + idx);
}

/* ============================================================
   VIDEO SIMULASI
============================================================ */
function simulasiVideo() {
  playNotif();
  alert('Video Pembelajaran\n\n"Bentuk Wilayah Indonesia"\n\n(Ini adalah simulasi. Pada implementasi nyata, tambahkan tag <video>atau link YouTube embed di sini.)');
}

const MATERI_A_YT_ID = 'Taev-JhGjHs';
let _materiAVideoThumbHTML = '';

// Putar video YouTube Materi A langsung di dalam kartu (click-to-load embed)
function playMateriVideoA() {
  const box = document.getElementById('yt-materi-a-box');
  if (!box || box.querySelector('iframe')) return;
  if (!_materiAVideoThumbHTML) _materiAVideoThumbHTML = box.innerHTML;
  playClick();
  pauseBgMusicForGame();
  box.innerHTML = `<iframe id="yt-materi-a-iframe" class="yt-embed-iframe" src="https://www.youtube.com/embed/${MATERI_A_YT_ID}?autoplay=1&rel=0" title="Video Pembelajaran: Membaca Peta" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  if (typeof recordPosActivity === 'function') recordPosActivity('a', 1, 'video_play');
}

// Hentikan video YouTube Materi A saat berpindah pos/tab/layar agar suara tidak bocor
function stopMateriVideoA() {
  const box = document.getElementById('yt-materi-a-box');
  if (!box || !box.querySelector('iframe')) return;
  if (_materiAVideoThumbHTML) {
    box.innerHTML = _materiAVideoThumbHTML;
  }
  resumeBgMusicAfterGame();
}

/* ============================================================
   D3.js + TopoJSON PETA INDONESIA
   Sumber data: Natural Earth via topojson/world-atlas
   + Data provinsi Indonesia dari github.com/superpikar/indonesia-geojson
============================================================ */
let mapInitialized = false;
let svgD3, projection, pathGen, zoomBehavior, gMap;

/* ============================================================
   PULAU CATEGORY MAPPING
   Klik SATU PROVINSI → seluruh pulau besar menyala bersama.
   7 kategori: Sumatera, Jawa, Kalimantan, Sulawesi, Papua, Maluku, Bali
============================================================ */
function getRawName(properties) {
  const p = properties || {};
  return p.provinsi || p.Provinsi || p.name || p.Name
    || p.NAME || p.province || p.PROVINCE
    || p.PROVINSI || p.propinsi || p.state || p.STATE || '';
}

function getPulauCategory(name) {
  if (!name) return 'other';
  const n = name.toLowerCase().trim();

  // ── SUMATERA ──
  if (n.includes('aceh') || n.includes('sumatra') || n.includes('sumatera') ||
    n.includes('riau') || n.includes('kepulauan riau') || n.includes('jambi') ||
    n.includes('bengkulu') || n.includes('lampung') ||
    n.includes('bangka') || n.includes('belitung') ||
    n.includes('north sumatra') || n.includes('west sumatra') || n.includes('south sumatra'))
    return 'Sumatera';

  // ── BALI & NUSA TENGGARA (pisah dari Jawa) ──
  if (n === 'bali' || n.includes('nusa tenggara') || n.includes('ntb') || n.includes('ntt') ||
    n.includes('east nusa') || n.includes('west nusa') ||
    n.includes('lombok') || n.includes('sumbawa') || n.includes('flores') || n.includes('timor'))
    return 'Bali';

  // ── JAWA (setelah cek Bali agar Bali tidak masuk Jawa) ──
  if (n.includes('jawa') || n.includes('java') || n.includes('jakarta') ||
    n.includes('banten') || n.includes('yogyakarta') ||
    n === 'di jakarta' || n === 'dki jakarta')
    return 'Jawa';

  // ── KALIMANTAN ──
  if (n.includes('kalimantan') || n.includes('borneo') ||
    n.includes('north kalimantan') || n.includes('east kalimantan') ||
    n.includes('west kalimantan') || n.includes('south kalimantan') ||
    n.includes('central kalimantan'))
    return 'Kalimantan';

  // ── SULAWESI ──
  if (n.includes('sulawesi') || n.includes('celebes') || n.includes('gorontalo') ||
    n.includes('north sulawesi') || n.includes('south sulawesi') ||
    n.includes('central sulawesi') || n.includes('southeast sulawesi') ||
    n.includes('west sulawesi'))
    return 'Sulawesi';

  // ── MALUKU (sebelum Papua agar tidak overlap) ──
  if (n.includes('maluku') || n.includes('moluccas') ||
    n.includes('north maluku') || n.includes('maluku utara') ||
    n.includes('ternate') || n.includes('ambon') || n.includes('halmahera'))
    return 'Maluku';

  // ── PAPUA ──
  if (n.includes('papua') || n.includes('irian') || n.includes('jayapura') ||
    n.includes('merauke') || n.includes('sorong') || n.includes('manokwari') ||
    n.includes('west papua') || n.includes('papua barat') ||
    n.includes('papua tengah') || n.includes('papua selatan') ||
    n.includes('papua pegunungan') || n.includes('papua barat daya'))
    return 'Papua';

  return 'other';
}

/* ============================================================
   DATA INFORMASI LENGKAP 7 PULAU BESAR
   Berisi: letak geografis, batas samudra, fakta menarik
============================================================ */
const PULAU_INFO = {
  'Sumatera': {
    emoji: '',
    tagline: 'Pulau Terbesar Ketiga di Indonesia',
    letak: 'Di sebelah barat berbatasan dengan Samudra Hindia, di sebelah timur dengan Selat Malaka, di utara dengan Laut Andaman, dan di selatan dengan Selat Sunda.',
    geografi: 'Membentang ±1.790 km dari barat laut ke tenggara. Di tengahnya terdapat Pegunungan Bukit Barisan yang panjang.',
    fakta: ['Barat: Samudra Hindia', 'Timur: Selat Malaka', 'Utara: Laut Andaman', 'Selatan: Selat Sunda', 'Gunung Kerinci (3.805 m), tertinggi di Sumatra', 'Danau Toba (danau vulkanik terbesar di dunia)', '<img src="iconapp/iconmacan.png" alt="Harimau" class="icon-fauna-inline"> harimau sumatra (terancam punah)', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±473.481 km²'],
    provinsi: '10 provinsi: Aceh, Sumut, Sumbar, Riau, Kepri, Jambi, Sumsel, Babel, Bengkulu, Lampung'
  },
  'Jawa': {
    emoji: '<img src="iconapp/icongunungberapi.png" alt="Jawa" class="icon-fauna-stamp">',
    tagline: 'Pulau Terpadat di Indonesia',
    letak: 'Di sebelah utara berbatasan dengan Laut Jawa, di sebelah selatan dengan Samudra Hindia, di barat dengan Selat Sunda, dan di timur dengan Selat Bali.',
    geografi: 'Pulau paling subur di Indonesia karena banyak gunung berapi aktif yang menyuburkan tanah. Dihuni sekitar 150 juta jiwa.',
    fakta: ['Utara: Laut Jawa', 'Selatan: Samudra Hindia', 'Barat: Selat Sunda', 'Timur: Selat Bali', 'Jakarta: ibu kota Indonesia', '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> 29 gunung berapi aktif', '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> Gunung Semeru (3.676 m)', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±138.793 km²'],
    provinsi: '6 provinsi: DKI Jakarta, Banten, Jawa Barat, Jawa Tengah, DI Yogyakarta, Jawa Timur',
    budaya: {
      daerah: 'Kabupaten Kendal, Jawa Tengah',
      pengantar: 'Selain memiliki bentang alam yang subur, Pulau Jawa juga kaya akan tradisi lokal. Di Kabupaten Kendal, Jawa Tengah, terdapat tiga tradisi khas yang dipengaruhi oleh letak wilayah dan mata pencaharian warganya.',
      daftar: [
        {
          judul: 'Weh-wehan',
          lokasi: 'Kaliwungu, Kab. Kendal',
          desc: 'Weh-wehan dilaksanakan setiap 11 Rabiulawal sampai malam 12 Rabiulawal untuk memperingati Maulid Nabi Muhammad saw. Tradisi khas masyarakat Kecamatan Kaliwungu ini dilakukan sejak sesudah Asar hingga Isya dengan saling berbagi dan bertukar makanan. Tradisi yang sudah berjalan ratusan tahun ini memperkuat identitas Kaliwungu sebagai Kota Santri yang rukun dan guyub.'
        },
        {
          judul: 'Syawalan',
          lokasi: 'Kaliwungu, Kab. Kendal',
          desc: 'Syawalan merupakan tradisi setelah Idulfitri yang berawal dari peringatan wafatnya (<i>haul</i>) ulama besar Kaliwungu, Kiai Guru, dengan prosesi yang dipusatkan di makam beliau. Tradisi yang telah berlangsung puluhan tahun ini kini menjadi milik masyarakat luas, bukan hanya warga sekitar.'
        },
        {
          judul: 'Sedekah Laut',
          lokasi: 'Pesisir Utara, Kab. Kendal',
          desc: 'Sedekah laut adalah tradisi ungkapan syukur masyarakat pesisir pantai utara Jawa Tengah, termasuk di wilayah pesisir Kabupaten Kendal, atas hasil laut yang melimpah. Di banyak daerah pantura Jawa Tengah, tradisi syukuran laut ini juga kerap dikenal sebagai bagian dari perayaan syawalan masyarakat pesisir.'
        }
      ],
      kaitanGeografis: 'Jika diamati dari letak wilayahnya, tradisi <i>weh-wehan</i> dan <i>syawalan</i> berpusat di Kaliwungu yang berada di kawasan dalam atau jalur kota sebagai Kota Santri. Sementara itu, <i>sedekah laut</i> tumbuh dari kehidupan para nelayan di wilayah pesisir utara. Hal ini membuktikan bahwa letak geografis dan mata pencaharian penduduk turut membentuk tradisi masyarakatnya.'
    }
  },
  'Kalimantan': {
    emoji: '',
    tagline: 'Pulau Terbesar Ketiga di Dunia',
    letak: 'Di sebelah utara berbatasan dengan Laut China Selatan, di selatan dengan Laut Jawa, di barat dengan Laut Natuna dan Selat Karimata, dan di timur dengan Selat Makassar.',
    geografi: 'Dibagi tiga negara: Indonesia (Kalimantan), Malaysia (Sabah dan Sarawak), dan Brunei Darussalam. Bagian Indonesia adalah yang terluas.',
    fakta: ['Utara: Laut China Selatan', 'Selatan: Laut Jawa', 'Barat: Laut Natuna dan Selat Karimata', 'Timur: Selat Makassar', '<img src="iconapp/iconorangutan.png" alt="Orangutan" class="icon-fauna-inline"> Rumah orangutan dan bekantan', '70% hutan hujan tropis', 'Sungai Kapuas (1.143 km), sungai terpanjang di Indonesia', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±539.460 km²'],
    provinsi: '5 provinsi: Kalbar, Kalteng, Kalsel, Kaltim (Ibu Kota Nusantara), Kaltara'
  },
  'Sulawesi': {
    emoji: '',
    tagline: 'Pulau Berbentuk Unik Seperti Huruf K',
    letak: 'Di sebelah barat berbatasan dengan Selat Makassar, di utara dengan Laut Sulawesi, di timur dengan Laut Banda dan Laut Maluku, dan di selatan dengan Laut Flores.',
    geografi: 'Bentuknya sangat unik karena terdiri atas empat semenanjung. Tidak ada wilayah Sulawesi yang berjarak lebih dari 90 km dari pantai.',
    fakta: ['Barat: Selat Makassar', 'Utara: Laut Sulawesi dan Laut Filipina', 'Timur: Laut Banda dan Laut Maluku', 'Selatan: Laut Flores dan Teluk Bone', 'anoa (kerbau kecil endemik Sulawesi)', 'babirusa (babi unik dengan taring melengkung)', 'Danau Matano (terdalam ke-8 di dunia)', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±180.681 km²'],
    provinsi: '6 provinsi: Sulut, Gorontalo, Sulteng, Sulbar, Sulsel, Sultra'
  },
  'Papua': {
    emoji: '',
    tagline: 'Pulau Terbesar di Indonesia, Ke-2 di Dunia',
    letak: 'Di sebelah utara berbatasan dengan Samudra Pasifik, di selatan dengan Laut Arafura, di barat dengan Laut Seram dan Teluk Cenderawasih, dan di timur berbatasan darat dengan Papua Nugini.',
    geografi: 'Bagian barat Pulau Papua adalah Indonesia, sedangkan bagian timurnya adalah Papua Nugini. Di tengah terbentang Pegunungan Jayawijaya yang bersalju.',
    fakta: ['Utara: Samudra Pasifik', 'Selatan: Laut Arafura', 'Barat: Laut Seram dan Teluk Cenderawasih', 'Timur: Perbatasan Papua Nugini', 'Puncak Jaya (4.884 m), tertinggi di Indonesia', 'Satu-satunya tempat bersalju di Indonesia', 'burung cenderawasih ("burung surga")', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±416.990 km²'],
    provinsi: '6 provinsi: Papua, Papua Barat, Papua Selatan, Papua Tengah, Papua Pegunungan, Papua Barat Daya'
  },
  'Maluku': {
    emoji: '',
    tagline: 'Kepulauan Rempah-Rempah Dunia',
    letak: 'Di sebelah barat berbatasan dengan Laut Banda, di utara dengan Laut Maluku dan Laut Filipina, di selatan dengan Laut Timor dan Laut Arafura, dan di timur dengan Laut Seram.',
    geografi: 'Terdiri atas ribuan pulau kecil di Laut Banda dan Laut Maluku. Dahulu disebut "<i>Spice Islands</i>" karena kaya cengkih dan pala.',
    fakta: ['Barat: Laut Banda', 'Utara: Laut Maluku dan Laut Filipina', 'Selatan: Laut Timor dan Laut Arafura', 'Timur: Laut Seram', 'Penghasil cengkih dan pala terbaik dunia', 'Laut Banda (surga menyelam kelas dunia)', '<img src="iconapp/iconpulau.png" alt="Pulau" class="icon-pulau-inline"> Terdiri atas 1.027 pulau', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas: ±78.897 km²'],
    provinsi: '2 provinsi: Maluku (ibu kota: Ambon), Maluku Utara (ibu kota: Sofifi)'
  },
  'Bali': {
    emoji: '<img src="iconapp/iconpulau.png" alt="Bali" class="icon-fauna-stamp">',
    tagline: 'Pulau Dewata, Ikon Wisata Indonesia',
    letak: 'Di sebelah utara berbatasan dengan Laut Bali, di selatan dengan Samudra Hindia, di barat dengan Selat Bali (memisahkan dari Jawa), di timur dengan Selat Lombok.',
    geografi: 'Pulau kecil namun terkenal di seluruh dunia. Di kelompok ini termasuk juga kepulauan Nusa Tenggara (NTB dan NTT) yang membentang ke timur.',
    fakta: ['Utara: Laut Bali', 'Selatan: Samudra Hindia', 'Barat: Selat Bali (dari Jawa)', 'Timur: Selat Lombok (ke Lombok)', '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> Gunung Agung (3.031 m), gunung berapi aktif', 'Mayoritas penduduk Pulau Bali beragama Hindu (NTB dan NTT beragam budaya serta agama)', 'Seni dan budaya terkaya di Indonesia', '<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> Luas Bali: ±5.780 km²'],
    provinsi: '3 provinsi: Bali (Denpasar), Nusa Tenggara Barat (Mataram), Nusa Tenggara Timur (Kupang)'
  }
};

/* ── WARNA TIAP PULAU ── */
const PULAU_COLORS = {
  Sumatera: '#FF7043',
  Jawa: '#43A047',
  Kalimantan: '#1E88E5',
  Sulawesi: '#8E24AA',
  Papua: '#F57C00',
  Maluku: '#00838F',
  Bali: '#D81B60',
  other: '#66BB6A'
};
const PULAU_COLORS_HOVER = {
  Sumatera: '#BF360C',
  Jawa: '#1B5E20',
  Kalimantan: '#0D47A1',
  Sulawesi: '#4A148C',
  Papua: '#E65100',
  Maluku: '#004D40',
  Bali: '#880E4F',
  other: '#2E7D32'
};

let currentSelected = null;
let currentMapLayer = 'pulau'; // 'pulau' | 'zonawaktu' | 'astronomis' | 'gunungapi'
let rulerModeActive = false;
let rulerPoints = []; // [{ name, coords: [lon, lat] }]
let currentZoomScale = 1;
let gTimezone, gAstronomis, gVolcano, gRuler;

/* ── KATEGORI ZONA WAKTU PER PROVINSI ── */
const TIMEZONE_COLORS = {
  WIB: '#29B6F6',
  WITA: '#FFB300',
  WIT: '#AB47BC'
};
const TIMEZONE_COLORS_HOVER = {
  WIB: '#0277BD',
  WITA: '#EF6C00',
  WIT: '#6A1B9A'
};

function getProvinceTimezone(rawName) {
  if (!rawName) return 'WITA';
  const n = rawName.toLowerCase().trim();
  const cat = getPulauCategory(rawName);
  if (cat === 'Sumatera' || cat === 'Jawa') return 'WIB';
  if (cat === 'Papua' || cat === 'Maluku') return 'WIT';
  if (cat === 'Sulawesi' || cat === 'Bali') return 'WITA';
  if (cat === 'Kalimantan') {
    if (n.includes('barat') || n.includes('west') || n.includes('tengah') || n.includes('central')) {
      return 'WIB';
    }
    return 'WITA';
  }
  return 'WITA';
}

function getProvinceBaseFill(d) {
  const rawName = getRawName(d.properties);
  if (currentMapLayer === 'zonawaktu') {
    const tz = getProvinceTimezone(rawName);
    return TIMEZONE_COLORS[tz] || '#29B6F6';
  }
  if (currentMapLayer === 'astronomis') {
    return '#80CBC4';
  }
  if (currentMapLayer === 'gunungapi') {
    return '#A5D6A7';
  }
  const cat = getPulauCategory(rawName);
  return PULAU_COLORS[cat] || PULAU_COLORS.other;
}

function getProvinceHoverFill(d) {
  const rawName = getRawName(d.properties);
  if (currentMapLayer === 'zonawaktu') {
    const tz = getProvinceTimezone(rawName);
    return TIMEZONE_COLORS_HOVER[tz] || '#0277BD';
  }
  if (currentMapLayer === 'astronomis') {
    return '#26A69A';
  }
  if (currentMapLayer === 'gunungapi') {
    return '#66BB6A';
  }
  const cat = getPulauCategory(rawName);
  return PULAU_COLORS_HOVER[cat] || PULAU_COLORS_HOVER.other;
}

function initMap() {
  if (mapInitialized) return;
  mapInitialized = true;

  const container = document.getElementById('map-container');
  const W = container.clientWidth || 700;
  const H = Math.max(260, Math.round(W * 0.55));

  svgD3 = d3.select('#map-svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('width', W).attr('height', H);

  // Latar laut (klik di laut juga bisa untuk mode penggaris skala)
  svgD3.append('rect')
    .attr('class', 'ocean-bg')
    .attr('width', W).attr('height', H)
    .attr('fill', '#B3E5FC').attr('rx', 16)
    .on('click', function (event) {
      if (rulerModeActive) {
        handleMapRulerClick(event, 'Titik Laut Nusantara');
      }
    });

  // Garis grid
  const gridG = svgD3.append('g').attr('class', 'grid').attr('pointer-events', 'none');
  for (let i = 1; i < 5; i++) {
    gridG.append('line').attr('x1', W * i / 5).attr('y1', 0).attr('x2', W * i / 5).attr('y2', H)
      .attr('stroke', '#80DEEA').attr('stroke-width', .7).attr('stroke-dasharray', '7,5').attr('opacity', .6);
    gridG.append('line').attr('x1', 0).attr('y1', H * i / 4).attr('x2', W).attr('y2', H * i / 4)
      .attr('stroke', '#80DEEA').attr('stroke-width', .7).attr('stroke-dasharray', '7,5').attr('opacity', .6);
  }

  // Proyeksi Mercator, dipusatkan ke Indonesia
  projection = d3.geoMercator()
    .center([118, -2])       // pusat bujur/lintang Indonesia
    .scale(W * 0.95)         // skala awal
    .translate([W / 2, H / 2]);

  pathGen = d3.geoPath().projection(projection);

  gMap = svgD3.append('g').attr('class', 'map-group');

  // Lapisan latar peta dunia & negara/benua tetangga (warna pucat agar fokus tetap pada Indonesia)
  const gWorldBg = gMap.append('g')
    .attr('class', 'world-bg-layer')
    .attr('pointer-events', 'none');

  if (typeof topojson !== 'undefined') {
    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(worldTopo => {
        if (!worldTopo || !worldTopo.objects || !worldTopo.objects.countries) return;
        const countries = topojson.feature(worldTopo, worldTopo.objects.countries).features
          .filter(f => String(f.id) !== '360'); // Kecualikan Indonesia (dirender tajam dari GeoJSON sendiri)

        gWorldBg.selectAll('.world-country-bg')
          .data(countries)
          .enter()
          .append('path')
          .attr('class', 'world-country-bg')
          .attr('d', pathGen)
          .attr('fill', '#D8E6F2')
          .attr('stroke', '#B8CFE3')
          .attr('stroke-width', 0.55)
          .attr('opacity', 0.78);

        // Label konteks 2 Benua & 2 Samudra (halus di latar belakang)
        const geoContextLabels = [
          { text: 'BENUA ASIA', lon: 103.5, lat: 14.5, size: 10, color: '#607D8B' },
          { text: 'BENUA AUSTRALIA', lon: 132.5, lat: -21.0, size: 10, color: '#607D8B' },
          { text: 'SAMUDRA HINDIA', lon: 96.5, lat: -12.5, size: 8.5, color: '#0277BD' },
          { text: 'SAMUDRA PASIFIK', lon: 139.0, lat: 9.5, size: 8.5, color: '#0277BD' }
        ];
        geoContextLabels.forEach(lbl => {
          const pt = projection([lbl.lon, lbl.lat]);
          if (!pt) return;
          gWorldBg.append('text')
            .attr('x', pt[0])
            .attr('y', pt[1])
            .attr('text-anchor', 'middle')
            .attr('font-family', 'Mulish, sans-serif')
            .attr('font-weight', '900')
            .attr('font-size', lbl.size)
            .attr('letter-spacing', '1.2px')
            .attr('fill', lbl.color)
            .attr('opacity', 0.55)
            .text(lbl.text);
        });
      })
      .catch(() => { /* Jika offline, peta Indonesia tetap tampil normal */ });
  }

  // Zoom behavior (drag + scroll/pinch)
  zoomBehavior = d3.zoom()
    .scaleExtent([0.5, 12])
    .on('zoom', (event) => {
      gMap.attr('transform', event.transform);
      currentZoomScale = event.transform.k || 1;
      updateScaleBarUI(currentZoomScale);
      if (rulerModeActive && rulerPoints.length > 0) {
        updateRulerDynamicScale(currentZoomScale);
      }
    });
  svgD3.call(zoomBehavior);

  // Tooltip
  const tooltip = document.getElementById('map-tooltip');
  const hideMapTooltip = () => { if (tooltip) tooltip.classList.remove('show'); };
  const canHoverMap = () => window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  window.addEventListener('scroll', hideMapTooltip, { passive: true });

  // ── Muat GeoJSON provinsi Indonesia ──
  const GEO_URL = 'https://raw.githubusercontent.com/muhammadedi599-hub/indonesia-geojson/refs/heads/master/indonesia-province-simple.json';

  d3.json(GEO_URL)
    .then(geoData => {
      document.getElementById('map-loading').style.display = 'none';
      container.style.minHeight = '0';

      // Render setiap provinsi
      gMap.selectAll('.province')
        .data(geoData.features)
        .enter()
        .append('path')
        .attr('class', 'province')
        .attr('d', pathGen)
        .attr('fill', d => getProvinceBaseFill(d))
        .attr('stroke', '#fff')
        .attr('stroke-width', 0.6)
        .style('cursor', 'pointer')
        .style('transition', 'filter .2s')
        .on('mouseover', function (event, d) {
          const rawName = getRawName(d.properties);
          const cat = getPulauCategory(rawName);
          const tz = getProvinceTimezone(rawName);
          d3.select(this)
            .attr('fill', getProvinceHoverFill(d))
            .attr('stroke-width', 1.6);

          if (!canHoverMap()) {
            hideMapTooltip();
            return;
          }

          let provName = rawName && rawName !== '?' ? rawName
            : Object.values(d.properties || {}).find(v => typeof v === 'string' && v.length > 2 && v !== '?') || '-';

          if (rulerModeActive) {
            tooltip.innerHTML = `<strong><img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-inline"> ${provName}</strong><span style="font-size:11px;color:#E65100;font-weight:800;">Klik untuk menaruh titik ukur penggaris!</span>`;
          } else if (currentMapLayer === 'zonawaktu') {
            tooltip.innerHTML = `<strong><img src="iconapp/iconjam.png" alt="Jam" class="icon-jam-inline"> Zona ${tz}</strong><span style="font-size:11px;color:#666;">Provinsi: ${provName}</span><br><span style="font-size:11px;color:#0288D1;font-weight:700;">Klik untuk info zona waktu!</span>`;
          } else {
            const groupLabel = cat !== 'other' ? `<strong>${getPulauLabel(cat)}</strong>` : '<strong><img src="iconapp/iconpulau.png" alt="Pulau" class="icon-pulau-inline"> Provinsi Indonesia</strong>';
            tooltip.innerHTML =`${groupLabel}<br><span style="font-size:11px;color:#666;">Provinsi: ${provName}</span><br><span style="font-size:11px;color:#1565C0;font-weight:700;">Klik untuk info lengkap!</span>`;
          }
          tooltip.classList.add('show');
        })
        .on('mousemove', function (event) {
          if (!canHoverMap()) return;
          const tw = tooltip.offsetWidth || 200;
          const th = tooltip.offsetHeight || 60;
          let x = event.clientX + 16;
          let y = event.clientY - 14;
          if (x + tw > window.innerWidth) x = event.clientX - tw - 16;
          if (y + th > window.innerHeight) y = window.innerHeight - th - 8;
          if (y < 8) y = 8;
          tooltip.style.left = x + 'px';
          tooltip.style.top = y + 'px';
        })
        .on('mouseout', function (event, d) {
          const rawName = getRawName(d.properties);
          const cat = getPulauCategory(rawName);
          const isSelected = currentMapLayer === 'pulau' && currentSelected === cat;
          d3.select(this)
            .attr('fill', isSelected
              ? PULAU_COLORS_HOVER[cat] || PULAU_COLORS_HOVER.other
              : getProvinceBaseFill(d) + (currentMapLayer === 'pulau' && currentSelected && currentSelected !== cat ? 'BB' : ''))
            .attr('stroke-width', isSelected ? 2.2 : 0.6);
          tooltip.classList.remove('show');
        })
        .on('click', function (event, d) {
          hideMapTooltip();
          const rawName = getRawName(d.properties);
          let provName = rawName && rawName !== '?' ? rawName : 'Wilayah Pulau';
          if (rulerModeActive) {
            event.stopPropagation();
            handleMapRulerClick(event, provName);
            return;
          }
          if (currentMapLayer === 'zonawaktu') {
            const tz = getProvinceTimezone(rawName);
            highlightTimezoneRegion(tz);
            return;
          }
          const cat = getPulauCategory(rawName);
          if (PULAU_INFO[cat]) focusPulau(cat);
        });

      // Label laut & komponen peta dasar
      addMapLabels(W, H);
      addSeaLabels(W, H);

      // Render grup SVG untuk 3 Layer Tematik & Penggaris Skala
      buildThematicLayersSVG(W, H);

      addCompassRose(W, H);
      addScaleBar(W, H);

      playNotif();
    })
    .catch(err => {
      console.warn('GeoJSON load error:', err);
      document.getElementById('map-loading').innerHTML =
        `<div style="text-align:center;padding:20px;font-family:'Mulish',sans-serif;color:#1565C0;">
          <div style="margin-bottom:10px;"><img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-card"></div>
          <div style="font-weight:800;font-size:16px;">Peta memerlukan koneksi internet</div>
          <div style="font-size:13px;margin-top:6px;color:#546E7A;">Data peta di-load dari GitHub.<br>Pastikan perangkat terhubung ke internet,<br>lalu refresh halaman.</div>
        </div>`;
    });
}

function getPulauDisplayName(cat) {
  return cat === 'Sumatera' ? 'Sumatra' : cat;
}

function getPulauLabel(cat) {
  const info = PULAU_INFO[cat];
  const disp = getPulauDisplayName(cat);
  return info ? info.emoji + ' ' + disp : '<img src="iconapp/iconpulau.png" alt="Pulau" class="icon-pulau-inline"> ' + disp;
}

function resetHighlight() {
  currentSelected = null;
  if (gMap) {
    gMap.selectAll('.province')
      .transition().duration(280)
      .attr('fill', d => {
        const c = getPulauCategory(getRawName(d.properties));
        return PULAU_COLORS[c] || PULAU_COLORS.other;
      })
      .attr('stroke-width', 0.6)
      .attr('stroke', '#fff');
  }
  const popup = document.getElementById('pulau-popup');
  popup.classList.remove('show');
  // Sembunyikan maskot bubble juga
  const maskotWrap = document.getElementById('pp-maskot-wrap');
  if (maskotWrap) maskotWrap.style.display = 'none';
}

function addMapLabels(W, H) {
  /*
   * Label pulau besar — INTERAKTIF
   * Setiap label:
   *   • Bisa diklik  → focusPulau(cat)
   *   • Hover        → pindah warna + scale up via CSS transition
   *   • Tooltip mini → muncul di atas label saat hover
   *
   * Struktur per label:
   *   { name, cat, lon, lat, size }
   *   • name : teks yang ditampilkan di peta
   *   • cat  : key PULAU_INFO / PULAU_COLORS
   *   • lon/lat : koordinat tengah pulau (hasil analisis centroid)
   *   • size : font-size dasar
   */
  const labels = [
    { name: 'Sumatra', cat: 'Sumatera', lon: 103.0, lat: 0.5, size: 13 },
    { name: 'Jawa', cat: 'Jawa', lon: 110.5, lat: -7.4, size: 12 },
    { name: 'Kalimantan', cat: 'Kalimantan', lon: 114.5, lat: 0.5, size: 13 },
    { name: 'Sulawesi', cat: 'Sulawesi', lon: 121.5, lat: -2.0, size: 12 },
    { name: 'Papua', cat: 'Papua', lon: 137.5, lat: -4.0, size: 13 },
    { name: 'Maluku', cat: 'Maluku', lon: 128.5, lat: -3.5, size: 10 },
    { name: 'Bali', cat: 'Bali', lon: 115.2, lat: -8.6, size: 9 },
  ];

  // Label nama pulau dihilangkan — klik area pulau sudah cukup untuk navigasi.
}

function addCompassRose(W, H) {
  const cx = 44, cy = H - 46;
  const g = svgD3.append('g').attr('transform', `translate(${cx},${cy})`);
  g.append('circle').attr('r', 26).attr('fill', 'rgba(255,255,255,.88)').attr('stroke', '#1565C0').attr('stroke-width', 1.8);
  // Panah N
  g.append('polygon').attr('points', '0,-22 4,-7 -4,-7').attr('fill', '#E53935');
  g.append('polygon').attr('points', '0,22 4,7 -4,7').attr('fill', '#1565C0');
  g.append('polygon').attr('points', '-22,0 -7,-4 -7,4').attr('fill', '#1565C0');
  g.append('polygon').attr('points', '22,0 7,-4 7,4').attr('fill', '#1565C0');
  g.append('circle').attr('r', 4).attr('fill', '#fff').attr('stroke', '#333').attr('stroke-width', 1);
  // Label arah mata angin: U (atas), S (bawah), B (kiri), T (kanan)
  g.append('text').attr('x', 0).attr('y', -28)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'auto')
    .attr('font-family', 'Mulish,sans-serif').attr('font-weight', '900')
    .attr('font-size', 10).attr('fill', '#E53935').attr('pointer-events', 'none').text('U');
  g.append('text').attr('x', 0).attr('y', 37)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'auto')
    .attr('font-family', 'Mulish,sans-serif').attr('font-weight', '900')
    .attr('font-size', 10).attr('fill', '#1565C0').attr('pointer-events', 'none').text('S');
  g.append('text').attr('x', -33).attr('y', 4)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
    .attr('font-family', 'Mulish,sans-serif').attr('font-weight', '900')
    .attr('font-size', 10).attr('fill', '#1565C0').attr('pointer-events', 'none').text('B');
  g.append('text').attr('x', 33).attr('y', 4)
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
    .attr('font-family', 'Mulish,sans-serif').attr('font-weight', '900')
    .attr('font-size', 10).attr('fill', '#1565C0').attr('pointer-events', 'none').text('T');
}

function addSeaLabels(W, H) {
  /*
   * Label nama laut — ditambahkan ke gMap agar ikut pan & zoom
   * Font kecil (6px) dan koordinat digeser agar tidak menutupi label pulau:
   *   Pulau: Sumatra(103,0.5) Jawa(110.5,-7.4) Kalimantan(114.5,0.5)
   *          Sulawesi(121.5,-2) Papua(137.5,-4) Maluku(128.5,-3.5) Bali(115.2,-8.6)
   */
  const seaLabels = [
    // Utara — area bebas dari label pulau
    { name: 'Laut China Selatan', lon: 108.0, lat: 8.2 },
    { name: 'Laut Natuna', lon: 106.5, lat: 4.5 },
    { name: 'Laut Sulawesi', lon: 122.0, lat: 5.2 },
    // Barat-tengah
    { name: 'Laut Jawa', lon: 109.5, lat: -4.6 },  // sedikit di atas lat Jawa(-7.4)
    // Timur Jawa / selatan Bali — ruang sempit, geser ke kiri Flores
    { name: 'Laut Bali', lon: 114.6, lat: -7.3 },  // kiri label Bali
    { name: 'Laut Flores', lon: 120.5, lat: -8.4 },  // bawah Sulawesi
    { name: 'Laut Sawu', lon: 121.8, lat: -10.8 },
    // Tengah-timur
    { name: 'Laut Banda', lon: 126.5, lat: -6.8 },  // bawah Maluku(-3.5)
    { name: 'Laut Buru', lon: 126.2, lat: -3.2 },  // atas Banda, kiri Maluku
    { name: 'Laut Seram', lon: 130.2, lat: -3.0 },  // kanan Maluku
    // Timur jauh
    { name: 'Laut Maluku', lon: 127.2, lat: 1.8 },
    { name: 'Laut Halmahera', lon: 130.5, lat: 1.2 },
    { name: 'Laut Arafura', lon: 136.5, lat: -8.2 },
    { name: 'Laut Timor', lon: 129.5, lat: -10.8 },
  ];

  const seaG = gMap.append('g').attr('class', 'sea-labels').attr('pointer-events', 'none');

  seaLabels.forEach(l => {
    const proj = projection([l.lon, l.lat]);
    if (!proj) return;
    const [x, y] = proj;

    // Halo putih tipis agar terbaca
    seaG.append('text')
      .attr('x', x).attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-family', 'Mulish, sans-serif')
      .attr('font-weight', '600')
      .attr('font-size', 6)
      .attr('stroke', 'rgba(255,255,255,0.85)')
      .attr('stroke-width', 2)
      .attr('stroke-linejoin', 'round')
      .attr('fill', 'none')
      .text(l.name);

    // Teks biru italic
    seaG.append('text')
      .attr('x', x).attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-family', 'Mulish, sans-serif')
      .attr('font-weight', '600')
      .attr('font-size', 6)
      .attr('fill', '#0277BD')
      .attr('font-style', 'italic')
      .text(l.name);
  });
}

function addScaleBar(W, H) {
  const g = svgD3.append('g')
    .attr('class', 'map-scale-bar-widget')
    .attr('transform', `translate(${W - 182},${H - 42})`)
    .style('cursor', 'pointer')
    .on('click', () => toggleMapRuler());

  // Card background
  g.append('rect')
    .attr('width', 170)
    .attr('height', 34)
    .attr('rx', 10)
    .attr('fill', 'rgba(255,255,255,0.94)')
    .attr('stroke', '#1565C0')
    .attr('stroke-width', 1.5);

  // Ikon & Teks Rasio Skala & Zoom di bagian atas
  g.append('image')
    .attr('href', 'iconapp/iconpenggaris.png')
    .attr('x', 18)
    .attr('y', 3)
    .attr('width', 11)
    .attr('height', 11);

  g.append('text')
    .attr('id', 'sb-ratio-text')
    .attr('x', 91)
    .attr('y', 11)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'Mulish,sans-serif')
    .attr('font-weight', '900')
    .attr('font-size', 8.5)
    .attr('fill', '#1565C0')
    .text('Skala 1:32.000.000 (1x)');

  // Batang penggaris hitam-putih (3 cm pada peta = 114px)
  const barX = 16, barY = 16, barW = 96, barH = 5;
  g.append('rect')
    .attr('x', barX).attr('y', barY)
    .attr('width', barW / 2).attr('height', barH)
    .attr('fill', '#1A237E').attr('stroke', '#1A237E').attr('stroke-width', 0.8);
  g.append('rect')
    .attr('x', barX + barW / 2).attr('y', barY)
    .attr('width', barW / 2).attr('height', barH)
    .attr('fill', '#FFD600').attr('stroke', '#1A237E').attr('stroke-width', 0.8);

  // Teks ekuivalen cm ke km di bawah batang
  g.append('text')
    .attr('id', 'sb-dist-text')
    .attr('x', 85)
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'Mulish,sans-serif')
    .attr('font-weight', '800')
    .attr('font-size', 8)
    .attr('fill', '#37474F')
    .text('1 cm = 320 km  |  3 cm ≈ 960 km');
}

function updateScaleBarUI(k = 1) {
  const zoomK = Math.max(0.5, k);
  const kmPerCm = Math.max(10, Math.round(320 / zoomK));
  const scaleDenom = (kmPerCm * 100000).toLocaleString('id-ID');
  const barKm = (kmPerCm * 3).toLocaleString('id-ID');
  const zoomStr = zoomK.toFixed(1).replace('.0', '') + 'x';

  const ratioEl = document.getElementById('sb-ratio-text');
  const distEl = document.getElementById('sb-dist-text');
  if (ratioEl) {
    ratioEl.textContent = `Skala 1:${scaleDenom} (${zoomStr})`;
  }
  if (distEl) {
    distEl.textContent = `1 cm = ${kmPerCm.toLocaleString('id-ID')} km | 3 cm ≈ ${barKm} km`;
  }
}

// ── Data batas per pulau untuk tab "Letak" ──────────────────
// Format: [ { arah, label, warna } ]
const PULAU_BATAS = {
  Sumatera: [
    { arah: 'U', label: 'Laut Andaman & Selat Malaka bagian utara', warna: '#1565C0' },
    { arah: 'S', label: 'Selat Sunda (memisahkan dari Pulau Jawa)', warna: '#1565C0' },
    { arah: 'B', label: 'Samudra Hindia (samudra luas tak berbatas)', warna: '#0277BD' },
    { arah: 'T', label: 'Selat Malaka (jalur pelayaran tersibuk dunia)', warna: '#1565C0' },
  ],
  Jawa: [
    { arah: 'U', label: 'Laut Jawa (laut dangkal yang tenang)', warna: '#1565C0' },
    { arah: 'S', label: 'Samudra Hindia (ombak besar, laut terbuka)', warna: '#0277BD' },
    { arah: 'B', label: 'Selat Sunda (memisahkan dari Sumatra)', warna: '#1565C0' },
    { arah: 'T', label: 'Selat Bali (memisahkan dari Pulau Bali)', warna: '#1565C0' },
  ],
  Kalimantan: [
    { arah: 'U', label: 'Laut China Selatan dan Malaysia/Brunei', warna: '#1565C0' },
    { arah: 'S', label: 'Laut Jawa', warna: '#1565C0' },
    { arah: 'B', label: 'Laut Natuna & Selat Karimata', warna: '#1565C0' },
    { arah: 'T', label: 'Selat Makassar (memisahkan dari Sulawesi)', warna: '#1565C0' },
  ],
  Sulawesi: [
    { arah: 'U', label: 'Laut Sulawesi & Laut Filipina', warna: '#1565C0' },
    { arah: 'S', label: 'Laut Flores & Teluk Bone', warna: '#1565C0' },
    { arah: 'B', label: 'Selat Makassar (memisahkan dari Kalimantan)', warna: '#1565C0' },
    { arah: 'T', label: 'Laut Banda & Laut Maluku', warna: '#1565C0' },
  ],
  Papua: [
    { arah: 'U', label: 'Samudra Pasifik (samudra terluas di bumi)', warna: '#0277BD' },
    { arah: 'S', label: 'Laut Arafura', warna: '#1565C0' },
    { arah: 'B', label: 'Laut Seram & Teluk Cenderawasih', warna: '#1565C0' },
    { arah: 'T', label: 'Papua Nugini (negara tetangga, perbatasan darat)', warna: '#2E7D32' },
  ],
  Maluku: [
    { arah: 'U', label: 'Laut Maluku & Laut Filipina', warna: '#1565C0' },
    { arah: 'S', label: 'Laut Timor & Laut Arafura', warna: '#1565C0' },
    { arah: 'B', label: 'Laut Banda', warna: '#1565C0' },
    { arah: 'T', label: 'Laut Seram & Pasifik barat', warna: '#1565C0' },
  ],
  Bali: [
    { arah: 'U', label: 'Laut Bali', warna: '#1565C0' },
    { arah: 'S', label: 'Samudra Hindia (pantai selatan yang indah)', warna: '#0277BD' },
    { arah: 'B', label: 'Selat Bali (memisahkan dari Pulau Jawa)', warna: '#1565C0' },
    { arah: 'T', label: 'Selat Lombok (memisahkan dari Pulau Lombok)', warna: '#1565C0' },
  ],
};

const ARAH_FULL = { U: 'Utara', S: 'Selatan', B: 'Barat', T: 'Timur' };

// ── Switch tab di popup pulau ────────────────────────────────
function switchPpTab(tab, btn) {
  playClick();
  // Nonaktifkan semua
  document.querySelectorAll('.pp-tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.pp-tab-btn').forEach(b => { b.classList.remove('active'); b.style.background = '#F5F5F5'; b.style.color = '#546E7A'; });
  // Aktifkan yang dipilih
  document.getElementById('pp-panel-' + tab).classList.add('active');
  btn.classList.add('active');
  const color = btn.dataset.color || '#1565C0';
  btn.style.background = color;
  btn.style.color = '#fff';
}

// ── Toast Stempel Pulau ─────────────────────────────────────
let toastTimer = null;
function showStempelToast(cat) {
  const toast = document.getElementById('peta-stempel-toast');
  if (!toast) return;
  const iconEl = document.getElementById('toast-stamp-icon');
  const nameEl = document.getElementById('toast-stamp-name');

  const icons = {
    'Sumatera': '<img src="iconapp/iconmacan.png" alt="Sumatera" class="icon-fauna-stamp">',
    'Jawa': '<img src="iconapp/icongunungberapi.png" alt="Jawa" class="icon-fauna-stamp">',
    'Kalimantan': '<img src="iconapp/iconorangutan.png" alt="Kalimantan" class="icon-fauna-stamp">',
    'Sulawesi': '', 'Papua': '', 'Maluku': '<img src="iconapp/iconkapal.png" alt="Maluku" class="icon-fauna-stamp">', 'Bali': '<img src="iconapp/iconpulau.png" alt="Bali" class="icon-fauna-stamp">'
  };

  if (iconEl) iconEl.innerHTML = icons[cat] || '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-card">';
  if (nameEl) nameEl.textContent = `Pulau ${getPulauDisplayName(cat)} berhasil dicap di paspor jurnalmu.`;

  toast.style.display = 'flex';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 2600);
}

// ── Fokus ke pulau + isi 3 tab popup ───────────────────────
function focusPulau(cat) {
  playClick();
  markPulauVisited(cat);
  showStempelToast(cat);
  currentSelected = cat;

  // Highlight: provinsi terpilih terang, yang lain redup
  if (gMap) {
    gMap.selectAll('.province')
      .transition().duration(280)
      .attr('fill', d => {
        const c = getPulauCategory(getRawName(d.properties));
        if (c === cat) return PULAU_COLORS_HOVER[c];
        return PULAU_COLORS[c] ? PULAU_COLORS[c] + 'BB' : '#66BB6ABB';
      })
      .attr('stroke-width', d => {
        const c = getPulauCategory(getRawName(d.properties));
        return c === cat ? 2.2 : 0.4;
      })
      .attr('stroke', d => {
        const c = getPulauCategory(getRawName(d.properties));
        return c === cat ? '#fff' : 'rgba(255,255,255,0.5)';
      });
  }

  // Update tombol aktif di island-btn-row
  document.querySelectorAll('.island-btn').forEach(b => b.classList.remove('active-island'));
  const activeBtn = document.querySelector(`.island-btn[data-cat="${cat}"]`);
  if (activeBtn) activeBtn.classList.add('active-island');

  const info = PULAU_INFO[cat];
  const batas = PULAU_BATAS[cat];
  if (!info) return;

  const color = PULAU_COLORS_HOVER[cat] || '#1565C0';
  const colorLight = PULAU_COLORS[cat] || '#66BB6A';

  // ── Header ──────────────────────────────────────────────
  const emojiEl = document.getElementById('pp-emoji');
  if (emojiEl) {
    emojiEl.innerHTML = info.emoji;
    emojiEl.style.display = info.emoji ? '' : 'none';
    emojiEl.classList.remove('pp-emoji-bounce');
    void emojiEl.offsetWidth;
    emojiEl.classList.add('pp-emoji-bounce');
  }
  document.getElementById('pp-title').textContent = 'Pulau ' + getPulauDisplayName(cat);
  document.getElementById('pp-title').style.color = color;
  document.getElementById('pp-tagline').textContent = info.tagline;

  // ── Tab nav — warna sesuai pulau ────────────────────────
  const tabBtns = document.querySelectorAll('.pp-tab-btn');
  tabBtns.forEach(b => { b.dataset.color = color; });
  // Reset ke tab pertama
  document.querySelectorAll('.pp-tab-panel').forEach(p => p.classList.remove('active'));
  tabBtns.forEach(b => { b.classList.remove('active'); b.style.background = '#F5F5F5'; b.style.color = '#546E7A'; });
  document.getElementById('pp-panel-letak').classList.add('active');
  tabBtns[0].classList.add('active'); tabBtns[0].style.background = color; tabBtns[0].style.color = '#fff';

  // ── Tab 1: Letak (batas per arah, staggered 40ms) ───────
  if (batas) {
    document.getElementById('pp-batas-list').innerHTML = batas.map((b, idx) => `
      <div class="pp-batas-item pp-stagger-item" style="animation-delay:${idx * 40}ms;">
        <div class="pp-batas-arah" style="background:${color};">${b.arah}</div>
        <div>
          <div style="font-size:11px;font-weight:900;color:${color};letter-spacing:.4px;">${ARAH_FULL[b.arah]}</div>
          <div style="font-size:13px;font-weight:700;color:#374151;line-height:1.5;">${b.label}</div>
        </div>
      </div>`).join('');
  }

  // ── Tab 2: Geografi ─────────────────────────────────────
  document.getElementById('pp-geografi-text').textContent = info.geografi;
  document.getElementById('pp-provinsi-box').innerHTML =
    `<div style="font-size:11px;font-weight:900;color:${color};text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;"><img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-inline"> Pembagian Wilayah</div>
     ${info.provinsi}`;

  // ── Tab 3: Fakta Menarik (staggered 40ms) ───────────────
  document.getElementById('pp-fakta-grid').innerHTML = info.fakta.map((f, i) => `
    <div class="pp-fakta-item pp-stagger-item" style="border-left-color:${color};animation-delay:${i * 40}ms;">
      ${f}
    </div>`).join('');

  // ── Tab 4: Budaya Lokal (khusus pulau yang punya data budaya) ──
  const tabBudayaBtn = document.getElementById('pp-tab-budaya');
  const budayaWrap = document.getElementById('pp-budaya-wrap');
  if (tabBudayaBtn && budayaWrap) {
    if (info.budaya) {
      tabBudayaBtn.style.display = '';
      const b = info.budaya;
      budayaWrap.innerHTML = `
        <div class="pp-budaya-banner pp-stagger-item">
          <div class="pp-budaya-banner-title">Budaya Lokal: ${b.daerah}</div>
          <p class="pp-budaya-banner-sub">${b.pengantar}</p>
        </div>
        <div class="pp-budaya-list">
          ${b.daftar.map((item, idx) => `
            <div class="pp-budaya-card pp-stagger-item" style="border-left-color:${color};animation-delay:${(idx + 1) * 40}ms;">
              <div class="pp-budaya-card-head">
                <span class="pp-budaya-title">${item.judul}</span>
                <span class="pp-budaya-badge">${item.lokasi}</span>
              </div>
              <p class="pp-budaya-desc">${item.desc}</p>
            </div>`).join('')}
        </div>
        <div class="pp-budaya-geo pp-stagger-item" style="animation-delay:160ms;">
          <div class="pp-budaya-geo-title">Kaitan dengan Letak Geografis</div>
          <p class="pp-budaya-geo-text">${b.kaitanGeografis}</p>
        </div>`;
    } else {
      tabBudayaBtn.style.display = 'none';
      budayaWrap.innerHTML = '';
    }
  }

  // ── Tampilkan popup ──────────────────────────────────────
  const popup = document.getElementById('pulau-popup');
  popup.style.borderColor = color;
  popup.classList.add('show');
  popup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // ── Maskot speech bubble ──────────────────────────────────
  const maskotWrap = document.getElementById('pp-maskot-wrap');
  const maskotImg = document.getElementById('pp-maskot-img');
  const maskotText = document.getElementById('pp-maskot-text');
  if (maskotWrap && PULAU_MASKOT_MSG[cat]) {
    const poses = {
      'Sumatera': 'mengarahkan v2.webp', 'Jawa': 'bawa buku.webp',
      'Kalimantan': 'terbang menghadap ke kiri.webp', 'Sulawesi': 'mengarahkan.webp',
      'Papua': 'yeay benar.webp', 'Maluku': 'pose jempol bagus.webp', 'Bali': 'yeay benar.webp'
    };
    const poseFile = poses[cat] || 'mengarahkan v2.webp';
    maskotImg.src = 'assets/maskot/' + poseFile;
    maskotImg.classList.toggle('flip-h', poseFile.includes('ke kiri'));
    maskotText.textContent = PULAU_MASKOT_MSG[cat];
    maskotWrap.style.display = 'flex';
    // Re-trigger animation
    maskotWrap.style.animation = 'none';
    void maskotWrap.offsetHeight;
    maskotWrap.style.animation = '';
  }

  playBenar();
}

function zoomMap(factor) {
  playClick();
  if (!svgD3) return;
  svgD3.transition().duration(380).call(zoomBehavior.scaleBy, factor);
}
function resetZoom() {
  playClick();
  if (!svgD3) return;
  svgD3.transition().duration(450).call(zoomBehavior.transform, d3.zoomIdentity);
}

/* ============================================================
   ★ JELAJAH PETA v2.0: MULTI-LAYER PETA TEMATIK & PENGGARIS SKALA
============================================================ */

// Data Pin Astronomis & Khatulistiwa
const ASTRO_PINS_DATA = {
  khatulistiwa: {
    id: 'khatulistiwa',
    lon: 109.34, lat: 0.0,
    icon:'', label:'Tugu Khatulistiwa (0°)',
    badge:'GARIS KHATULISTIWA (LINTANG 0°)',
    title: 'Tugu Khatulistiwa (Pontianak dan Bonjol) – Lintang 0°',
    desc: 'Garis khatulistiwa (ekuator 0°) membelah bumi menjadi belahan utara dan selatan. Di Indonesia, garis ini melewati Bonjol (Sumatra Barat), Pontianak (Kalimantan Barat), Sulawesi Tengah, dan Halmahera (Maluku Utara). Akibatnya, Indonesia beriklim tropis dengan sinar matahari sepanjang tahun dan hanya memiliki dua musim (hujan dan kemarau).'
  },
  utara: {
    id: 'utara',
    lon: 95.11, lat: 6.08,
    labelPos: 'top',
    icon:'', label:'6° LU (P. Rondo)',
    badge: '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> BATAS ASTRONOMIS PALING UTARA (6° LU)',
    title: 'Pulau Rondo/Sabang (Aceh) – 6°04\' Lintang Utara',
    desc: 'Titik paling utara wilayah Indonesia berada pada koordinat <b>6°04\' lintang utara (LU)</b> di Pulau Rondo (wilayah Sabang, Provinsi Aceh). Wilayah ini berbatasan langsung dengan Laut Andaman dan pintu masuk Selat Malaka.'
  },
  selatan: {
    id: 'selatan',
    lon: 122.87, lat: -10.80,
    icon:'', label:'11° LS (P. Rote)',
    badge: '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> BATAS ASTRONOMIS PALING SELATAN (11° LS)',
    title: 'Pulau Rote (Pulau Ndana, NTT) – 11° Lintang Selatan',
    desc: 'Titik paling selatan Indonesia terletak pada koordinat <b>11° lintang selatan (LS)</b> di Pulau Ndana, gugus Pulau Rote, Provinsi Nusa Tenggara Timur. Di sebelah selatannya terbentang Samudra Hindia dan Benua Australia.'
  },
  barat: {
    id: 'barat',
    lon: 94.95, lat: 5.55,
    labelPos: 'bottom',
    icon:'', label:'95° BT (Sabang)',
    badge: '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> BATAS ASTRONOMIS PALING BARAT (95° BT)',
    title: 'Ujung Barat Nusantara – 95° Bujur Timur',
    desc: 'Batas paling barat kepulauan Indonesia berada pada garis bujur 95° bujur timur (BT) di ujung barat Aceh (Pulau Breueh dan Sabang). Dari titik inilah ungkapan "Dari Sabang sampai Merauke" dimulai.'
  },
  timur: {
    id: 'timur',
    lon: 141.0, lat: -7.50,
    icon:'', label:'141° BT (Merauke)',
    badge: '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> BATAS ASTRONOMIS PALING TIMUR (141° BT)',
    title: 'Perbatasan Merauke dan Jayapura (Papua) – 141° Bujur Timur',
    desc: 'Batas paling timur Indonesia adalah garis lurus vertikal pada koordinat 141° bujur timur (BT) yang memisahkan wilayah Papua (Indonesia) dengan negara tetangga Papua Nugini. Rentang 95°BT hingga 141°BT (46° bujur) inilah yang membuat Indonesia memiliki tiga zona waktu.'
  }
};

// Data Pin Gunung Berapi (Ring of Fire) & Potensi Maritim-Agraris
const VOLCANO_POTENSI_DATA = [
  {
    id: 'kerinci',
    type: 'volcano',
    lon: 101.26, lat: -1.69,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Kerinci',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> GUNUNG BERAPI TERTINGGI DI INDONESIA • 3.805 M',
    title: 'Gunung Kerinci (Sumatra Barat dan Jambi)',
    desc: 'Gunung berapi aktif tertinggi di Indonesia (3.805 mdpl) di jajaran Pegunungan Bukit Barisan. Abu vulkanik Gunung Kerinci membuat tanah di lerengnya sangat subur sehingga menjadi perkebunan teh dan kopi Kayu Aro yang terkenal di dunia.',
    meta:'Kaitan Agraris: Menyuburkan lahan perkebunan teh, kopi, dan kayu manis di Sumatra.'
  },
  {
    id: 'krakatau',
    type: 'volcano',
    lon: 105.42, lat: -6.10,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Krakatau',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> GUNUNG API LAUT SELAT SUNDA • 813 M',
    title: 'Gunung Anak Krakatau (Selat Sunda)',
    desc: 'Terletak di tengah perairan Selat Sunda yang memisahkan Pulau Sumatra dan Pulau Jawa. Letusan Krakatau pada tahun 1883 terkenal ke seluruh dunia dan mineral vulkaniknya menyuburkan pesisir Lampung serta Banten.',
    meta:'Kaitan Geografis: Berada tepat di jalur strategis pertemuan Selat Sunda dan Samudra Hindia.'
  },
  {
    id: 'merapi',
    type: 'volcano',
    lon: 110.44, lat: -7.54,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Merapi',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> GUNUNG BERAPI PALING AKTIF • 2.930 M',
    title: 'Gunung Merapi (Jawa Tengah dan DI Yogyakarta)',
    desc: 'Salah satu gunung berapi paling aktif di dunia. Meskipun warga harus selalu waspada saat erupsi, material abu vulkanik Gunung Merapi membawa mineral alami yang membuat tanah persawahan dan kebun sayur di sekitarnya sangat subur.',
    meta:'Jawaban Soal HOTS: Abu vulkanik gunung berapi menyuburkan tanah sehingga lerengnya menjadi pusat kegiatan agraris.'
  },
  {
    id: 'semeru',
    type: 'volcano',
    lon: 112.92, lat: -8.10,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Semeru',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> PUNCAK TERTINGGI PULAU JAWA • 3.676 M',
    title: 'Gunung Semeru (Jawa Timur)',
    desc: 'Gunung tertinggi di Pulau Jawa (3.676 mdpl). Kawasan lereng Semeru dan Bromo memiliki tanah vulkanik yang sangat produktif untuk pertanian kentang, kubis, apel, dan padi.',
    meta:'Kaitan Agraris: Mendukung Jawa Timur sebagai salah satu lumbung pangan utama nasional.'
  },
  {
    id: 'agung',
    type: 'volcano',
    lon: 115.50, lat: -8.34,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Agung',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> GUNUNG TERTINGGI DI PULAU BALI • 3.031 M',
    title: 'Gunung Agung (Karangasem, Bali)',
    desc: 'Titik tertinggi di Pulau Dewata (3.031 mdpl). Tanah vulkanik dan mata air dari pegunungan Bali mengalir mengairi sistem persawahan tradisional <i>Subak</i> yang diakui dunia (UNESCO).',
    meta:'Budaya Agraris: Melahirkan tradisi irigasi sawah <i>Subak</i> yang harmonis dengan alam.'
  },
  {
    id: 'rinjani',
    type: 'volcano',
    lon: 116.46, lat: -8.41,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Rinjani',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> IKON PETA PROVINSI NTB • 3.726 M',
    title: 'Gunung Rinjani (Pulau Lombok, NTB)',
    desc: 'Gunung berapi tertinggi kedua di Indonesia (3.726 mdpl) dengan danau kawah Segara Anak. Pada Peta Provinsi NTB di buku paket (Submateri A), Gunung Rinjani ditandai dengan simbol segitiga merah pada area tata warna cokelat tua.',
    meta: '<img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-inline"> Kaitan Membaca Peta: Contoh nyata simbol segitiga gunung api dan warna cokelat dataran tinggi.'
  },
  {
    id: 'gamalama',
    type: 'volcano',
    lon: 127.33, lat: 0.80,
    icon: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">',
    shortName: 'Gn. Gamalama',
    tag: '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> GUNUNG API KEPULAUAN REMPAH • 1.715 M',
    title: 'Gunung Gamalama (Pulau Ternate, Maluku Utara)',
    desc: 'Gunung berapi yang membentuk seluruh Pulau Ternate. Berkat tanah vulkaniknya yang kaya mineral dan iklim laut tropis, Maluku menjadi penghasil rempah cengkih dan pala terbaik di dunia sejak berabad-abad lalu.',
    meta:'Kaitan Sejarah dan Agraris: Tanah vulkanik kepulauan yang melahirkan kejayaan rempah Nusantara.'
  },
  {
    id: 'jayawijaya',
    type: 'snow',
    lon: 137.18, lat: -4.08,
    icon:'',
    shortName: 'Puncak Jaya',
    tag:'PUNCAK TERTINGGI DI INDONESIA • 4.884 M',
    title: 'Puncak Jaya/Pegunungan Jayawijaya (Papua Tengah)',
    desc: 'Bukan gunung berapi, melainkan pegunungan lipatan tertinggi di Indonesia (4.884 mdpl). Karena puncaknya sangat tinggi, suhu udaranya sangat dingin hingga terdapat salju atau gletser abadi meski berada di negara tropis.',
    meta: '<img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-inline"> Tata Warna Peta: Digambarkan dengan warna cokelat sangat tua/putih di tengah Pulau Papua.'
  },
  {
    id: 'natuna',
    type: 'maritim',
    lon: 108.00, lat: 4.00,
    icon:'',
    shortName: 'Migas dan Ikan Natuna',
    tag: '<img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-inline"> POTENSI NEGARA MARITIM • SUMBER DAYA LEPAS PANTAI',
    title: 'Laut Natuna (Perikanan dan Migas Lepas Pantai)',
    desc: 'Perairan strategis di sebelah barat Kalimantan yang menyimpan cadangan gas alam terbesar serta kekayaan ikan laut lepas. Menunjukkan manfaat laut Indonesia sebagai sumber energi dan pangan.',
    meta: '<img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-inline"> Manfaat Laut #1 dan #5: Sumber ikan laut melimpah serta cadangan minyak dan gas bumi lepas pantai.'
  },
  {
    id: 'rajaampat',
    type: 'maritim',
    lon: 130.51, lat: -0.50,
    icon:'',
    shortName: 'Bahari Raja Ampat',
    tag: '<img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-inline"> POTENSI NEGARA MARITIM • WISATA DAN PENELITIAN LAUT',
    title: 'Kepulauan Raja Ampat (Papua Barat Daya)',
    desc: 'Rumah bagi 75% spesies terumbu karang dunia, menjadi bukti nyata kekayaan Indonesia sebagai negara maritim untuk wisata bahari kelas dunia sekaligus laboratorium penelitian ilmu kelautan.',
    meta:'Manfaat Laut #2 dan #7: Tempat wisata bahari dan sumber penelitian ekosistem kelautan.'
  },
  {
    id: 'lumbungpadi',
    type: 'agraris',
    lon: 107.60, lat: -6.50,
    icon:'',
    shortName: 'Lumbung Padi dan Sawah',
    tag:'POTENSI NEGARA AGRARIS • DATARAN RENDAH SUBUR',
    title: 'Dataran Rendah dan Persawahan Subur Nusantara',
    desc: 'Pada tata warna peta, wilayah dataran rendah digambarkan dengan warna hijau. Di sinilah sungai-sungai membawa endapan tanah vulkanik sehingga menjadi hamparan sawah penghasil beras utama bagi rakyat Indonesia.',
    meta:'Ciri Negara Agraris: Memiliki lahan sawah luas dan masyarakatnya bercocok tanam.'
  }
];

function buildThematicLayersSVG(W, H) {
  if (!gMap) return;

  // ── 1. LAYER ZONA WAKTU (WIB, WITA, WIT) ─────────────────────
  gTimezone = gMap.append('g').attr('class', 'layer-timezone').style('display', 'none');

  // Garis pembatas zona waktu pada peta (sekitar bujur 113.5°BT dan 127.5°BT)
  const tzBounds = [
    { lon: 113.5, labelLeft: 'WIB (UTC+7)', labelRight: 'WITA (UTC+8)' },
    { lon: 126.5, labelLeft: 'WITA (UTC+8)', labelRight: 'WIT (UTC+9)' }
  ];

  tzBounds.forEach(b => {
    const pTop = projection([b.lon, 8.5]);
    const pBot = projection([b.lon, -11.8]);
    if (!pTop || !pBot) return;

    // Halo putih
    gTimezone.append('line')
      .attr('x1', pTop[0]).attr('y1', pTop[1])
      .attr('x2', pBot[0]).attr('y2', pBot[1])
      .attr('stroke', 'rgba(255,255,255,0.85)')
      .attr('stroke-width', 4)
      .attr('pointer-events', 'none');

    // Garis putus-putus batas waktu
    gTimezone.append('line')
      .attr('x1', pTop[0]).attr('y1', pTop[1])
      .attr('x2', pBot[0]).attr('y2', pBot[1])
      .attr('stroke', '#1A237E')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '6,4')
      .attr('pointer-events', 'none');
  });

  // Badge Zona Waktu di atas peta
  const isMobTz = window.innerWidth <= 600;
  const tzBadges = [
    { tz: 'WIB', title: 'WIB (UTC+7)', sub: isMobTz ? 'Sumatra • Jawa • Kalbar' : 'Sumatra • Jawa • Kalbar/Kalteng', lon: isMobTz ? 102.5 : 103.5, lat: 6.2, color: '#0288D1' },
    { tz: 'WITA', title: 'WITA (UTC+8)', sub: isMobTz ? 'Kaltim • Sulawesi • Bali' : 'Kaltim/Kalsel • Sulawesi • Bali, NTB, NTT', lon: 119.5, lat: 6.2, color: '#EF6C00' },
    { tz: 'WIT', title: 'WIT (UTC+9)', sub: isMobTz ? 'Maluku • Papua (+2 Jam)' : 'Maluku • Papua (+2 Jam dari WIB)', lon: isMobTz ? 136.5 : 134.5, lat: 6.2, color: '#7B1FA2' }
  ];

  tzBadges.forEach(b => {
    const pt = projection([b.lon, b.lat]);
    if (!pt) return;
    const gB = gTimezone.append('g')
      .attr('class', 'svg-pin-node')
      .attr('transform', `translate(${pt[0]},${pt[1]})`)
      .on('click', (e) => { e.stopPropagation(); highlightTimezoneRegion(b.tz); });

    gB.append('rect')
      .attr('x', isMobTz ? -45 : -72).attr('y', isMobTz ? -15 : -18)
      .attr('width', isMobTz ? 90 : 144).attr('height', isMobTz ? 28 : 34)
      .attr('rx', isMobTz ? 8 : 10)
      .attr('fill', b.color)
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', isMobTz ? 1.5 : 2);

    gB.append('text')
      .attr('x', 0).attr('y', isMobTz ? -2 : -3)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Fredoka One, sans-serif')
      .attr('font-size', isMobTz ? 8.5 : 10.5)
      .attr('fill', '#FFFFFF')
      .text(''+ b.title);

    gB.append('text')
      .attr('x', 0).attr('y', isMobTz ? 8 : 9)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Mulish, sans-serif')
      .attr('font-weight', '800')
      .attr('font-size', isMobTz ? 5.5 : 6.5)
      .attr('fill', 'rgba(255,255,255,0.92)')
      .text(b.sub);
  });

  // ── 2. LAYER ASTRONOMIS & GARIS KHATULISTIWA 0° ─────────────
  gAstronomis = gMap.append('g').attr('class', 'layer-astronomis').style('display', 'none');

  // Bingkai 6°LU, 11°LS, 95°BT, 141°BT
  const pNW = projection([95, 6]);
  const pSE = projection([141, -11]);
  if (pNW && pSE) {
    gAstronomis.append('rect')
      .attr('x', pNW[0]).attr('y', pNW[1])
      .attr('width', pSE[0] - pNW[0])
      .attr('height', pSE[1] - pNW[1])
      .attr('fill', 'rgba(0, 150, 136, 0.05)')
      .attr('stroke', '#00796B')
      .attr('stroke-width', 1.6)
      .attr('stroke-dasharray', '6,4')
      .attr('pointer-events', 'none');
  }

  // Garis Khatulistiwa 0° menyala
  const eqLeft = projection([92, 0]);
  const eqRight = projection([144, 0]);
  if (eqLeft && eqRight) {
    // Glow belakang garis khatulistiwa
    gAstronomis.append('line')
      .attr('x1', eqLeft[0]).attr('y1', eqLeft[1])
      .attr('x2', eqRight[0]).attr('y2', eqRight[1])
      .attr('stroke', 'rgba(255, 214, 0, 0.65)')
      .attr('stroke-width', 7)
      .attr('pointer-events', 'none');

    gAstronomis.append('line')
      .attr('class', 'equator-line-anim')
      .attr('x1', eqLeft[0]).attr('y1', eqLeft[1])
      .attr('x2', eqRight[0]).attr('y2', eqRight[1])
      .attr('stroke', '#D50000')
      .attr('stroke-width', 2.6)
      .attr('stroke-dasharray', '10,5')
      .attr('pointer-events', 'none');

    // Label Garis Khatulistiwa
    const eqMid = projection([115.5, 0]);
    if (eqMid) {
      const gEqLbl = gAstronomis.append('g')
        .attr('transform', `translate(${eqMid[0]},${eqMid[1] - 12})`)
        .attr('pointer-events', 'none');
      gEqLbl.append('rect')
        .attr('x', -86).attr('y', -9)
        .attr('width', 172).attr('height', 17)
        .attr('rx', 8)
        .attr('fill', '#D50000')
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 1.2);
      gEqLbl.append('text')
        .attr('x', 0).attr('y', 2)
        .attr('text-anchor', 'middle')
        .attr('font-family', 'Mulish, sans-serif')
        .attr('font-weight', '900')
        .attr('font-size', 8)
        .attr('fill', '#FFFFFF')
        .text('GARIS KHATULISTIWA (LINTANG 0°)');
    }
  }

  // Render 5 Pin Astronomis Interaktif
  Object.values(ASTRO_PINS_DATA).forEach(pin => {
    const pt = projection([pin.lon, pin.lat]);
    if (!pt) return;
    const gPin = gAstronomis.append('g')
      .attr('class', 'svg-pin-node astro-svg-pin')
      .attr('data-astro-id', pin.id)
      .attr('transform', `translate(${pt[0]},${pt[1]})`)
      .on('click', (e) => {
        e.stopPropagation();
        selectAstroPin(pin.id);
      });

    gPin.append('circle')
      .attr('r', 12)
      .attr('fill', pin.id === 'khatulistiwa' ? '#FF6F00' : '#00796B')
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 2);

    gPin.append('text')
      .attr('x', 0).attr('y', 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', 11)
      .text(pin.icon);

    // Pill label di atas atau bawah pin agar tidak saling menimpa
    const isTopLbl = pin.labelPos === 'top';
    gPin.append('rect')
      .attr('x', -42).attr('y', isTopLbl ? -28 : 14)
      .attr('width', 84).attr('height', 14)
      .attr('rx', 7)
      .attr('fill', 'rgba(0, 77, 64, 0.92)');

    gPin.append('text')
      .attr('x', 0).attr('y', isTopLbl ? -18.5 : 23.5)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Mulish, sans-serif')
      .attr('font-weight', '800')
      .attr('font-size', 7)
      .attr('fill', '#FFFFFF')
      .text(pin.label);
  });

  // ── 3. LAYER GUNUNG API (RING OF FIRE) & POTENSI ALAM ───────
  gVolcano = gMap.append('g').attr('class', 'layer-volcano').style('display', 'none');

  // Garis Sabuk Ring of Fire (Busur Sunda - Banda - Maluku)
  const ringCoords = [
    [95.5, 5.5], [99.0, 2.0], [101.26, -1.69], [103.5, -4.5],
    [105.42, -6.10], [107.6, -7.2], [110.44, -7.54], [112.92, -8.10],
    [115.50, -8.34], [116.46, -8.41], [121.0, -8.6], [125.0, -8.2],
    [129.0, -6.5], [129.5, -3.5], [127.33, 0.80], [125.0, 1.5]
  ];
  const ringPoints = ringCoords.map(c => projection(c)).filter(Boolean);
  const lineGen = d3.line().curve(d3.curveCatmullRom.alpha(0.5));

  gVolcano.append('path')
    .attr('d', lineGen(ringPoints))
    .attr('fill', 'none')
    .attr('stroke', 'rgba(255, 87, 34, 0.35)')
    .attr('stroke-width', 12)
    .attr('stroke-linecap', 'round')
    .attr('pointer-events', 'none');

  gVolcano.append('path')
    .attr('d', lineGen(ringPoints))
    .attr('fill', 'none')
    .attr('stroke', '#D84315')
    .attr('stroke-width', 2.4)
    .attr('stroke-dasharray', '6,4')
    .attr('pointer-events', 'none');

  // Render Pin Gunung & Potensi
  VOLCANO_POTENSI_DATA.forEach(item => {
    const pt = projection([item.lon, item.lat]);
    if (!pt) return;

    const gV = gVolcano.append('g')
      .attr('class', 'svg-pin-node volcano-svg-pin')
      .attr('data-vid', item.id)
      .attr('transform', `translate(${pt[0]},${pt[1]})`)
      .on('click', (e) => {
        e.stopPropagation();
        selectVolcanoPin(item.id);
      });

    if (item.type === 'volcano') {
      // Simbol Segitiga Merah khas Peta untuk Gunung Berapi Aktif
      gV.append('circle')
        .attr('r', 13)
        .attr('fill', 'rgba(255, 255, 255, 0.92)')
        .attr('stroke', '#D50000')
        .attr('stroke-width', 2);
      gV.append('polygon')
        .attr('points', '0,-8 8,6 -8,6')
        .attr('fill', '#D50000');
    } else {
      const bgCol = item.type === 'maritim' ? '#0288D1' : item.type === 'agraris' ? '#2E7D32' : '#1565C0';
      gV.append('circle')
        .attr('r', 13)
        .attr('fill', bgCol)
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 2);
      gV.append('text')
        .attr('x', 0).attr('y', 4)
        .attr('text-anchor', 'middle')
        .attr('font-size', 11)
        .text(item.icon);
    }

    // Label nama singkat di bawah pin
    gV.append('rect')
      .attr('x', -36).attr('y', 14)
      .attr('width', 72).attr('height', 13)
      .attr('rx', 6)
      .attr('fill', 'rgba(38, 50, 56, 0.9)');

    gV.append('text')
      .attr('x', 0).attr('y', 22.8)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Mulish, sans-serif')
      .attr('font-weight', '800')
      .attr('font-size', 6.5)
      .attr('fill', '#FFFFFF')
      .text(item.shortName);
  });

  // Render tombol quick list di bawah panel gunung api
  renderVolcanoQuickList();

  // ── 4. LAYER PENGGARIS SKALA (RULER OVERLAY) ────────────────
  gRuler = gMap.append('g').attr('class', 'layer-ruler');
}

/* ── SWITCH LAYER TEMATIK ── */
function scrollToMapWorkspace() {
  const toolbar = document.getElementById('map-layer-toolbar');
  if (!toolbar) return;
  requestAnimationFrame(() => {
    const rect = toolbar.getBoundingClientRect();
    const targetY = Math.max(0, window.scrollY + rect.top - 10);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });
}

function switchMapLayer(layerName) {
  playClick();
  currentMapLayer = layerName;

  // Update tombol aktif di toolbar
  document.querySelectorAll('.map-layer-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.layer === layerName);
  });

  // Tampilkan/sembunyikan baris tombol 7 pulau
  const islandRow = document.getElementById('island-btn-row');
  if (islandRow) {
    islandRow.style.display = layerName === 'pulau' ? 'flex' : 'none';
  }

  // Tampilkan/sembunyikan legenda warna 7 pulau (hanya di mode 7 Pulau Besar)
  const pulauLegend = document.getElementById('map-pulau-legend');
  if (pulauLegend) {
    pulauLegend.style.display = layerName === 'pulau' ? 'block' : 'none';
  }

  // Sembunyikan popup pulau jika pindah keluar dari layer pulau
  const pulauPopup = document.getElementById('pulau-popup');
  if (layerName !== 'pulau' && pulauPopup) {
    pulauPopup.classList.remove('show');
    currentSelected = null;
  }

  // Toggle grup SVG tematik
  if (gTimezone) gTimezone.style('display', layerName === 'zonawaktu' ? 'block' : 'none');
  if (gAstronomis) gAstronomis.style('display', layerName === 'astronomis' ? 'block' : 'none');
  if (gVolcano) gVolcano.style('display', layerName === 'gunungapi' ? 'block' : 'none');

  // Update warna dasar provinsi sesuai layer aktif
  if (gMap) {
    gMap.selectAll('.province')
      .transition().duration(300)
      .attr('fill', d => getProvinceBaseFill(d))
      .attr('stroke-width', 0.6)
      .attr('stroke', '#fff');
  }

  // Tampilkan panel informasi sesuai layer
  const pZona = document.getElementById('panel-layer-zonawaktu');
  const pAstro = document.getElementById('panel-layer-astronomis');
  const pVolc = document.getElementById('panel-layer-gunungapi');

  if (pZona) pZona.style.display = layerName === 'zonawaktu' ? 'block' : 'none';
  if (pAstro) pAstro.style.display = layerName === 'astronomis' ? 'block' : 'none';
  if (pVolc) pVolc.style.display = layerName === 'gunungapi' ? 'block' : 'none';

  // Update teks balon Bimo/Tara & hint bar
  const bimoBubble = document.getElementById('map-bimo-bubble');
  const hintBar = document.getElementById('map-hint-bar');
  if (layerName === 'pulau') {
    if (bimoBubble) bimoBubble.innerHTML = 'Klik pulau di peta atau tombol pulau di bawah untuk melihat profil tujuh pulau besar. <img src="iconapp/iconpulau.png" alt="Pulau" class="icon-pulau-inline">';
    if (hintBar) hintBar.innerHTML = '<img src="iconapp/iconnunjuk.png" alt="Tunjuk" class="icon-nunjuk-inline"> Klik pulau di peta atau tombol pulau di atas untuk melihat informasi geografis dan mengoleksi stempel paspor.';
  } else if (layerName === 'zonawaktu') {
    if (bimoBubble) bimoBubble.innerHTML = 'Indonesia terbagi menjadi tiga zona waktu (WIB, WITA, WIT). Coba geser <i>slider</i> jam di bawah peta.';
    if (hintBar) hintBar.innerHTML = '<img src="iconapp/iconjam.png" alt="Jam" class="icon-jam-inline"> <b>Biru = WIB (UTC+7)</b> • <b>Kuning = WITA (UTC+8)</b> • <b>Ungu = WIT (UTC+9)</b>. Geser <i>slider</i> jam di bawah untuk simulasi.';
    updateTimezoneSimulator(document.getElementById('tz-hour-slider')?.value || 7);
  } else if (layerName === 'astronomis') {
    if (bimoBubble) bimoBubble.innerHTML = 'Lihat garis khatulistiwa (0°) berwarna merah menyala yang membelah Nusantara.';
    if (hintBar) hintBar.innerHTML = 'Klik lima pin titik astronomis di atas peta untuk mempelajari batas 6°LU–11°LS dan 95°BT–141°BT.';
  } else if (layerName === 'gunungapi') {
    if (bimoBubble) bimoBubble.innerHTML = 'Inilah jalur Cincin Api (<i>Ring of Fire</i>) yang membuat tanah pertanian Indonesia sangat subur. <img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline">';
    if (hintBar) hintBar.innerHTML = '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-inline"> Klik simbol segitiga merah (▲) gunung berapi atau ikon potensi maritim/agraris di atas peta.';
  }

  scrollToMapWorkspace();
}

/* ── LOGIKA LAYER 2: SIMULATOR 3 ZONA WAKTU ── */
function getPeriodInfo(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 11) return { icon:'', label:'Pagi hari'};
  if (h >= 11 && h < 15) return { icon:'', label:'Siang hari'};
  if (h >= 15 && h < 18) return { icon:'', label:'Sore hari'};
  return { icon:'', label:'Malam hari'};
}

function formatHourStr(hour, minStr = '00') {
  const h = ((hour % 24) + 24) % 24;
  return String(h).padStart(2, '0') + '.' + minStr;
}

function updateTimezoneSimulator(wibHourVal, customMinStr = '00') {
  const wibH = parseInt(wibHourVal, 10) || 0;
  const witaH = (wibH + 1) % 24;
  const witH = (wibH + 2) % 24;

  const pWib = getPeriodInfo(wibH);
  const pWita = getPeriodInfo(witaH);
  const pWit = getPeriodInfo(witH);

  const setClockUI = (suffix, h, p) => {
    const tEl = document.getElementById('tz-time-' + suffix);
    const iEl = document.getElementById('tz-icon-' + suffix);
    const pEl = document.getElementById('tz-period-' + suffix);
    if (tEl) tEl.textContent = formatHourStr(h, customMinStr);
    if (iEl) iEl.textContent = p.icon;
    if (pEl) pEl.textContent = p.label;
  };

  setClockUI('wib', wibH, pWib);
  setClockUI('wita', witaH, pWita);
  setClockUI('wit', witH, pWit);

  const storyEl = document.getElementById('tz-tara-story');
  if (storyEl) {
    let activity = 'sedang beraktivitas';
    if (wibH >= 6 && wibH <= 7) activity = 'bersiap berangkat ke sekolah';
    else if (wibH >= 8 && wibH <= 12) activity = 'sedang belajar di kelas';
    else if (wibH >= 13 && wibH <= 16) activity = 'pulang sekolah dan bermain';
    else if (wibH >= 18 && wibH <= 20) activity = 'makan malam dan belajar malam';
    else if (wibH >= 21 || wibH <= 4) activity = 'sedang tidur nyenyak';

    storyEl.innerHTML = `<b>Kata Tara:</b> Saat anak-anak di Jakarta dan Sumatra (WIB) pukul ${formatHourStr(wibH, customMinStr)} (${pWib.label.toLowerCase()}) ${activity}, teman-teman di Bali, Kalimantan Timur, dan Sulawesi (WITA) sudah pukul ${formatHourStr(witaH, customMinStr)} (${pWita.label.toLowerCase()}), dan di Maluku dan Papua (WIT) sudah pukul ${formatHourStr(witH, customMinStr)} (${pWit.label.toLowerCase()}).`;
  }
}

function setTimezoneToRealTime() {
  playClick();
  const now = new Date();
  // Konversi ke UTC lalu tambah 7 jam untuk WIB
  const utcHours = now.getUTCHours();
  const utcMins = String(now.getUTCMinutes()).padStart(2, '0');
  const wibNowHour = (utcHours + 7) % 24;
  const slider = document.getElementById('tz-hour-slider');
  if (slider) slider.value = wibNowHour;
  updateTimezoneSimulator(wibNowHour, utcMins);
  playBenar();
}

function highlightTimezoneRegion(tz) {
  playClick();
  if (!gMap || currentMapLayer !== 'zonawaktu') return;
  gMap.selectAll('.province')
    .transition().duration(260)
    .attr('fill', d => {
      const pTz = getProvinceTimezone(getRawName(d.properties));
      return pTz === tz ? TIMEZONE_COLORS_HOVER[pTz] : TIMEZONE_COLORS[pTz] + '88';
    })
    .attr('stroke-width', d => getProvinceTimezone(getRawName(d.properties)) === tz ? 1.8 : 0.5);
}

/* ── LOGIKA LAYER 3: KHATULISTIWA & KOORDINAT ASTRONOMIS ── */
function selectAstroPin(astroId) {
  playClick();
  const data = ASTRO_PINS_DATA[astroId];
  if (!data) return;

  document.querySelectorAll('.astro-pin-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.astro === astroId);
  });

  const badgeEl = document.getElementById('adc-badge');
  const titleEl = document.getElementById('adc-title');
  const descEl = document.getElementById('adc-desc');
  const cardEl = document.getElementById('astro-detail-card');

  if (badgeEl) badgeEl.innerHTML = data.badge;
  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.innerHTML = data.desc;
  if (cardEl) {
    cardEl.classList.remove('info-box-pop');
    void cardEl.offsetWidth;
    cardEl.classList.add('info-box-pop');
  }
  playBenar();
}

/* ── LOGIKA LAYER 4: GUNUNG API (RING OF FIRE) & POTENSI ── */
function renderVolcanoQuickList() {
  const wrap = document.getElementById('volcano-quick-list');
  if (!wrap) return;
  wrap.innerHTML = VOLCANO_POTENSI_DATA.map(item => {
    const extraCls = item.type === 'maritim' ? 'maritim-chip' : item.type === 'agraris' ? 'agraris-chip' : '';
    return `<button class="vq-chip ${extraCls}" data-vid="${item.id}" onclick="selectVolcanoPin('${item.id}')">
      <span>${item.icon}</span>
      <span>${item.shortName}</span>
    </button>`;
  }).join('');
}

function selectVolcanoPin(vId) {
  playClick();
  const item = VOLCANO_POTENSI_DATA.find(x => x.id === vId);
  if (!item) return;

  document.querySelectorAll('.vq-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.vid === vId);
  });

  const iconEl = document.getElementById('vdc-icon');
  const tagEl = document.getElementById('vdc-tag');
  const titleEl = document.getElementById('vdc-title');
  const descEl = document.getElementById('vdc-desc');
  const metaEl = document.getElementById('vdc-meta');
  const cardEl = document.getElementById('volcano-detail-card');

  if (iconEl) iconEl.innerHTML = item.type === 'volcano' ? '<img src="iconapp/icongunungberapi.png" alt="Gunung Berapi" class="icon-gunung-card">' : item.icon;
  if (tagEl) tagEl.innerHTML = item.tag;
  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.innerHTML = item.desc;
  if (metaEl) metaEl.innerHTML = item.meta;

  if (cardEl) {
    cardEl.classList.remove('info-box-pop');
    void cardEl.offsetWidth;
    cardEl.classList.add('info-box-pop');
  }
  playBenar();
}

/* ── LOGIKA ALAT 5: PENGGARIS UKUR SKALA & JARAK ANTARPULAU ── */
function toggleMapRuler(forceState) {
  playClick();
  rulerModeActive = typeof forceState === 'boolean' ? forceState : !rulerModeActive;

  const btn = document.getElementById('btn-toggle-ruler');
  const banner = document.getElementById('map-ruler-banner');
  const calcPanel = document.getElementById('panel-ruler-calc');

  if (btn) btn.classList.toggle('active', rulerModeActive);
  if (banner) banner.style.display = rulerModeActive ? 'block' : 'none';

  if (!rulerModeActive) {
    clearRulerMeasurement(true);
    if (calcPanel) calcPanel.style.display = 'none';
  } else {
    if (currentMapLayer !== 'pulau') {
      switchMapLayer('pulau');
    }
    if (calcPanel) calcPanel.style.display = 'block';
    // Jika belum ada titik, tampilkan contoh default Jakarta -> IKN agar siswa langsung paham
    if (rulerPoints.length === 0) {
      setRulerPreset('Jakarta', [106.84, -6.20], 'IKN Nusantara (Kalimantan Timur)', [116.70, -0.97]);
    }
    scrollToMapWorkspace();
  }
}

function clearRulerMeasurement(silent = false) {
  if (!silent) playClick();
  rulerPoints = [];
  if (gRuler) gRuler.selectAll('*').remove();
  const statusEl = document.getElementById('mrb-status-text');
  if (statusEl) {
    statusEl.innerHTML = 'Klik <b>Titik Pertama (A)</b> di mana saja pada peta untuk mulai mengukur!';
  }
}

function handleMapRulerClick(event, placeLabel) {
  if (!projection || !gMap) return;
  playClick();

  // Ambil koordinat klik relatif terhadap transformasi zoom/pan gMap
  const [mx, my] = d3.pointer(event, gMap.node());
  const coords = projection.invert([mx, my]);
  if (!coords || isNaN(coords[0]) || isNaN(coords[1])) return;

  if (rulerPoints.length >= 2) {
    rulerPoints = [];
  }

  const pointLetter = rulerPoints.length === 0 ? 'Titik A' : 'Titik B';
  rulerPoints.push({
    name: `${placeLabel} (${pointLetter})`,
    coords: coords
  });

  renderRulerOverlayAndCalc();
}

function setRulerPreset(nameA, coordsA, nameB, coordsB) {
  playClick();
  if (!rulerModeActive) {
    rulerModeActive = true;
    const btn = document.getElementById('btn-toggle-ruler');
    const banner = document.getElementById('map-ruler-banner');
    if (btn) btn.classList.add('active');
    if (banner) banner.style.display = 'block';
  }
  rulerPoints = [
    { name: nameA, coords: coordsA },
    { name: nameB, coords: coordsB }
  ];
  renderRulerOverlayAndCalc();
  playBenar();
}

function renderRulerOverlayAndCalc() {
  if (!gRuler || !projection) return;
  gRuler.selectAll('*').remove();

  const statusEl = document.getElementById('mrb-status-text');
  const calcPanel = document.getElementById('panel-ruler-calc');
  if (calcPanel) calcPanel.style.display = 'block';

  if (rulerPoints.length === 1) {
    const pA = projection(rulerPoints[0].coords);
    if (pA) {
      drawRulerPin(pA[0], pA[1], 'A', rulerPoints[0].name, '#E65100');
    }
    if (statusEl) {
      statusEl.innerHTML = `<b>Titik A (${rulerPoints[0].name})</b> dipilih! Sekarang klik <b>Titik Kedua (B)</b> di peta!`;
    }
    return;
  }

  if (rulerPoints.length === 2) {
    const pt1 = rulerPoints[0];
    const pt2 = rulerPoints[1];
    const pA = projection(pt1.coords);
    const pB = projection(pt2.coords);
    if (!pA || !pB) return;

    // Hitung jarak sebenarnya menggunakan d3.geoDistance (radian * jari-jari bumi 6371 km)
    const radians = d3.geoDistance(pt1.coords, pt2.coords);
    const realKm = Math.max(10, Math.round(radians * 6371));
    const zoomK = Math.max(0.5, currentZoomScale || 1);

    // Skala peta mengikuti zoom (pada 1x zoom: 1 : 32.000.000 -> 1 cm = 320 km)
    const kmPerCm = Math.max(10, Math.round(320 / zoomK));
    const mapCmNum = realKm / kmPerCm;
    const mapCmStr = mapCmNum.toFixed(1).replace('.', ',');
    const realKmFormatted = realKm.toLocaleString('id-ID');

    // Gambar garis penggaris kuning-putih di antara A dan B (ketebalan proporsional terhadap zoom)
    gRuler.append('line')
      .attr('class', 'ruler-line-bg')
      .attr('x1', pA[0]).attr('y1', pA[1])
      .attr('x2', pB[0]).attr('y2', pB[1])
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 5 / Math.sqrt(zoomK))
      .attr('stroke-linecap', 'round');

    gRuler.append('line')
      .attr('class', 'ruler-line-fg')
      .attr('x1', pA[0]).attr('y1', pA[1])
      .attr('x2', pB[0]).attr('y2', pB[1])
      .attr('stroke', '#F57F17')
      .attr('stroke-width', 2.8 / Math.sqrt(zoomK))
      .attr('stroke-dasharray', `${7 / Math.sqrt(zoomK)},${5 / Math.sqrt(zoomK)}`)
      .attr('stroke-linecap', 'round');

    // Badge jarak di tengah garis (di-scale balik 1/zoomK agar ukuran badge tidak raksasa saat zoom in)
    const midX = (pA[0] + pB[0]) / 2;
    const midY = (pA[1] + pB[1]) / 2;
    const invScale = 1 / Math.pow(zoomK, 0.75);
    const gMid = gRuler.append('g')
      .attr('id', 'ruler-mid-badge')
      .attr('data-midx', midX)
      .attr('data-midy', midY)
      .attr('transform', `translate(${midX},${midY - 14 * invScale}) scale(${invScale})`);

    gMid.append('rect')
      .attr('x', -62).attr('y', -12)
      .attr('width', 124).attr('height', 22)
      .attr('rx', 11)
      .attr('fill', '#1A237E')
      .attr('stroke', '#FFD600')
      .attr('stroke-width', 1.8);

    gMid.append('image')
      .attr('href', 'iconapp/iconpenggaris.png')
      .attr('x', -53)
      .attr('y', -6)
      .attr('width', 12)
      .attr('height', 12);

    gMid.append('text')
      .attr('id', 'ruler-mid-text')
      .attr('x', 6).attr('y', 3)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Fredoka One, sans-serif')
      .attr('font-size', 8.5)
      .attr('fill', '#FFD600')
      .text(`${mapCmStr} cm ≈ ${realKmFormatted} km`);

    // Gambar Pin A dan Pin B
    drawRulerPin(pA[0], pA[1], 'A', pt1.name, '#E65100', invScale);
    drawRulerPin(pB[0], pB[1], 'B', pt2.name, '#1565C0', invScale);

    // Update UI Kalkulator Skala
    if (statusEl) {
      statusEl.innerHTML = `Pengukuran selesai: <b>${pt1.name} ➔ ${pt2.name}</b>. Coba tekan tombol <i>Zoom</i> (+/−) untuk melihat perubahan skala dan cm.`;
    }
    updateRulerCalcPanel(pt1.name, pt2.name, realKm, zoomK);
  }
}

function updateRulerDynamicScale(zoomK) {
  if (rulerPoints.length !== 2) return;
  const pt1 = rulerPoints[0];
  const pt2 = rulerPoints[1];
  const radians = d3.geoDistance(pt1.coords, pt2.coords);
  const realKm = Math.max(10, Math.round(radians * 6371));
  const kmPerCm = Math.max(10, Math.round(320 / Math.max(0.5, zoomK)));
  const mapCmStr = (realKm / kmPerCm).toFixed(1).replace('.', ',');
  const realKmFormatted = realKm.toLocaleString('id-ID');

  const invScale = 1 / Math.pow(Math.max(0.5, zoomK), 0.75);
  const gMid = d3.select('#ruler-mid-badge');
  if (!gMid.empty()) {
    const midX = parseFloat(gMid.attr('data-midx'));
    const midY = parseFloat(gMid.attr('data-midy'));
    gMid.attr('transform', `translate(${midX},${midY - 14 * invScale}) scale(${invScale})`);
  }
  const midText = document.getElementById('ruler-mid-text');
  if (midText) {
    midText.textContent = `${mapCmStr} cm ≈ ${realKmFormatted} km`;
  }
  gRuler.selectAll('.ruler-pin-group').each(function () {
    const el = d3.select(this);
    const px = el.attr('data-px');
    const py = el.attr('data-py');
    el.attr('transform', `translate(${px},${py}) scale(${invScale})`);
  });

  updateRulerCalcPanel(pt1.name, pt2.name, realKm, zoomK);
}

function updateRulerCalcPanel(nameA, nameB, realKm, zoomK = 1) {
  const k = Math.max(0.5, zoomK);
  const kmPerCm = Math.max(10, Math.round(320 / k));
  const scaleDenom = (kmPerCm * 100000).toLocaleString('id-ID');
  const mapCmNum = realKm / kmPerCm;
  const mapCmStr = mapCmNum.toFixed(1).replace('.', ',');
  const realKmFormatted = realKm.toLocaleString('id-ID');
  const zoomStr = k.toFixed(1).replace('.0', '') + 'x';

  const titleEl = document.getElementById('ruler-route-title');
  const cmEl = document.getElementById('ruler-val-cm');
  const noteCmEl = document.getElementById('ruler-note-cm');
  const scaleEl = document.getElementById('ruler-val-scale');
  const noteScaleEl = document.getElementById('ruler-note-scale');
  const kmEl = document.getElementById('ruler-val-km');
  const formEl = document.getElementById('ruler-formula-box');
  const travelEl = document.getElementById('ruler-travel-row');

  if (titleEl) titleEl.innerHTML = `<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-title"> Rute: ${nameA} ➔ ${nameB}`;
  if (cmEl) cmEl.textContent = `${mapCmStr} cm`;
  if (noteCmEl) noteCmEl.textContent = `Pada perbesaran peta ${zoomStr}`;
  if (scaleEl) scaleEl.textContent = `1:${scaleDenom}`;
  if (noteScaleEl) noteScaleEl.textContent = `1 cm di peta = ${kmPerCm.toLocaleString('id-ID')} km sebenarnya`;
  if (kmEl) kmEl.textContent = `${realKmFormatted} km`;
  if (formEl) {
    formEl.innerHTML = `<img src="iconapp/iconlampu.png" alt="Tips" class="icon-lampu-inline"> <b>Cara Menghitung Rumus Skala Peta (Zoom ${zoomStr}):</b><br>
    Sesuai kotak skala di pojok kanan bawah peta (<b>1:${scaleDenom}</b>), setiap <b>1 cm</b> mewakili <b>${kmPerCm.toLocaleString('id-ID')} km</b>.<br>
    ➔ <b>Jarak sebenarnya</b> = ${mapCmStr} cm × ${kmPerCm.toLocaleString('id-ID')} km ≈ <b>${realKmFormatted} km</b>.`;
  }
  if (travelEl) {
    const flightHours = (realKm / 800).toFixed(1).replace('.', ',');
    const shipHours = Math.round(realKm / 40);
    travelEl.innerHTML = `
      <div class="ruler-travel-chip"><b>Pesawat Terbang (800 km/jam):</b>± ${flightHours} jam</div>
      <div class="ruler-travel-chip"><img src="iconapp/iconkapal.png" alt="Kapal" class="icon-kapal-inline"> <b>Kapal Laut (40 km/jam):</b> ± ${shipHours} jam pelayaran</div>
    `;
  }
}

function drawRulerPin(x, y, letter, label, color, invScale = 1) {
  const gP = gRuler.append('g')
    .attr('class', 'ruler-pin-group')
    .attr('data-px', x)
    .attr('data-py', y)
    .attr('transform', `translate(${x},${y}) scale(${invScale})`);
  gP.append('circle')
    .attr('r', 10)
    .attr('fill', color)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2);
  gP.append('text')
    .attr('x', 0).attr('y', 3.5)
    .attr('text-anchor', 'middle')
    .attr('font-family', 'Fredoka One, sans-serif')
    .attr('font-size', 9.5)
    .attr('fill', '#FFFFFF')
    .text(letter);
}

/* ============================================================
   KUIS
============================================================ */
const SOAL_BANK = [
  { q: 'Yang dimaksud dengan legenda dalam peta adalah....', opts: ['nama peta di bagian atas', 'kumpulan simbol beserta penjelasannya', 'perbandingan jarak di peta dengan aslinya', 'tanda arah utara'], ans: 1, exp: 'Legenda berisi simbol-simbol dan artinya agar pembaca memahami isi peta.' },
  { q: 'Indonesia terletak di antara dua samudra, yaitu....', opts: ['Atlantik dan Pasifik', 'Hindia dan Atlantik', 'Hindia dan Pasifik', 'Arktik dan Pasifik'], ans: 2, exp: 'Indonesia diapit Samudra Hindia (barat-selatan) dan Samudra Pasifik (utara-timur).' },
  { q: 'Tanda arah mata angin/kompas dalam peta berfungsi untuk....', opts: ['menunjukkan nama peta', 'menjelaskan simbol warna', 'menunjukkan orientasi/arah peta', 'menghitung jarak antarkota'], ans: 2, exp: 'Kompas rose menunjukkan arah terutama utara agar pembaca tahu orientasi peta.' },
  { q: 'Jumlah pulau yang dimiliki Indonesia mencapai lebih dari....', opts: ['5.000 pulau', '10.000 pulau', '17.000 pulau', '20.000 pulau'], ans: 2, exp: 'Indonesia memiliki lebih dari 17.000 pulau, negara kepulauan terbesar di dunia.' },
  { q: 'Skala 1:1.000.000 artinya....', opts: ['1 cm = 1 km di lapangan', '1 cm = 10 km di lapangan', '1 m = 1 km di lapangan', '1 cm = 100 km di lapangan'], ans: 1, exp: '1:1.000.000 → 1 cm di peta = 1.000.000 cm = 10 km di lapangan.' },
  { q: 'Pulau terbesar di Indonesia adalah....', opts: ['Jawa', 'Sumatra', 'Kalimantan', 'Papua'], ans: 3, exp: 'Papua adalah pulau terbesar di Indonesia (±786.000 km²), terbesar ke-2 di dunia.' },
  { q: 'Indonesia berada di antara dua benua, yaitu....', opts: ['Asia dan Amerika', 'Afrika dan Australia', 'Asia dan Australia', 'Eropa dan Asia'], ans: 2, exp: 'Secara geografis Indonesia berada di antara Benua Asia (utara) dan Australia (selatan).' },
  { q: 'Garis khatulistiwa (0°) melewati wilayah....', opts: ['hanya Jawa', 'hanya Papua', 'beberapa pulau Indonesia', 'hanya Kalimantan'], ans: 2, exp: 'Garis khatulistiwa melewati beberapa pulau Indonesia seperti Kalimantan, Sulawesi, dan Sumatra.' },
];

let soalList = [], soalIdx = 0, skor = 0, answered = false;

function shuffle(a) { return [...a].sort(() => Math.random() - .5); }

function initKuis() {
  soalList = shuffle(SOAL_BANK).slice(0, 5);
  soalIdx = 0; skor = 0; answered = false;
  document.getElementById('hasil-section').style.display = 'none';
  document.getElementById('soal-area').style.display = 'block';
  document.getElementById('kuis-btns').style.display = 'flex';
  document.getElementById('bimo-kuis').style.display = 'flex';
  renderSoal();
}

function renderSoal() {
  const total = soalList.length;
  const pct = (soalIdx / total) * 100;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('soal-counter').textContent = `Soal ${soalIdx + 1} dari ${total}`;
  document.getElementById('skor-live').textContent = `Skor: ${skor}`;
  const s = soalList[soalIdx];
  document.getElementById('soal-area').innerHTML = `
    <div class="soal-card">
      <div class="soal-num">Soal ${soalIdx + 1} dari ${total}</div>
      <div class="soal-q">${s.q}</div>
      <div class="choices">
        ${s.opts.map((o, i) => `
          <button class="choice-btn" id="c${i}" onclick="pilih(${i})">
            <span class="choice-letter">${String.fromCharCode(65 + i)}</span>${o}
          </button>`).join('')}
      </div>
      <div class="feedback-msg" id="fb"></div>
    </div>`;
  answered = false;
  document.getElementById('btn-lanjut').textContent = soalIdx < total - 1 ?'Lanjut →':'Lihat Hasil';
}

function pilih(idx) {
  if (answered) return;
  answered = true;
  const s = soalList[soalIdx];
  document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
  const fb = document.getElementById('fb');
  if (idx === s.ans) {
    document.getElementById('c' + idx).classList.add('correct');
    fb.textContent = 'Benar! ' + s.exp; fb.className = 'feedback-msg ok';
    skor += 20; playBenar();
  } else {
    document.getElementById('c' + idx).classList.add('wrong');
    document.getElementById('c' + s.ans).classList.add('correct');
    fb.textContent = 'Kurang tepat. ' + s.exp; fb.className = 'feedback-msg err';
    playSalah();
  }
  document.getElementById('skor-live').textContent = `Skor: ${skor}`;
}

function lanjutSoal() {
  playClick();
  if (!answered) {
    const fb = document.getElementById('fb');
    if (fb) { fb.textContent ='Pilih jawaban dulu, Sobat!'; fb.className ='feedback-msg err'; }
    return;
  }
  soalIdx++;
  if (soalIdx < soalList.length) { renderSoal(); }
  else { tampilHasil(); }
}

function tampilHasil() {
  document.getElementById('progress-fill').style.width = '100%';
  document.getElementById('soal-area').style.display = 'none';
  document.getElementById('kuis-btns').style.display = 'none';
  document.getElementById('bimo-kuis').style.display = 'none';
  const hasil = document.getElementById('hasil-section');
  hasil.style.display = 'block';
  document.getElementById('hasil-num').textContent = skor;

  // Animasi ring
  const deg = (skor / 100) * 360;
  document.getElementById('hasil-ring').style.setProperty('--deg', deg + 'deg');

  let msg, sub, bimo;
  if (skor === 100) { msg ='Sempurna!'; sub ='Nilai penuh! Kamu juara Jelajah Nusantara!'; bimo ='Sempurna! Semua jawabanmu tepat, kamu juara!'; }
  else if (skor >= 80) { msg ='Bagus Sekali!'; sub ='Hampir sempurna! Terus pertahankan!'; bimo ='Bagus sekali! Sedikit lagi mencapai nilai sempurna!'; }
  else if (skor >= 60) { msg ='Cukup Baik!'; sub ='Sudah bagus! Baca lagi materinya, ya!'; bimo ='Sudah bagus! Pelajari lagi, pasti bisa lebih tinggi!'; }
  else { msg = '<img src="iconapp/iconbukutiga.png" alt="Buku" class="icon-bukutiga-inline"> Terus Belajar!'; sub = 'Jangan menyerah! Baca materi lagi lalu ulangi!'; bimo = 'Semangat! Baca materi dulu, lalu coba lagi, ya!'; }

  document.getElementById('hasil-msg').innerHTML = msg;
  document.getElementById('hasil-sub').textContent = sub;
  document.getElementById('bimo-hasil').textContent = bimo;
  markKuisAkhir(skor);
  playSuccess();
}

function ulangKuis() { playClick(); initKuis(); }


/* ============================================================
   MINI GAME A, B, C — TEKA-TEKI SILANG (TTS) INTERAKTIF
============================================================ */
const TTS_CONFIG = {
  a: {
    rows: 8,
    cols: 9,
    scoreEl: 'mga-score',
    resultEl: 'mga-result',
    advBarEl: 'mga-advance-bar',
    doneFn: () => markMgaDone(),
    words: [
      { id: 'a1', num: 1, dir: 'down', r: 0, c: 2, ans: 'SIMBOL', clue: 'Tanda atau gambar pada peta untuk mewakili kondisi sesungguhnya (seperti gunung atau sungai).' },
      { id: 'a2', num: 1, dir: 'across', r: 0, c: 2, ans: 'SISIPAN', clue: 'Peta kecil yang lebih detail yang disisipkan pada peta utama.' },
      { id: 'a3', num: 2, dir: 'across', r: 2, c: 0, ans: 'KOMPAS', clue: 'Alat bantu penunjuk arah mata angin (utara, selatan, timur, barat) pada peta.' },
      { id: 'a4', num: 3, dir: 'across', r: 5, c: 2, ans: 'LEGENDA', clue: 'Kotak keterangan yang menjelaskan arti simbol-simbol pada suatu peta.' },
      { id: 'a5', num: 4, dir: 'down', r: 3, c: 7, ans: 'JUDUL', clue: 'Nama di bagian atas peta yang menginformasikan isi atau jenis peta.' },
      { id: 'a6', num: 5, dir: 'across', r: 7, c: 4, ans: 'SKALA', clue: 'Perbandingan ukuran jarak pada peta dengan keadaan sebenarnya di lapangan.' }
    ]
  },
  b: {
    rows: 9,
    cols: 8,
    scoreEl: 'mgb-score',
    resultEl: 'mgb-result',
    advBarEl: 'mgb-advance-bar',
    doneFn: () => markMgbDone(),
    words: [
      { id: 'b1', num: 1, dir: 'down', r: 0, c: 2, ans: 'AUSTRALIA', clue: 'Benua tetangga yang terletak di sebelah selatan Indonesia.' },
      { id: 'b2', num: 1, dir: 'across', r: 0, c: 2, ans: 'ASIA', clue: 'Benua besar yang terletak di sebelah utara Indonesia.' },
      { id: 'b3', num: 2, dir: 'across', r: 3, c: 2, ans: 'TROPIS', clue: 'Iklim hangat sepanjang tahun di Indonesia karena dilalui garis khatulistiwa.' },
      { id: 'b4', num: 3, dir: 'down', r: 3, c: 7, ans: 'SUKU', clue: 'Kelompok keragaman masyarakat di berbagai pulau Indonesia (misalnya Sunda, Jawa, Asmat).' },
      { id: 'b5', num: 4, dir: 'across', r: 5, c: 1, ans: 'PASIFIK', clue: 'Samudra luas yang membatasi Indonesia di sebelah timur dan utara.' },
      { id: 'b6', num: 5, dir: 'across', r: 7, c: 1, ans: 'HINDIA', clue: 'Samudra yang membatasi Indonesia di sebelah barat dan selatan.' }
    ]
  },
  c: {
    rows: 11,
    cols: 11,
    scoreEl: 'mgc-score',
    resultEl: 'mgc-result',
    advBarEl: 'mgc-advance-bar',
    doneFn: () => markMgcDone(),
    words: [
      { id: 'c1', num: 1, dir: 'down', r: 0, c: 4, ans: 'MARITIM', clue: 'Sebutan bagi negara yang sebagian besar wilayahnya berupa perairan atau laut luas.' },
      { id: 'c2', num: 2, dir: 'across', r: 1, c: 4, ans: 'AGRARIS', clue: 'Sebutan bagi negara yang sebagian besar rakyatnya bermata pencaharian bercocok tanam.' },
      { id: 'c3', num: 3, dir: 'across', r: 4, c: 2, ans: 'PETANI', clue: 'Masyarakat yang bekerja mengolah tanah di sawah atau ladang.' },
      { id: 'c4', num: 4, dir: 'down', r: 4, c: 6, ans: 'NELAYAN', clue: 'Masyarakat pesisir yang bekerja menangkap ikan di laut.' },
      { id: 'c5', num: 5, dir: 'across', r: 6, c: 0, ans: 'GARAM', clue: 'Bahan masakan yang dihasilkan dari penguapan air laut dengan bantuan sinar matahari.' },
      { id: 'c6', num: 6, dir: 'across', r: 9, c: 2, ans: 'VULKANIK', clue: 'Jenis abu dari letusan gunung berapi yang menyuburkan tanah pertanian di Indonesia.' }
    ]
  }
};

const _ttsActiveWord = { a: 'a2', b: 'b2', c: 'c2' };

function _loadTtsState(sub) {
  try {
    const all = JSON.parse(lsGet(SK.TTS_PROGRESS) || '{}');
    return all[sub] && typeof all[sub] === 'object' ? all[sub] : {};
  } catch { return {}; }
}

function _saveTtsState(sub) {
  const inputs = document.querySelectorAll(`#tts-container-${sub} .tts-input`);
  const cells = {};
  inputs.forEach(inp => {
    const val = (inp.value || '').toUpperCase().trim();
    if (val) {
      const cellEl = inp.closest('.tts-cell');
      if (cellEl) cells[`${cellEl.dataset.r}-${cellEl.dataset.c}`] = val;
    }
  });
  try {
    const all = JSON.parse(lsGet(SK.TTS_PROGRESS) || '{}');
    all[sub] = cells;
    lsSet(SK.TTS_PROGRESS, JSON.stringify(all));
  } catch { }
}

function _clearTtsState(sub) {
  try {
    const all = JSON.parse(lsGet(SK.TTS_PROGRESS) || '{}');
    delete all[sub];
    lsSet(SK.TTS_PROGRESS, JSON.stringify(all));
  } catch { }
}

function initAllTTS() {
  ['a', 'b', 'c'].forEach(sub => renderTTS(sub));
}

function renderTTS(sub) {
  const cfg = TTS_CONFIG[sub];
  const container = document.getElementById('tts-container-' + sub);
  if (!cfg || !container) return;

  const gridMap = Array.from({ length: cfg.rows }, () => Array(cfg.cols).fill(null));
  cfg.words.forEach(w => {
    for (let i = 0; i < w.ans.length; i++) {
      const rr = w.dir === 'across' ? w.r : w.r + i;
      const cc = w.dir === 'across' ? w.c + i : w.c;
      if (!gridMap[rr][cc]) {
        gridMap[rr][cc] = { ch: w.ans[i], words: [], num: null };
      }
      gridMap[rr][cc].words.push(w.id);
      if (i === 0) gridMap[rr][cc].num = w.num;
    }
  });

  let gridHTML = `<div class="tts-grid" style="grid-template-columns: repeat(${cfg.cols}, auto);">`;
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      const cell = gridMap[r][c];
      if (!cell) {
        gridHTML += `<div class="tts-cell tts-empty"></div>`;
      } else {
        const numSpan = cell.num ? `<span class="tts-num">${cell.num}</span>` : '';
        const wList = cell.words.join(',');
        gridHTML += `
          <div class="tts-cell tts-letter" id="tts-cell-${sub}-${r}-${c}" data-r="${r}" data-c="${c}" data-ans="${cell.ch}" data-words="${wList}" onclick="ttsClickCell('${sub}', ${r}, ${c})">
            ${numSpan}
            <input type="text" maxlength="1" class="tts-input" id="tts-inp-${sub}-${r}-${c}"
              oninput="ttsOnInput('${sub}', ${r}, ${c}, this)"
              onkeydown="ttsOnKeyDown(event, '${sub}', ${r}, ${c})" />
          </div>`;
      }
    }
  }
  gridHTML += `</div>`;

  const acrossWords = cfg.words.filter(w => w.dir === 'across');
  const downWords = cfg.words.filter(w => w.dir === 'down');

  const renderClueList = (list) => list.map(w => `
    <div class="tts-clue-item" id="tts-clue-${w.id}" onclick="ttsSelectWord('${sub}', '${w.id}', true)">
      <b>${w.num}.</b> ${w.clue} <span style="color:#1565C0;font-weight:900;">(${w.ans.length} huruf)</span>
    </div>`).join('');

  container.innerHTML = `
    <div class="tts-layout">
      <div class="tts-board-wrap">
        ${gridHTML}
      </div>
      <div class="tts-clues-wrap">
        <div class="tts-clue-group">
          <div class="tts-clue-heading">MENDATAR</div>
          ${renderClueList(acrossWords)}
        </div>
        <div class="tts-clue-group">
          <div class="tts-clue-heading">MENURUN</div>
          ${renderClueList(downWords)}
        </div>
      </div>
    </div>
  `;

  // Pulihkan huruf TTS yang tersimpan di LocalStorage
  const savedCells = _loadTtsState(sub);
  Object.entries(savedCells).forEach(([key, ch]) => {
    const [r, c] = key.split('-');
    const inp = document.getElementById(`tts-inp-${sub}-${r}-${c}`);
    if (inp) inp.value = ch;
  });

  if (cfg.words.length > 0) {
    ttsSelectWord(sub, cfg.words[0].id, false);
  }
  ttsUpdateScore(sub, false);
}

function ttsClickCell(sub, r, c) {
  const cellEl = document.getElementById(`tts-cell-${sub}-${r}-${c}`);
  if (!cellEl) return;
  const wordIds = (cellEl.dataset.words || '').split(',').filter(Boolean);
  if (wordIds.length === 0) return;

  let chosenId = wordIds[0];
  if (wordIds.length > 1 && _ttsActiveWord[sub] === wordIds[0]) {
    chosenId = wordIds[1];
  } else if (wordIds.includes(_ttsActiveWord[sub])) {
    chosenId = _ttsActiveWord[sub];
  }
  ttsSelectWord(sub, chosenId, false);
  const inp = document.getElementById(`tts-inp-${sub}-${r}-${c}`);
  if (inp) inp.focus();
}

function ttsSelectWord(sub, wordId, focusFirstEmpty) {
  _ttsActiveWord[sub] = wordId;
  const cfg = TTS_CONFIG[sub];
  if (!cfg) return;
  const w = cfg.words.find(item => item.id === wordId);
  if (!w) return;

  document.querySelectorAll(`#tts-container-${sub} .tts-cell.tts-letter`).forEach(el => {
    el.classList.remove('tts-active-word');
  });
  document.querySelectorAll(`#tts-container-${sub} .tts-clue-item`).forEach(el => {
    el.classList.remove('active-clue');
  });

  const clueEl = document.getElementById('tts-clue-' + wordId);
  if (clueEl) clueEl.classList.add('active-clue');

  let firstEmptyInp = null;
  let firstInp = null;
  for (let i = 0; i < w.ans.length; i++) {
    const rr = w.dir === 'across' ? w.r : w.r + i;
    const cc = w.dir === 'across' ? w.c + i : w.c;
    const cellEl = document.getElementById(`tts-cell-${sub}-${rr}-${cc}`);
    const inpEl = document.getElementById(`tts-inp-${sub}-${rr}-${cc}`);
    if (cellEl) cellEl.classList.add('tts-active-word');
    if (inpEl) {
      if (!firstInp) firstInp = inpEl;
      if (!firstEmptyInp && !inpEl.value.trim()) firstEmptyInp = inpEl;
    }
  }

  if (focusFirstEmpty) {
    playClick();
    const target = firstEmptyInp || firstInp;
    if (target) target.focus();
  }
}

function ttsOnInput(sub, r, c, inpEl) {
  const val = (inpEl.value || '').toUpperCase().replace(/[^A-Z]/g, '');
  inpEl.value = val;
  const cellEl = document.getElementById(`tts-cell-${sub}-${r}-${c}`);
  if (cellEl) cellEl.classList.remove('tts-wrong');

  if (val) {
    playClick();
    ttsMoveCursor(sub, r, c, 1);
  }
  _saveTtsState(sub);
  ttsUpdateScore(sub, true);
}

function ttsOnKeyDown(e, sub, r, c) {
  if (e.key === 'Backspace') {
    const inpEl = document.getElementById(`tts-inp-${sub}-${r}-${c}`);
    if (inpEl && !inpEl.value) {
      e.preventDefault();
      ttsMoveCursor(sub, r, c, -1);
    }
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    ttsFocusNeighbor(sub, r, c, 0, 1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    ttsFocusNeighbor(sub, r, c, 0, -1);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    ttsFocusNeighbor(sub, r, c, 1, 0);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    ttsFocusNeighbor(sub, r, c, -1, 0);
  }
}

function ttsMoveCursor(sub, r, c, step) {
  const cfg = TTS_CONFIG[sub];
  const w = cfg ? cfg.words.find(item => item.id === _ttsActiveWord[sub]) : null;
  if (!w) return;
  const idx = w.dir === 'across' ? (c - w.c) : (r - w.r);
  const nextIdx = idx + step;
  if (nextIdx >= 0 && nextIdx < w.ans.length) {
    const nr = w.dir === 'across' ? w.r : w.r + nextIdx;
    const nc = w.dir === 'across' ? w.c + nextIdx : w.c;
    const nextInp = document.getElementById(`tts-inp-${sub}-${nr}-${nc}`);
    if (nextInp) nextInp.focus();
  }
}

function ttsFocusNeighbor(sub, r, c, dr, dc) {
  const nextInp = document.getElementById(`tts-inp-${sub}-${r + dr}-${c + dc}`);
  if (nextInp) {
    ttsClickCell(sub, r + dr, c + dc);
  }
}

function ttsUpdateScore(sub, autoCheckCompletion) {
  const cfg = TTS_CONFIG[sub];
  if (!cfg) return;

  let correctWords = 0;
  cfg.words.forEach(w => {
    let wordComplete = true;
    for (let i = 0; i < w.ans.length; i++) {
      const rr = w.dir === 'across' ? w.r : w.r + i;
      const cc = w.dir === 'across' ? w.c + i : w.c;
      const inp = document.getElementById(`tts-inp-${sub}-${rr}-${cc}`);
      const val = inp ? inp.value.toUpperCase() : '';
      if (val !== w.ans[i]) {
        wordComplete = false;
      }
    }
    const clueEl = document.getElementById('tts-clue-' + w.id);
    if (clueEl) clueEl.classList.toggle('done-clue', wordComplete);
    if (wordComplete) {
      correctWords++;
      for (let i = 0; i < w.ans.length; i++) {
        const rr = w.dir === 'across' ? w.r : w.r + i;
        const cc = w.dir === 'across' ? w.c + i : w.c;
        const cellEl = document.getElementById(`tts-cell-${sub}-${rr}-${cc}`);
        if (cellEl) cellEl.classList.add('tts-correct');
      }
    }
  });

  const scoreEl = document.getElementById(cfg.scoreEl);
  if (scoreEl) {
    scoreEl.textContent = `${correctWords}/${cfg.words.length} kata benar`;
  }

  if (correctWords === cfg.words.length) {
    const resEl = document.getElementById(cfg.resultEl);
    if (resEl) {
      resEl.innerHTML ='Hebat! Seluruh kata pada Teka-Teki Silang berhasil kamu pecahkan dengan tepat.';
      resEl.className = 'mga-result mga-result-show mga-result-ok';
    }
    const advBar = document.getElementById(cfg.advBarEl);
    if (advBar) advBar.style.display = 'flex';
    if (autoCheckCompletion) {
      playSuccess();
      if (typeof cfg.doneFn === 'function') cfg.doneFn();
      setTimeout(() => {
        if (typeof completeMateriLevel === 'function') completeMateriLevel(sub, 6);
      }, 850);
    }
  }
}

function ttsCheck(sub) {
  const cfg = TTS_CONFIG[sub];
  if (!cfg) return;
  let anyWrong = false;
  let allFilled = true;

  document.querySelectorAll(`#tts-container-${sub} .tts-cell.tts-letter`).forEach(cellEl => {
    const ans = cellEl.dataset.ans;
    const inp = cellEl.querySelector('.tts-input');
    const val = inp ? inp.value.toUpperCase().trim() : '';
    cellEl.classList.remove('tts-wrong', 'tts-correct');
    if (!val) {
      allFilled = false;
    } else if (val === ans) {
      cellEl.classList.add('tts-correct');
    } else {
      cellEl.classList.add('tts-wrong');
      anyWrong = true;
    }
  });

  ttsUpdateScore(sub, true);

  const resEl = document.getElementById(cfg.resultEl);
  if (anyWrong) {
    playSalah();
    if (resEl) {
      resEl.innerHTML = 'Masih ada huruf yang berwarna merah. Ayo perbaiki atau klik <i><img src="iconapp/iconlampu.png" alt="Bantuan" class="icon-lampu-inline"> Bantuan Huruf</i>.';
      resEl.className = 'mga-result mga-result-show mga-result-warn';
    }
  } else if (!allFilled) {
    playBenar();
    if (resEl) {
      resEl.innerHTML = 'Huruf yang kamu isi sudah tepat. Yuk, lengkapi kotak yang masih kosong.';
      resEl.className = 'mga-result mga-result-show mga-result-ok';
    }
  }
}

function ttsHint(sub) {
  const cfg = TTS_CONFIG[sub];
  if (!cfg) return;
  const activeW = cfg.words.find(item => item.id === _ttsActiveWord[sub]) || cfg.words[0];
  const orderedWords = [activeW, ...cfg.words.filter(w => w.id !== activeW.id)];

  for (const w of orderedWords) {
    for (let i = 0; i < w.ans.length; i++) {
      const rr = w.dir === 'across' ? w.r : w.r + i;
      const cc = w.dir === 'across' ? w.c + i : w.c;
      const inp = document.getElementById(`tts-inp-${sub}-${rr}-${cc}`);
      const cellEl = document.getElementById(`tts-cell-${sub}-${rr}-${cc}`);
      if (inp && inp.value.toUpperCase() !== w.ans[i]) {
        inp.value = w.ans[i];
        if (cellEl) {
          cellEl.classList.remove('tts-wrong');
          cellEl.classList.add('tts-correct');
        }
        playBenar();
        _saveTtsState(sub);
        ttsUpdateScore(sub, true);
        return;
      }
    }
  }
}

function mgaReset() {
  playClick();
  _clearTtsState('a');
  const res = document.getElementById('mga-result');
  if (res) { res.className = 'mga-result'; res.innerHTML = ''; }
  const adv = document.getElementById('mga-advance-bar');
  if (adv) adv.style.display = 'none';
  renderTTS('a');
}

function mgbReset() {
  playClick();
  _clearTtsState('b');
  const res = document.getElementById('mgb-result');
  if (res) { res.className = 'mga-result'; res.innerHTML = ''; }
  const adv = document.getElementById('mgb-advance-bar');
  if (adv) adv.style.display = 'none';
  renderTTS('b');
}

function mgcReset() {
  playClick();
  _clearTtsState('c');
  const res = document.getElementById('mgc-result');
  if (res) { res.className = 'mga-result'; res.innerHTML = ''; }
  const adv = document.getElementById('mgc-advance-bar');
  if (adv) adv.style.display = 'none';
  renderTTS('c');
}

document.addEventListener('DOMContentLoaded', () => { initAllTTS(); });

/* ============================================================
   KUIS A / B / C — BANK SOAL & ENGINE
============================================================ */
const SOAL = {
  a: [
    { q: 'Yang dimaksud dengan peta adalah....', o: ['gambar indah sebuah kota', 'gambaran permukaan bumi pada bidang datar dengan skala tertentu', 'foto udara dari pesawat terbang', 'lukisan pemandangan alam'], j: 1, pembahasan: 'Peta adalah gambaran seluruh atau sebagian permukaan bumi pada bidang datar yang diperkecil menggunakan skala tertentu.' },
    { q: 'Fungsi legenda pada peta adalah....', o: ['menunjukkan arah utara', 'menjelaskan arti simbol-simbol di peta', 'menentukan jarak antarkota', 'menunjukkan nama pembuat peta'], j: 1, pembahasan: 'Legenda berfungsi sebagai kotak keterangan yang menjelaskan arti simbol dan warna pada peta agar mudah dibaca.' },
    { q: 'Skala peta 1:500.000 artinya....', o: ['1 cm di peta = 500 km di lapangan', '1 km di peta = 500 cm di lapangan', '1 cm di peta = 5 km di lapangan', '1 m di peta = 500 m di lapangan'], j: 2, pembahasan: 'Skala 1:500.000 berarti 1 cm di peta mewakili 500.000 cm di lapangan. Karena 1 km = 100.000 cm, maka 500.000 cm = 5 km.' },
    { q: 'Komponen peta yang menunjukkan arah utara, selatan, barat, dan timur disebut....', o: ['legenda', 'skala', 'arah mata angin/kompas', 'judul peta'], j: 2, pembahasan: 'Arah mata angin (orientasi/kompas) menunjukkan arah utara, selatan, barat, dan timur agar pembaca tahu posisi wilayah di peta.' },
    { q: 'Warna biru pada tata warna peta menggambarkan....', o: ['dataran tinggi', 'dataran rendah', 'wilayah perairan', 'hutan lebat'], j: 2, pembahasan: 'Dalam tata warna peta, warna biru digunakan untuk menggambarkan wilayah perairan seperti laut, danau, dan sungai.' },
    { q: 'Peta sisipan adalah....', o: ['peta yang sengaja disobek', 'peta detail yang disisipkan pada peta utama', 'peta kuno yang disimpan di museum', 'peta yang dibuat murid sekolah'], j: 1, pembahasan: 'Peta sisipan (<i>inset</i>) adalah peta berukuran kecil yang disisipkan pada peta utama untuk memperjelas wilayah tertentu atau menunjukkan letaknya pada wilayah yang lebih luas.' },
    { q: 'Informasi yang bisa kita dapatkan dari peta adalah....', o: ['bau udara di suatu tempat', 'suhu udara harian', 'lokasi dan batas wilayah suatu tempat', 'jumlah penduduk yang tepat'], j: 2, pembahasan: 'Peta menyajikan informasi keruangan seperti lokasi suatu tempat, jarak, arah, kenampakan alam, serta batas wilayah.' },
    { q: 'Garis lintang dan garis bujur pada peta berfungsi untuk....', o: ['memperindah tampilan peta', 'menentukan koordinat/lokasi tepat suatu tempat', 'menunjukkan batas antarnegara', 'menggambar simbol-simbol khusus'], j: 1, pembahasan: 'Perpotongan garis lintang dan garis bujur membentuk garis astronomis yang berfungsi menentukan koordinat atau letak tepat suatu tempat di bumi.' },
    { q: 'Warna hijau pada tata warna peta biasanya menggambarkan....', o: ['wilayah perairan', 'dataran tinggi', 'dataran rendah', 'gurun pasir'], j: 2, pembahasan: 'Warna hijau pada peta menggambarkan wilayah dataran rendah (ketinggian 0–200 meter di atas permukaan laut).' },
    { q: 'Bagian peta yang berisi nama atau topik peta disebut....', o: ['legenda', 'skala', 'judul peta', 'peta sisipan'], j: 2, pembahasan: 'Judul peta memuat nama wilayah dan topik peta agar pembaca langsung mengetahui isi peta tersebut.' }
  ],
  b: [
    { q: 'Letak geografis adalah....', o: ['jarak suatu tempat dari ibu kota', 'lokasi suatu tempat berdasarkan keadaannya di permukaan bumi', 'ketinggian suatu tempat dari permukaan laut', 'jumlah penduduk di suatu wilayah'], j: 1, pembahasan: 'Letak geografis adalah posisi suatu wilayah berdasarkan kenyataannya di permukaan bumi (dibatasi oleh benua, samudra, atau negara sekitar).' },
    { q: 'Indonesia berada di antara dua benua, yaitu....', o: ['Benua Eropa dan Asia', 'Benua Asia dan Amerika', 'Benua Asia dan Australia', 'Benua Australia dan Afrika'], j: 2, pembahasan: 'Secara geografis, Indonesia berada pada posisi silang di antara Benua Asia (di sebelah barat laut) dan Benua Australia (di sebelah tenggara).' },
    { q: 'Indonesia berada di antara dua samudra, yaitu....', o: ['Samudra Atlantik dan Pasifik', 'Samudra Hindia dan Pasifik', 'Samudra Hindia dan Atlantik', 'Samudra Arktik dan Pasifik'], j: 1, pembahasan: 'Indonesia diapit oleh dua samudra besar dunia, yaitu Samudra Hindia di sebelah barat/selatan dan Samudra Pasifik di sebelah timur/utara.' },
    { q: 'Jumlah pulau yang dimiliki Indonesia sekitar....', o: ['7.000 pulau', '10.000 pulau', '17.380 pulau', '20.000 pulau'], j: 2, pembahasan: 'Indonesia merupakan negara kepulauan yang memiliki sekitar 17.380 pulau yang tersebar dari Sabang sampai Merauke.' },
    { q: 'Garis khatulistiwa adalah garis yang....', o: ['membagi bumi menjadi barat dan timur', 'membagi bumi menjadi utara dan selatan', 'menunjukkan batas negara', 'menentukan waktu di suatu wilayah'], j: 1, pembahasan: 'Garis khatulistiwa (ekuator) adalah garis lintang 0° yang membelah bumi menjadi belahan bumi utara dan belahan bumi selatan.' },
    { q: 'Di sebelah selatan Indonesia berbatasan dengan....', o: ['Malaysia dan Singapura', 'Filipina', 'Australia dan Timor Leste', 'Papua Nugini'], j: 2, pembahasan: 'Di sebelah selatan, wilayah Indonesia berbatasan dengan negara Timor Leste, Benua Australia, dan Samudra Hindia.' },
    { q: 'Koordinat geografis Indonesia adalah....', o: ['6°LU–11°LS dan 95°BT–141°BT', '0°–10°LS dan 90°BT–150°BT', '5°LU–15°LS dan 100°BT–140°BT', '6°LU–11°LU dan 95°BB–141°BB'], j: 0, pembahasan: 'Letak astronomis Indonesia berada di antara 6° lintang utara (LU) sampai 11° lintang selatan (LS) dan 95° bujur timur (BT) sampai 141° bujur timur (BT).' },
    { q: 'Salah satu pengaruh letak geografis Indonesia adalah....', o: ['Indonesia memiliki empat musim', 'Indonesia beriklim tropis dengan dua musim', 'Indonesia tidak pernah hujan', 'Indonesia selalu dingin sepanjang tahun'], j: 1, pembahasan: 'Karena berada di sekitar garis khatulistiwa dan diapit dua benua serta dua samudra, Indonesia beriklim tropis dengan dua musim: musim hujan dan musim kemarau.' },
    { q: 'Indonesia disebut negara kepulauan karena....', o: ['memiliki banyak gunung berapi', 'wilayahnya terdiri atas ribuan pulau', 'berada di dekat khatulistiwa', 'memiliki wilayah laut yang luas'], j: 1, pembahasan: 'Negara kepulauan (<i>archipelago</i>) adalah negara yang wilayahnya terdiri atas gugusan ribuan pulau yang dipisahkan dan dihubungkan oleh laut.' },
    { q: 'Di sebelah utara Indonesia berbatasan dengan....', o: ['Australia', 'Samudra Hindia', 'Malaysia, Singapura, Filipina, dan Laut China Selatan', 'Papua Nugini'], j: 2, pembahasan: 'Di sebelah utara, Indonesia berbatasan dengan Malaysia (di Pulau Kalimantan), Singapura, Filipina, serta perairan Laut China Selatan.' }
  ],
  c: [
    { q: 'Negara maritim adalah negara yang....', o: ['sebagian besar rakyatnya bertani', 'wilayahnya sebagian besar berupa perairan', 'memiliki banyak pegunungan', 'tidak memiliki pantai'], j: 1, pembahasan: 'Negara maritim adalah negara yang sebagian besar wilayahnya berupa perairan laut dan memanfaatkan potensi lautnya untuk kesejahteraan rakyat.' },
    { q: 'Negara agraris adalah negara yang....', o: ['memiliki banyak laut', 'rakyatnya sebagian besar bermata pencaharian bercocok tanam', 'memiliki teknologi canggih', 'rakyatnya bekerja di pabrik'], j: 1, pembahasan: 'Negara agraris adalah negara yang sebagian besar penduduknya bermata pencaharian di sektor pertanian dan bercocok tanam.' },
    { q: 'Salah satu manfaat laut Indonesia adalah....', o: ['tempat menanam padi', 'sumber ikan dan makanan laut', 'lahan perkebunan sawit', 'tempat beternak sapi'], j: 1, pembahasan: 'Laut Indonesia kaya akan sumber daya hayati seperti ikan, udang, cumi-cumi, dan rumput laut sebagai sumber pangan bergizi.' },
    { q: 'Tanah di Indonesia sangat subur untuk pertanian karena....', o: ['banyak hujan es', 'abu vulkanik gunung berapi menyuburkan tanah', 'tanahnya berpasir', 'banyak sungai besar'], j: 1, pembahasan: 'Indonesia dilalui jalur gunung berapi aktif (<i>Ring of Fire</i>); abu vulkanik hasil letusan gunung berapi mengandung mineral alami yang menyuburkan tanah.' },
    { q: 'Ciri khas negara maritim adalah....', o: ['memiliki sawah yang luas', 'memiliki transportasi laut dan armada kapal', 'memiliki hutan yang lebat', 'memiliki banyak ternak'], j: 1, pembahasan: 'Negara maritim memiliki armada kapal, pelabuhan, serta transportasi laut yang menghubungkan antarpulau dan mendukung perdagangan.' },
    { q: 'Kegiatan berikut yang termasuk ciri negara agraris adalah....', o: ['menangkap ikan di laut', 'berdagang lewat jalur laut', 'memanen padi di sawah', 'membuat garam dari air laut'], j: 2, pembahasan: 'Memanen padi di sawah merupakan kegiatan utama masyarakat agraris yang mengolah tanah subur untuk menghasilkan pangan.' },
    { q: 'Indonesia disebut negara maritim sekaligus agraris karena....', o: ['hanya memiliki laut yang luas', 'hanya memiliki tanah yang subur', 'memiliki laut yang luas dan daratan yang subur', 'tidak memiliki gunung berapi'], j: 2, pembahasan: 'Indonesia memiliki kedua keunggulan sekaligus: dua pertiga wilayahnya berupa lautan yang luas (maritim) dan daratannya memiliki tanah vulkanik yang subur (agraris).' },
    { q: 'Salah satu manfaat laut sebagai energi alternatif adalah....', o: ['pertanian lahan basah', 'pembangkit listrik tenaga angin di lepas pantai', 'budi daya padi sawah', 'pembuatan pupuk organik'], j: 1, pembahasan: 'Angin laut yang bertiup kencang di lepas pantai dan gelombang laut dapat dimanfaatkan sebagai sumber energi alternatif pembangkit listrik.' },
    { q: 'Kegiatan bercocok tanam yang umum di negara agraris adalah....', o: ['menangkap ikan', 'membuat kapal', 'berkebun dan bersawah', 'membuat garam'], j: 2, pembahasan: 'Berkebun dan bersawah merupakan aktivitas bercocok tanam utama penduduk di negara agraris.' },
    { q: 'Pasar ikan merupakan contoh budaya masyarakat....', o: ['agraris', 'maritim', 'industri', 'perkotaan'], j: 1, pembahasan: 'Pasar ikan berkembang di kawasan pesisir sebagai pusat distribusi hasil tangkapan nelayan, sehingga menjadi ciri budaya masyarakat maritim.' }
  ]
};

const KUIS_SUB_META = {
  a: {
    code: 'a',
    label: 'Submateri A',
    title: '<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-title"> Kuis Submateri A: Membaca Peta',
    subtitle: 'Ada Apa Saja di Peta? • 10 Soal Pilihan Ganda',
    icon: '<img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-card">',
    accent: '#1565C0',
    bgLight: '#E3F2FD'
  },
  b: {
    code: 'b',
    label: 'Submateri B',
    title: '<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-title"> Kuis Submateri B: Letak Geografis',
    subtitle: 'Bagaimana Bentuk Negaraku? • 10 Soal Pilihan Ganda',
    icon: '<img src="iconapp/iconglobe.png" alt="Globe" class="icon-globe-card">',
    accent: '#2E7D32',
    bgLight: '#E8F5E9'
  },
  c: {
    code: 'c',
    label: 'Submateri C',
    title: '<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-title"> Kuis Submateri C: Maritim dan Agraris',
    subtitle: 'Negara Kepulauan, Maritim, dan Agraris • 10 Soal Pilihan Ganda',
    icon: '<img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-card">',
    accent: '#E65100',
    bgLight: '#FFF3E0'
  }
};

/* ── Pemetaan Materi & Umpan Balik Ramah (Butir 14 & 15) ── */
const KUIS_SUB_MATERI_REF = {
  a: [
    { sub: 'a', target: 'mt-sec-a-materi1', label: 'Submateri A Pos 2 (pengertian peta)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (legenda peta)' },
    { sub: 'a', target: 'mt-sec-a-cara', label: 'Submateri A Pos 4 (skala peta)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (arah mata angin)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (tata warna peta)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (peta sisipan)' },
    { sub: 'a', target: 'mt-sec-a-cara', label: 'Submateri A Pos 4 (informasi pada peta)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (garis koordinat)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (tata warna peta)' },
    { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (judul peta)' }
  ],
  b: [
    { sub: 'b', target: 'mt-sec-b-intro', label: 'Submateri B Pos 1 (pengertian letak geografis)' },
    { sub: 'b', target: 'mt-sec-b-posisi', label: 'Submateri B Pos 2 (posisi silang Indonesia)' },
    { sub: 'b', target: 'mt-sec-b-posisi', label: 'Submateri B Pos 2 (posisi silang Indonesia)' },
    { sub: 'b', target: 'mt-sec-b-batas', label: 'Submateri B Pos 3 (negara kepulauan)' },
    { sub: 'b', target: 'mt-sec-b-pengaruh', label: 'Submateri B Pos 4 (garis khatulistiwa)' },
    { sub: 'b', target: 'mt-sec-b-batas', label: 'Submateri B Pos 3 (batas wilayah Indonesia)' },
    { sub: 'b', target: 'mt-sec-b-posisi', label: 'Submateri B Pos 2 (letak astronomis Indonesia)' },
    { sub: 'b', target: 'mt-sec-b-pengaruh', label: 'Submateri B Pos 4 (pengaruh letak geografis)' },
    { sub: 'b', target: 'mt-sec-b-batas', label: 'Submateri B Pos 3 (negara kepulauan)' },
    { sub: 'b', target: 'mt-sec-b-batas', label: 'Submateri B Pos 3 (batas wilayah Indonesia)' }
  ],
  c: [
    { sub: 'c', target: 'mt-sec-c-maritim', label: 'Submateri C Pos 1 (negara maritim)' },
    { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (negara agraris)' },
    { sub: 'c', target: 'mt-sec-c-manfaat', label: 'Submateri C Pos 2 (manfaat laut Indonesia)' },
    { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (kesuburan tanah vulkanik)' },
    { sub: 'c', target: 'mt-sec-c-maritim', label: 'Submateri C Pos 1 (ciri negara maritim)' },
    { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (ciri negara agraris)' },
    { sub: 'c', target: 'mt-sec-c-vs', label: 'Submateri C Pos 4 (perbandingan maritim dan agraris)' },
    { sub: 'c', target: 'mt-sec-c-manfaat', label: 'Submateri C Pos 2 (energi alternatif laut)' },
    { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (kegiatan negara agraris)' },
    { sub: 'c', target: 'mt-sec-c-vs', label: 'Submateri C Pos 4 (budaya masyarakat maritim)' }
  ]
};

const EVAL_MATERI_REF = {
  1: { sub: 'a', target: 'mt-sec-a-cara', label: 'Submateri A Pos 4 (skala peta)' },
  2: { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (komponen peta)' },
  3: { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (tata warna peta)' },
  4: { sub: 'b', target: 'mt-sec-b-posisi', label: 'Submateri B Pos 2 (posisi silang Indonesia)' },
  5: { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (kesuburan tanah vulkanik)' },
  6: { sub: 'c', target: 'mt-sec-c-manfaat', label: 'Submateri C Pos 2 (potensi energi laut)' },
  7: { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (budaya agraris)' },
  8: { sub: 'c', target: 'mt-sec-c-ringkasan', label: 'Submateri C Pos 5 (pelestarian lahan pertanian)' },
  9: { sub: 'c', target: 'mt-sec-c-maritim', label: 'Submateri C Pos 1 (ciri negara maritim)' },
  10: { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (komponen peta)' },
  11: { sub: 'c', target: 'mt-sec-c-agraris', label: 'Submateri C Pos 3 (negara agraris dan peternakan)' },
  12: { sub: 'c', target: 'mt-sec-c-vs', label: 'Submateri C Pos 4 (budaya maritim dan agraris)' },
  13: { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (komponen peta)' },
  14: { sub: 'c', target: 'mt-sec-c-ringkasan', label: 'Submateri C Pos 5 (pelestarian ekosistem laut)' },
  15: { sub: 'c', target: 'mt-sec-c-vs', label: 'Submateri C Pos 4 (negara kepulauan, maritim, dan agraris)' },
  16: { sub: 'c', target: 'mt-sec-c-manfaat', label: 'Submateri C Pos 2 (tujuh manfaat laut)' },
  17: { sub: 'a', target: 'mt-sec-a-komponen', label: 'Submateri A Pos 3 (komponen peta)' },
  18: { sub: 'c', target: 'mt-sec-c-vs', label: 'Submateri C Pos 4 (budaya maritim dan agraris)' },
  19: { sub: 'a', target: 'mt-sec-a-cara', label: 'Submateri A Pos 4 (perbandingan skala peta)' },
  20: { sub: 'b', target: 'mt-sec-b-batas', label: 'Submateri B Pos 3 (negara kepulauan)' }
};

function bukaMateriDariFeedback(sub, targetId) {
  playClick();
  const s = sub || 'a';
  goTo('materi');
  setTimeout(() => {
    const tabBtn = document.querySelector(`.mt-tab[data-panel="${s}"]`);
    if (typeof switchTab === 'function') switchTab(s, tabBtn || null);
    setTimeout(() => {
      const targetEl = targetId ? document.getElementById(targetId) : null;
      const levelSec = targetEl ? targetEl.closest('.mt-level-section') : null;
      if (targetEl && (!levelSec || !levelSec.classList.contains('level-locked'))) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (typeof jumpToCurrentActiveLevel === 'function') {
        jumpToCurrentActiveLevel(s);
      }
    }, 120);
  }, 100);
}

function buildFeedbackHtml(status, ref) {
  const safeSub = (ref && ref.sub) || 'a';
  const safeTarget = (ref && ref.target) || `mt-sec-${safeSub}-materi1`;
  const label = (ref && ref.label) || 'materi terkait';

  if (status === 'benar') {
    return `<div class="ev-fb-box ev-fb-benar">
      <span class="ev-fb-text">Yeay, jawabanmu benar. Pemahamanmu pada konsep ini sudah tepat.</span>
    </div>`;
  }
  if (status === 'skip') {
    return `<div class="ev-fb-box ev-fb-skip">
      <span class="ev-fb-text">Soal ini sempat kamu lewati. Yuk, pelajari lagi materi <i>${label}</i> agar lebih siap pada percobaan berikutnya.</span>
      <button type="button" class="ev-fb-btn" onclick="bukaMateriDariFeedback('${safeSub}','${safeTarget}')">Pelajari ${label} →</button>
    </div>`;
  }
  return `<div class="ev-fb-box ev-fb-salah">
    <span class="ev-fb-text">Yah, jawabanmu masih kurang tepat. Jangan menyerah, ayo pelajari lagi materi <i>${label}</i>.</span>
    <button type="button" class="ev-fb-btn" onclick="bukaMateriDariFeedback('${safeSub}','${safeTarget}')">Pelajari ${label} →</button>
  </div>`;
}

let kuisSubActiveState = {
  panel: 'a',
  soal: [],
  idx: 0,
  answers: [],
  selesai: false
};

/* ── Helper LocalStorage untuk Kuis Sub-Materi (A, B, C) ── */
function getKuisSubHistory() {
  const def = {
    a: { bestScore: 0, lastScore: 0, attempts: 0, passed: false, stars: 0, lastPlayedAt: null, lastAnswers: [] },
    b: { bestScore: 0, lastScore: 0, attempts: 0, passed: false, stars: 0, lastPlayedAt: null, lastAnswers: [] },
    c: { bestScore: 0, lastScore: 0, attempts: 0, passed: false, stars: 0, lastPlayedAt: null, lastAnswers: [] }
  };
  try {
    const raw = lsGet(SK.KUIS_SUB_HISTORY);
    if (raw) {
      const parsed = JSON.parse(raw);
      ['a', 'b', 'c'].forEach(p => {
        if (parsed[p]) def[p] = { ...def[p], ...parsed[p] };
      });
    }
  } catch (e) { }

  // Sinkronkan dengan kunci legacy gmt_kuisa_pct, gmt_kuisb_pct, gmt_kuisc_pct jika sudah ada
  const legacyKeys = { a: SK.KUIS_A_PCT, b: SK.KUIS_B_PCT, c: SK.KUIS_C_PCT };
  ['a', 'b', 'c'].forEach(p => {
    const legVal = parseInt(lsGet(legacyKeys[p]) || '0', 10);
    if (legVal > def[p].bestScore) {
      def[p].bestScore = legVal;
      if (!def[p].lastScore) def[p].lastScore = legVal;
      if (!def[p].attempts) def[p].attempts = 1;
      def[p].passed = legVal >= 70;
      def[p].stars = legVal >= 100 ? 3 : legVal >= 80 ? 2 : legVal > 0 ? 1 : 0;
    }
  });
  return def;
}

function saveKuisSubHistory(hist) {
  try {
    lsSet(SK.KUIS_SUB_HISTORY, JSON.stringify(hist));
  } catch (e) { }
}

function getKuisSubSessions() {
  try {
    const raw = lsGet(SK.KUIS_SUB_SESSION);
    if (raw) return JSON.parse(raw) || {};
  } catch (e) { }
  return {};
}

function saveKuisSubSessionForPanel(panel, sessionData) {
  try {
    const all = getKuisSubSessions();
    if (sessionData === null) {
      delete all[panel];
    } else {
      all[panel] = sessionData;
    }
    lsSet(SK.KUIS_SUB_SESSION, JSON.stringify(all));
  } catch (e) { }
}

/* ── Render Kartu Gerbang Kuis (Launchpad) di Pos 7 Panel A, B, C ── */
function renderAllKuisLaunchpads() {
  ['a', 'b', 'c'].forEach(p => renderKuisLaunchpad(p));
}

function renderKuisLaunchpad(panel) {
  const container = document.getElementById('kuis-' + panel + '-container');
  if (!container) return;

  const hist = getKuisSubHistory()[panel];
  const sessions = getKuisSubSessions();
  const activeSession = sessions[panel];
  const meta = KUIS_SUB_META[panel] || KUIS_SUB_META.a;

  const hasPlayed = hist.attempts > 0 || hist.bestScore > 0;
  const starStr = hist.bestScore >= 100 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : hist.bestScore >= 80 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : hist.bestScore > 0 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : '<img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty"><img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty"><img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty">';
  const statusBadge = hist.bestScore >= 80
    ?'<span class="ks-lp-status status-lulus">Lulus KKM (Bintang Terkumpul)</span>'
    : hist.bestScore >= 70
      ?'<span class="ks-lp-status status-cukup">Tuntas Pos 7 (Capai ≥80% untuk Bintang)</span>'
      : hasPlayed
        ?'<span class="ks-lp-status status-belum">Belum Lulus (Minimal 70%)</span>'
        :'<span class="ks-lp-status status-baru">Belum Dikerjakan</span>';

  let sessionBanner = '';
  if (activeSession && Array.isArray(activeSession.answers)) {
    const answeredCount = activeSession.answers.filter(a => a !== null && a !== undefined).length;
    sessionBanner = `
      <div class="ks-lp-session-banner">
        <span><img src="iconapp/iconjam.png" alt="Jam" class="icon-jam-inline"> Ada sesi kuis yang tersimpan di LocalStorage (<b>${answeredCount}/10 soal</b> terjawab).</span>
        <button class="ks-lp-btn-resume"onclick="mulaiKuis('${panel}', false)">Lanjutkan Sesi</button>
      </div>`;
  }

  container.innerHTML = `
    <div class="ks-launchpad-card" style="--ks-accent:${meta.accent};--ks-bg:${meta.bgLight};">
      <div class="ks-lp-top">
        <div class="ks-lp-icon">${meta.icon}</div>
        <div class="ks-lp-info">
          <div class="ks-lp-subtitle">${meta.subtitle}</div>
          ${statusBadge}
        </div>
        <div class="ks-lp-score-box">
          <div class="ks-lp-stars">${starStr}</div>
          <div class="ks-lp-score-val">${hist.bestScore}%</div>
          <div class="ks-lp-score-lbl">Skor Terbaik</div>
        </div>
      </div>

      <div class="ks-lp-stats-row">
        <div class="ks-lp-stat-pill">Skor Terakhir: <b>${hasPlayed ? hist.lastScore +'%' : '-'}</b></div>
        <div class="ks-lp-stat-pill">Percobaan: <b>${hist.attempts}x</b></div>
        <div class="ks-lp-stat-pill">Tersimpan Otomatis di LocalStorage</div>
      </div>

      ${sessionBanner}

      <div class="ks-lp-actions">
        <button class="btn-mulai-kuis ks-lp-btn-main" onclick="mulaiKuis('${panel}', true)">
          ${hasPlayed ? '<img src="iconapp/iconroket.png" alt="Roket" class="icon-roket-inline"> Kerjakan Ulang di Halaman Kuis ➔' : '<img src="iconapp/iconroket.png" alt="Roket" class="icon-roket-inline"> Buka Halaman Kuis ' + meta.label + ' ➔'}
        </button>
        ${hist.lastAnswers && hist.lastAnswers.length > 0 ? `
          <button class="ks-lp-btn-review" onclick="lihatReviewKuisTersimpan('${panel}')">
            <img src="iconapp/iconbukuterbuka.png" alt="Buku" class="icon-buku-inline"> Lihat Review Jawaban Terakhir
          </button>` : ''}
      </div>
    </div>
  `;
}

/* ── Buka Halaman Khusus Kuis Sub-Materi (#screen-kuis-sub) ── */
function mulaiKuis(panel, forceNew = false) {
  playClick();
  const meta = KUIS_SUB_META[panel] || KUIS_SUB_META.a;
  const sessions = getKuisSubSessions();
  const saved = sessions[panel];

  if (!forceNew && saved && Array.isArray(saved.soal) && saved.soal.length > 0 && !saved.selesai) {
    kuisSubActiveState = {
      panel: panel,
      soal: saved.soal,
      idx: saved.idx || 0,
      answers: saved.answers || new Array(saved.soal.length).fill(null),
      selesai: false
    };
  } else {
    const soalList = shuffle([...SOAL[panel]]);
    kuisSubActiveState = {
      panel: panel,
      soal: soalList,
      idx: 0,
      answers: new Array(soalList.length).fill(null),
      selesai: false
    };
    saveKuisSubSessionForPanel(panel, kuisSubActiveState);
  }

  // Tampilkan screen-kuis-sub
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screenEl = document.getElementById('screen-kuis-sub');
  if (screenEl) {
    screenEl.classList.add('active');
    window.scrollTo(0, 0);
  }

  // Update Topbar
  const hist = getKuisSubHistory()[panel];
  document.getElementById('ks-topbar-title').innerHTML = meta.title;
  document.getElementById('ks-topbar-sub').textContent = meta.subtitle;
  document.getElementById('ks-topbar-best').innerHTML = `<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline"> Skor Terbaik: ${hist.bestScore}%`;
  document.getElementById('ks-soal-panel-badge').textContent = meta.label;

  // Tampilkan area pengerjaan, sembunyikan area hasil
  document.getElementById('ks-play-area').style.display = 'flex';
  document.getElementById('ks-result-area').style.display = 'none';
  _setEvalFocusMode(true);

  buatNavGridKuisSub();
  tampilSoalKuisSub(kuisSubActiveState.idx);
}

function ulangKuisSubBaru() {
  const panel = kuisSubActiveState.panel || 'a';
  mulaiKuis(panel, true);
}

function buatNavGridKuisSub() {
  const grid = document.getElementById('ks-nav-grid');
  if (!grid) return;
  grid.innerHTML = '';
  kuisSubActiveState.soal.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'ev-nav-btn leg-unanswered';
    btn.id = 'ks-nav-' + i;
    btn.textContent = i + 1;
    btn.onclick = () => { playClick(); tampilSoalKuisSub(i); };
    grid.appendChild(btn);
  });
  updateNavGridKuisSub();
}

function updateNavGridKuisSub() {
  kuisSubActiveState.soal.forEach((_, i) => {
    const btn = document.getElementById('ks-nav-' + i);
    if (!btn) return;
    const ans = kuisSubActiveState.answers[i];
    btn.className = 'ev-nav-btn ' + (
      i === kuisSubActiveState.idx ? 'leg-current' :
        (ans !== null && ans !== undefined) ? 'leg-answered' : 'leg-unanswered'
    );
  });
  const dijawab = kuisSubActiveState.answers.filter(a => a !== null && a !== undefined).length;
  const statEl = document.getElementById('ks-stat-jawab');
  if (statEl) statEl.textContent = dijawab;
}

let _lastKsSlideIdx = -1;

function tampilSoalKuisSub(idx) {
  const isNewQuestion = _lastKsSlideIdx !== idx;
  _lastKsSlideIdx = idx;
  kuisSubActiveState.idx = idx;
  saveKuisSubSessionForPanel(kuisSubActiveState.panel, kuisSubActiveState);

  const soal = kuisSubActiveState.soal[idx];
  const total = kuisSubActiveState.soal.length;

  document.getElementById('ks-soal-num-badge').textContent = `Soal ${idx + 1} dari ${total}`;
  document.getElementById('ks-soal-fill').style.width = ((idx + 1) / total * 100) + '%';

  const prevBtn = document.getElementById('ks-btn-prev');
  const nextBtn = document.getElementById('ks-btn-next');
  if (prevBtn) prevBtn.style.visibility = idx === 0 ? 'hidden' : 'visible';

  const isLast = idx === total - 1;
  if (nextBtn) {
    nextBtn.textContent = isLast ? 'Selesai dan Kirim ✓' : 'Selanjutnya →';
    nextBtn.onclick = isLast ? () => submitKuisSub() : () => navKuisSub(1);
  }

  const letters = ['A', 'B', 'C', 'D'];
  const picked = kuisSubActiveState.answers[idx];

  const optionsHtml = soal.o.map((optText, oi) => {
    const sel = picked === oi ? ' selected' : '';
    return `
      <button class="ev-option${sel}" onclick="pilihJawabanKuisSub(${idx}, ${oi})">
        <div class="ev-option-key">${letters[oi] || (oi + 1)}</div>
        <span>${optText}</span>
      </button>`;
  }).join('');

  const box = document.getElementById('ks-soal-box');
  if (box) {
    box.innerHTML = `
      <div class="ev-pertanyaan">${soal.q}</div>
      <div class="ev-options">${optionsHtml}</div>
    `;
    if (isNewQuestion) {
      box.classList.remove('soal-slide-in');
      void box.offsetWidth;
      box.classList.add('soal-slide-in');
    }
  }

  updateNavGridKuisSub();
}

function pilihJawabanKuisSub(soalIdx, opsiIdx) {
  playClick();
  kuisSubActiveState.answers[soalIdx] = opsiIdx;
  saveKuisSubSessionForPanel(kuisSubActiveState.panel, kuisSubActiveState);
  tampilSoalKuisSub(soalIdx);
}

function navKuisSub(arah) {
  playClick();
  const next = kuisSubActiveState.idx + arah;
  if (next >= 0 && next < kuisSubActiveState.soal.length) {
    tampilSoalKuisSub(next);
  }
}

function submitKuisSub() {
  playClick();
  const panel = kuisSubActiveState.panel;
  const soalList = kuisSubActiveState.soal;
  const answers = kuisSubActiveState.answers;

  let benar = 0;
  const reviewItems = soalList.map((s, i) => {
    const picked = answers[i];
    const isRight = picked === s.j;
    if (isRight) benar++;
    return {
      q: s.q,
      options: s.o,
      picked: picked,
      correct: s.j,
      isRight: isRight,
      pembahasan: s.pembahasan || ''
    };
  });

  const total = soalList.length;
  const pct = Math.round((benar / total) * 100);
  const salah = total - benar;

  // Simpan ke LocalStorage History & Legacy Key
  const allHist = getKuisSubHistory();
  const curHist = allHist[panel];
  const newBest = Math.max(curHist.bestScore || 0, pct);
  const newStars = newBest >= 100 ? 3 : newBest >= 80 ? 2 : newBest > 0 ? 1 : 0;

  allHist[panel] = {
    bestScore: newBest,
    lastScore: pct,
    attempts: (curHist.attempts || 0) + 1,
    passed: newBest >= 70,
    stars: newStars,
    lastPlayedAt: new Date().toISOString(),
    lastAnswers: reviewItems
  };
  saveKuisSubHistory(allHist);

  // Hapus sesi aktif karena sudah selesai
  saveKuisSubSessionForPanel(panel, null);

  // Update legacy key (menyimpan skor tertinggi agar bintang di Pencapaian tidak turun)
  markKuisPanel(panel, newBest);

  // Tandai Pos 7 selesai di Level Progress jika nilai >= 70%
  if (pct >= 70) {
    const lp = getLevelProgress();
    if (!lp[panel]) lp[panel] = { unlocked: 7, completed: [] };
    if (!lp[panel].completed.includes(7)) {
      lp[panel].completed.push(7);
      saveLevelProgress(lp);
    }
  }

  // Render halaman hasil
  tampilkanHasilKuisSub(panel, pct, benar, salah, newBest, reviewItems);
}

function tampilkanHasilKuisSub(panel, pct, benar, salah, bestScore, reviewItems) {
  const meta = KUIS_SUB_META[panel] || KUIS_SUB_META.a;
  _setEvalFocusMode(false);
  document.getElementById('ks-play-area').style.display = 'none';
  document.getElementById('ks-result-area').style.display = 'flex';
  document.getElementById('ks-topbar-best').innerHTML = `<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline"> Skor Terbaik: ${bestScore}%`;

  const lulus = pct >= 70;
  const stars = pct >= 100 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : pct >= 80 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : pct > 0 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : '<img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty"><img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty"><img src="iconapp/iconbintang.png" alt="Bintang kosong" class="icon-bintang-inline icon-bintang-empty">';
  document.getElementById('ks-hasil-stars').innerHTML = stars;
  document.getElementById('ks-hasil-mascot').src = lulus
    ? 'assets/maskot/yeay benar.webp'
    : 'assets/maskot/bawa buku.webp';

  document.getElementById('ks-hasil-judul').textContent = pct >= 80
    ? 'Kerja Bagus, Penjelajah!'
    : lulus
      ? 'Bagus, Pos 7 Tuntas!'
      : 'Tetap Semangat!';
  document.getElementById('ks-hasil-sub').textContent = pct >= 80
    ? `Kamu berhasil meraih bintang prestasi di ${meta.label}! Hasilmu sudah tersimpan.`
    : lulus
      ? `Kamu lulus ${meta.label}! Yuk, raih minimal 80% untuk membuka bintang prestasi.`
      : `Nilaimu belum mencapai 70%. Pelajari pembahasan di bawah lalu coba lagi, ya.`;

  document.getElementById('ks-stat-skor').textContent = pct + '%';
  document.getElementById('ks-stat-benar').textContent = benar;
  document.getElementById('ks-stat-salah').textContent = salah;
  document.getElementById('ks-stat-best').textContent = bestScore + '%';

  const letters = ['A', 'B', 'C', 'D'];
  const listEl = document.getElementById('ks-pembahasan-list');
  if (listEl) {
    listEl.innerHTML = reviewItems.map((item, idx) => {
      const pickedText = (item.picked !== null && item.picked !== undefined && item.options[item.picked])
        ? `${letters[item.picked]}. ${item.options[item.picked]}`
        : 'Tidak dijawab';
      const correctText = `${letters[item.correct]}. ${item.options[item.correct]}`;
      const statusClass = item.isRight ? 'benar' : (item.picked === null || item.picked === undefined) ? 'skip' : 'salah';
      const statusLabel = item.isRight ? 'Benar' : (item.picked === null || item.picked === undefined) ? 'Dilewati' : 'Kurang Tepat';
      const fallbackIdx = (SOAL[panel] || []).findIndex(s => s.q === item.q);
      const fallbackSoal = fallbackIdx >= 0 ? SOAL[panel][fallbackIdx] : null;
      const explainText = item.pembahasan || (fallbackSoal && fallbackSoal.pembahasan) || '';
      const canReveal = item.isRight || (typeof isDevModeActive === 'function' && isDevModeActive());
      const refObj = (KUIS_SUB_MATERI_REF[panel] && KUIS_SUB_MATERI_REF[panel][fallbackIdx >= 0 ? fallbackIdx : idx]) || {
        sub: panel, target: `mt-sec-${panel}-materi1`, label: `Submateri ${panel.toUpperCase()}`
      };

      return `
        <div class="ev-bahas-item">
          <div class="ev-bahas-q">Soal ${idx + 1}:<br>${item.q}</div>
          <div class="ev-bahas-row">
            <span class="ev-bahas-tag ${statusClass}">${statusLabel}</span>
            <span class="ev-bahas-tag" style="background:#EFF6FF;color:#1565C0;">Jawabanmu: ${pickedText}</span>
            ${(!item.isRight && canReveal) ? `<span class="ev-bahas-tag correct-ans">✓ Kunci: ${correctText}</span>` : ''}
          </div>
          ${buildFeedbackHtml(statusClass, refObj)}
          ${explainText ? `<div class="ev-bahas-explain">Pembahasan: ${explainText}</div>` : ''}
        </div>`;
    }).join('');
  }

  renderKuisLaunchpad(panel);
  if (pct >= 80) playLevelCelebration();
  else if (lulus) playSuccess();
  else playNotif();
  window.scrollTo(0, 0);
}

function lihatReviewKuisTersimpan(panel) {
  playClick();
  const hist = getKuisSubHistory()[panel];
  if (!hist || !hist.lastAnswers || hist.lastAnswers.length === 0) return;

  kuisSubActiveState.panel = panel;
  const meta = KUIS_SUB_META[panel] || KUIS_SUB_META.a;

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screenEl = document.getElementById('screen-kuis-sub');
  if (screenEl) screenEl.classList.add('active');

  document.getElementById('ks-topbar-title').innerHTML = meta.title;
  document.getElementById('ks-topbar-sub').textContent = meta.subtitle;

  const benar = hist.lastAnswers.filter(a => a.isRight).length;
  const salah = hist.lastAnswers.length - benar;
  tampilkanHasilKuisSub(panel, hist.lastScore, benar, salah, hist.bestScore, hist.lastAnswers);
}

function keluarKuisSubKeMateri() {
  const panel = kuisSubActiveState.panel || 'a';
  goTo('materi');
  switchTab(panel);
  setTimeout(() => {
    renderKuisLaunchpad(panel);
    const el = document.getElementById(`mt-lvl-${panel}-7`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 150);
}

function selesaiKuisSubKembaliKeMateri() {
  const panel = kuisSubActiveState.panel || 'a';
  const hist = getKuisSubHistory()[panel];
  goTo('materi');
  switchTab(panel);
  setTimeout(() => {
    renderKuisLaunchpad(panel);
    if (hist && hist.lastScore >= 70 && typeof completeMateriLevel === 'function') {
      completeMateriLevel(panel, 7);
    } else {
      const el = document.getElementById(`mt-lvl-${panel}-7`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 200);
}

/* ============================================================
   STORAGE — localStorage keys
============================================================ */
const SK = {
  NAMA: 'gmt_nama',
  SERTIF_OWNER: 'gmt_sertif_owner',
  MGA_DONE: 'gmt_mga_done',    // '1' jika selesai sempurna
  KUIS_A_PCT: 'gmt_kuisa_pct',   // angka 0-100
  MGB_DONE: 'gmt_mgb_done',
  KUIS_B_PCT: 'gmt_kuisb_pct',
  MGC_DONE: 'gmt_mgc_done',
  KUIS_C_PCT: 'gmt_kuisc_pct',
  PULAU_VISITED: 'gmt_pulau',      // JSON array nama cat pulau
  KUIS_AKHIR_PCT: 'gmt_kuis_akhir_pct',
  TUTORIAL_DONE: 'gmt_tutorial_done',
  LEVEL_PROGRESS: 'gmt_level_progress',
  KUIS_SUB_HISTORY: 'gmt_kuis_sub_history',
  KUIS_SUB_SESSION: 'gmt_kuis_sub_session',
  TTS_PROGRESS: 'gmt_tts_progress',
  EVAL_SESSION: 'gmt_eval_session',
  EVAL_RESULT: 'gmt_eval_result',
  UNSUR_VISITED: 'gmt_unsur_visited',
  AUDIO_PREF: 'gmt_audio_pref',
  DEV_MODE: 'gmt_dev_mode',
  POS_GATES: 'gmt_pos_gates',
};

const _inMemoryStore = Object.create(null);

function lsGet(key) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : (Object.prototype.hasOwnProperty.call(_inMemoryStore, key) ? _inMemoryStore[key] : null);
  } catch (e) {
    return Object.prototype.hasOwnProperty.call(_inMemoryStore, key) ? _inMemoryStore[key] : null;
  }
}

function lsSet(key, val) {
  const strVal = String(val);
  _inMemoryStore[key] = strVal;
  try {
    localStorage.setItem(key, strVal);
  } catch (e) { }
  if (typeof window.geoCloudScheduleSync === 'function') {
    window.geoCloudScheduleSync(key);
  }
}

function lsDel(key) {
  delete _inMemoryStore[key];
  try {
    localStorage.removeItem(key);
  } catch (e) { }
}

/* ============================================================
   NAMA MURID
============================================================ */
function getNama() { return lsGet(SK.NAMA) || ''; }
function getSertifOwner() { return lsGet(SK.SERTIF_OWNER) || ''; }
function isNamaTerkunciSertif() { return !!getSertifOwner(); }

function _syncNamaLockUI() {
  const locked = isNamaTerkunciSertif();
  const activeName = getSertifOwner() || getNama();

  const pBtn = document.getElementById('p-btn-ganti-nama');
  const pBadge = document.getElementById('p-nama-locked-badge');
  const pNama = document.getElementById('p-nama-value');
  if (pBtn) pBtn.style.display = locked ? 'none' : '';
  if (pBadge) pBadge.style.display = locked ? 'inline-block' : 'none';
  if (pNama && activeName) pNama.textContent = activeName;

  const cfgBtn = document.getElementById('cfg-btn-ganti-nama');
  const cfgBadge = document.getElementById('cfg-nama-locked-badge');
  const cfgNama = document.getElementById('cfg-nama-display');
  if (cfgBtn) cfgBtn.style.display = locked ? 'none' : '';
  if (cfgBadge) cfgBadge.style.display = locked ? 'inline-block' : 'none';
  if (cfgNama) cfgNama.textContent = activeName || '(Belum diisi)';
}

function showModalNama(isGanti = false) {
  if (isGanti && isNamaTerkunciSertif()) {
    _syncNamaLockUI();
    return;
  }
  const modal = document.getElementById('modal-nama');
  const input = document.getElementById('modal-nama-input');
  input.value = isGanti ? (getNama() || '') : '';
  // Kalau bukan ganti & sudah ada nama, skip modal
  if (!isGanti && getNama()) { goTo('menu'); return; }
  modal.style.display = 'flex';
  setTimeout(() => input.focus(), 100);
}

function simpanNama() {
  if (isNamaTerkunciSertif()) {
    document.getElementById('modal-nama').style.display = 'none';
    _syncNamaLockUI();
    return;
  }
  const input = document.getElementById('modal-nama-input');
  const nama = input.value.trim();
  if (!nama) { input.style.borderColor = 'var(--red)'; return; }
  lsSet(SK.NAMA, nama);
  document.getElementById('modal-nama').style.display = 'none';
  _syncNamaLockUI();
  // Kalau dari intro, lanjut ke menu
  const introEl = document.getElementById('screen-intro');
  if (introEl && introEl.classList.contains('active')) {
    goTo('menu');
  }
}

// Enter key di modal nama
document.addEventListener('DOMContentLoaded', () => {
  const inp = document.getElementById('modal-nama-input');
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') simpanNama(); });
});

function mulaiDariIntro() {
  playClick();
  if (getNama()) { goTo('menu'); return; }
  showModalNama(false);
}

/* ============================================================
   PROGRESS TRACKING — dipanggil dari fungsi game/kuis
============================================================ */
function markMgaDone() {
  lsSet(SK.MGA_DONE, '1');
  refreshPencapaian();
}
function markMgbDone() {
  lsSet(SK.MGB_DONE, '1');
  refreshPencapaian();
}
function markMgcDone() {
  lsSet(SK.MGC_DONE, '1');
  refreshPencapaian();
}
function markKuisPanel(panel, pct) {
  if (panel === 'a') lsSet(SK.KUIS_A_PCT, pct);
  if (panel === 'b') lsSet(SK.KUIS_B_PCT, pct);
  if (panel === 'c') lsSet(SK.KUIS_C_PCT, pct);
  refreshPencapaian();
}
function markPulauVisited(cat) {
  const visited = getPulauVisited();
  if (!visited.includes(cat)) {
    visited.push(cat);
    lsSet(SK.PULAU_VISITED, JSON.stringify(visited));
    refreshPencapaian();
  }
}
function getPulauVisited() {
  try { return JSON.parse(lsGet(SK.PULAU_VISITED) || '[]'); } catch { return []; }
}
function markKuisAkhir(pct) {
  lsSet(SK.KUIS_AKHIR_PCT, pct);
  refreshPencapaian();
}

/* ============================================================
   PENCAPAIAN — Direct Navigation & Helpers
============================================================ */
const PULAU_DATA = [
  { name: 'Sumatera', label: 'Sumatra', icon: '<img src="iconapp/iconmacan.png" alt="Sumatra" class="icon-fauna-stamp">' },
  { name: 'Jawa', label: 'Jawa', icon: '<img src="iconapp/icongunungberapi.png" alt="Jawa" class="icon-fauna-stamp">' },
  { name: 'Kalimantan', label: 'Kalimantan', icon: '<img src="iconapp/iconorangutan.png" alt="Kalimantan" class="icon-fauna-stamp">' },
  { name: 'Sulawesi', label: 'Sulawesi', icon: '<img src="iconapp/iconpulau.png" alt="Sulawesi" class="icon-fauna-stamp">' },
  { name: 'Papua', label: 'Papua', icon: '<img src="iconapp/iconpulau.png" alt="Papua" class="icon-fauna-stamp">' },
  { name: 'Maluku', label: 'Maluku', icon: '<img src="iconapp/iconkapal.png" alt="Maluku" class="icon-fauna-stamp">' },
  { name: 'Bali', label: 'Bali', icon: '<img src="iconapp/iconpulau.png" alt="Bali" class="icon-fauna-stamp">' }
];

function bukaMisiMateri(id) {
  playClick();
  if (id === 'mga') {
    goTo('materi');
    switchTab('a');
    setTimeout(() => {
      const el = document.getElementById('minigame-a');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  } else if (id === 'kuisa') {
    const p = getLevelProgress();
    if (p.a && p.a.unlocked >= 7) {
      mulaiKuis('a', false);
    } else {
      goTo('materi');
      switchTab('a');
      setTimeout(() => {
        const el = document.getElementById('kuis-a-container') || document.getElementById('mt-sec-a-ringkasan');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 320);
    }
  } else if (id === 'mgb') {
    goTo('materi');
    switchTab('b');
    setTimeout(() => {
      const el = document.getElementById('minigame-b') || document.getElementById('panel-b');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  } else if (id === 'kuisb') {
    const p = getLevelProgress();
    if (p.b && p.b.unlocked >= 7) {
      mulaiKuis('b', false);
    } else {
      goTo('materi');
      switchTab('b');
      setTimeout(() => {
        const el = document.getElementById('kuis-b-container') || document.getElementById('panel-b');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 320);
    }
  } else if (id === 'mgc') {
    goTo('materi');
    switchTab('c');
    setTimeout(() => {
      const el = document.getElementById('minigame-c') || document.getElementById('panel-c');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 320);
  } else if (id === 'kuisc') {
    const p = getLevelProgress();
    if (p.c && p.c.unlocked >= 7) {
      mulaiKuis('c', false);
    } else {
      goTo('materi');
      switchTab('c');
      setTimeout(() => {
        const el = document.getElementById('kuis-c-container') || document.getElementById('panel-c');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 320);
    }
  }
}

function bukaMisiPeta(pulauName) {
  playClick();
  goTo('peta');
  setTimeout(() => {
    if (typeof focusPulau === 'function') {
      focusPulau(pulauName);
    }
  }, 350);
}

function bukaMisiEvaluasi() {
  playClick();
  goTo('kuis');
}

/* ── Smooth Counter Animation ── */
function animatePctCounter(targetPct) {
  // p-total-pct sekarang dihandle oleh ring animation di refreshPencapaian
  // Fungsi ini dipertahankan untuk backward compat
}

/* ── Confetti Celebration Effect ── */
let confettiRan = false;
function triggerPencapaianConfetti() {
  if (confettiRan) return;
  confettiRan = true;
  const wrap = document.getElementById('p-confetti-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';

  const colors = ['#FFD700', '#FF6B35', '#0288D1', '#4CAF50', '#E91E63', '#9C27B0', '#00BCD4'];
  const count = 40;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'p-confetti-piece';
    const left = Math.random() * 100;
    const dur = (2.2 + Math.random() * 2).toFixed(2);
    const delay = (Math.random() * 0.8).toFixed(2);
    const bg = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.floor(8 + Math.random() * 8);

    el.style.left = left + '%';
    el.style.width = size + 'px';
    el.style.height = (size * 1.3) + 'px';
    el.style.background = bg;
    el.style.setProperty('--dur', dur + 's');
    el.style.animationDelay = delay + 's';
    wrap.appendChild(el);
  }

  setTimeout(() => {
    wrap.innerHTML = '';
    confettiRan = false;
  }, 5000);
}

/* ── Dynamic Guidance Box ── */
function renderGuidanceBox(allDoneCount, total) {
  const el = document.getElementById('p-guidance-box');
  if (!el) return;

  if (allDoneCount === 0) {
    el.innerHTML = `
      <div class="p-guide-card welcome">
        <div class="p-guide-icon"><img src="iconapp/iconsapa.png" alt="Sapa" class="icon-sapa-card"></div>
        <div class="p-guide-body">
          <div class="p-guide-title">Selamat Datang, Penjelajah Cilik!</div>
          <div class="p-guide-desc">Petualanganmu baru saja dimulai. Ayo jelajahi peta atau pelajari materi pertama untuk mengoleksi lencana pertamamu!</div>
        </div>
        <button class="p-guide-btn" onclick="goTo('materi')">Mulai Belajar <img src="iconapp/iconroket.png" alt="Roket" class="icon-roket-inline"></button>
      </div>
    `;
  } else if (allDoneCount === total) {
    el.innerHTML = `
      <div class="p-guide-card victory">
        <div class="p-guide-icon"><img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-card"></div>
        <div class="p-guide-body">
          <div class="p-guide-title">Selamat, Kapten Ekspedisi Nusantara!</div>
          <div class="p-guide-desc">Seluruh 14 misi dan ujian kelulusan telah tuntas dengan gemilang! Peti Sertifikat Emas kini terbuka untukmu.</div>
        </div>
      </div>
    `;
    setTimeout(() => {
      triggerPencapaianConfetti();
      playSuccess();
    }, 400);
  } else {
    let nextTarget = 4;
    let nextTitle = '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> Pengembara Peta';
    if (allDoneCount >= 11) {
      nextTarget = 14;
      nextTitle ='Kapten Ekspedisi Nusantara';
    } else if (allDoneCount >= 7) {
      nextTarget = 11;
      nextTitle ='Garuda Penjelajah';
    } else if (allDoneCount >= 4) {
      nextTarget = 7;
      nextTitle = '<img src="iconapp/iconkapal.png" alt="Kapal" class="icon-kapal-inline"> Pelaut Tangguh Nusantara';
    }
    const diff = nextTarget - allDoneCount;
    el.innerHTML = `
      <div class="p-guide-card in-progress">
        <div class="p-guide-icon"><img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-card"></div>
        <div class="p-guide-body">
          <div class="p-guide-title">Terus Maju, Penjelajah!</div>
          <div class="p-guide-desc">Selesaikan <b>${diff} misi lagi</b> untuk naik ke gelar <b>${nextTitle}</b>. Kamu pasti bisa!</div>
        </div>
      </div>
    `;
  }
}

/* ============================================================
   PENCAPAIAN — Main Render Function
============================================================ */
function refreshPencapaian() {
  if (!document.getElementById('p-list-materi')) return;

  const nama = getSertifOwner() || getNama() || 'Penjelajah Cilik';
  const elNama = document.getElementById('p-nama-value');
  if (elNama) elNama.textContent = nama;
  _syncNamaLockUI();

  // ── Materi items ──────────────────────────────────────────
  const mgaDone = lsGet(SK.MGA_DONE) === '1';
  const kuisAPct = parseInt(lsGet(SK.KUIS_A_PCT) || '0');
  const mgbDone = lsGet(SK.MGB_DONE) === '1';
  const kuisBPct = parseInt(lsGet(SK.KUIS_B_PCT) || '0');
  const mgcDone = lsGet(SK.MGC_DONE) === '1';
  const kuisCPct = parseInt(lsGet(SK.KUIS_C_PCT) || '0');

  const materiItems = [
    { id: 'mga', type: 'Mini Game A', title: 'Komponen Peta', icon: '<img src="iconapp/icongame.png" alt="Mini Game" class="icon-game-card">', done: mgaDone, val: mgaDone ? '✓ Selesai' : 'Belum', pct: mgaDone ? 100 : 0 },
    { id: 'kuisa', type: 'Kuis Materi A', title: 'Membaca Peta', icon: '<img src="iconapp/iconpensil.png" alt="Kuis" class="icon-pensil-card">', done: kuisAPct >= 80, val: kuisAPct ? kuisAPct + '%' : 'Belum', pct: kuisAPct },
    { id: 'mgb', type: 'Mini Game B', title: 'Letak Indonesia', icon: '<img src="iconapp/icongame.png" alt="Mini Game" class="icon-game-card">', done: mgbDone, val: mgbDone ? '✓ Selesai' : 'Belum', pct: mgbDone ? 100 : 0 },
    { id: 'kuisb', type: 'Kuis Materi B', title: 'Letak Geografis', icon: '<img src="iconapp/iconpensil.png" alt="Kuis" class="icon-pensil-card">', done: kuisBPct >= 80, val: kuisBPct ? kuisBPct + '%' : 'Belum', pct: kuisBPct },
    { id: 'mgc', type: 'Mini Game C', title: 'Maritim dan Agraris', icon: '<img src="iconapp/icongame.png" alt="Mini Game" class="icon-game-card">', done: mgcDone, val: mgcDone ? '✓ Selesai' : 'Belum', pct: mgcDone ? 100 : 0 },
    { id: 'kuisc', type: 'Kuis Materi C', title: 'Karakteristik RI', icon: '<img src="iconapp/iconpensil.png" alt="Kuis" class="icon-pensil-card">', done: kuisCPct >= 80, val: kuisCPct ? kuisCPct + '%' : 'Belum', pct: kuisCPct },
  ];

  // ── Peta items (7 Pulau) ──────────────────────────────────
  const visited = getPulauVisited();
  const petaItems = PULAU_DATA.map(p => ({
    name: p.name,
    label: p.label || p.name,
    icon: p.icon,
    done: visited.includes(p.name)
  }));

  // ── Kuis Akhir ────────────────────────────────────────────
  const kuisAkhirPct = parseInt(lsGet(SK.KUIS_AKHIR_PCT) || '0');
  const kuisAkhirDone = kuisAkhirPct >= 80;

  // ── Render Misi Materi Grid (upgraded with mini score bar) ─
  const elMateri = document.getElementById('p-list-materi');
  if (elMateri) {
    elMateri.innerHTML = materiItems.map(item => {
      const isKuis = item.id.startsWith('kuis');
      const starLabel = item.done ? (item.pct >= 100 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : item.pct >= 80 ? '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"><img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">' : '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">') : '';
      const barHTML = isKuis ? `
        <div class="p-materi-score-bar">
          <div class="p-materi-score-fill" style="width:${item.pct}%"></div>
        </div>` : '';
      return `
      <div class="p-materi-card ${item.done ? 'card-done' : ''}" onclick="bukaMisiMateri('${item.id}')" title="Klik untuk membuka ${item.title}">
        <div class="p-materi-icon-wrap">${item.icon}</div>
        <div class="p-materi-content">
          <div class="p-materi-type">${item.type}</div>
          <div class="p-materi-name">${item.title}</div>
          ${barHTML}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
          <div class="p-materi-val-badge ${item.done ? 'val-done' : ''}">${item.val}${starLabel ? ' ' + starLabel : ''}</div>
          <span class="p-action-tag ${item.done ? 'action-replay' : 'action-play'}">
            ${item.done ? 'Main Lagi ↺' : 'Mainkan ➔'}
          </span>
        </div>
      </div>`;
    }).join('');
  }

  // ── Render Paspor 7 Pulau (Clickable) ─────────────────────
  const elPeta = document.getElementById('p-list-peta');
  if (elPeta) {
    elPeta.innerHTML = petaItems.map(p => `
      <div class="p-stamp-card ${p.done ? 'stamp-visited' : 'stamp-locked'}" onclick="bukaMisiPeta('${p.name}')" title="Klik untuk menjelajahi Pulau ${p.label}">
        <div class="p-stamp-icon">${p.icon}</div>
        <div class="p-stamp-name">${p.label}</div>
        <div class="p-stamp-badge">${p.done ? 'TERJELAJAHI ✓' : 'Buka Peta ➔'}</div>
      </div>
    `).join('');
  }

  // ── Render Evaluasi Akhir (Clickable) ─────────────────────
  const elKuis = document.getElementById('p-list-kuis');
  if (elKuis) {
    elKuis.innerHTML = `
      <div class="p-kuis-akhir-box ${kuisAkhirDone ? 'kuis-done' : ''}" onclick="bukaMisiEvaluasi()" title="Klik untuk membuka Evaluasi Akhir">
        <div class="p-kuis-icon-wrap">${kuisAkhirDone ?'<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-card">':'<img src="iconapp/icontask.png" alt="Evaluasi" class="icon-task-card">'}</div>
        <div style="flex:1;min-width:0;">
          <div class="p-kuis-title">${kuisAkhirDone ? 'Ujian Mahkota Berhasil Ditaklukkan!' : 'Evaluasi Akhir Penjelajah'}</div>
          <div class="p-kuis-desc">${kuisAkhirDone ? 'Selamat! Kamu telah menguasai seluruh materi geografi Nusantara.' : 'Raih nilai minimal 80% pada evaluasi akhir untuk membuka sertifikat.'}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div class="p-kuis-status ${kuisAkhirDone ? 'val-done' : ''}">${kuisAkhirPct ? kuisAkhirPct + '%' : 'Belum'}</div>
          <span class="p-action-tag ${kuisAkhirDone ? 'action-replay' : 'action-play'}">
            ${kuisAkhirDone ? 'Ulangi Ujian ↺' : 'Mulai Ujian ➔'}
          </span>
        </div>
      </div>
    `;
  }

  // ── Total Progress & Calculations ─────────────────────────
  const allDoneCount = materiItems.filter(i => i.done).length +
    petaItems.filter(i => i.done).length +
    (kuisAkhirDone ? 1 : 0);
  const total = materiItems.length + petaItems.length + 1; // 14
  const pct = Math.round(allDoneCount / total * 100);
  const remaining = total - allDoneCount;

  // ── Stars count (kuis score-based) ──────────────────────
  let starsCount = 0;
  [kuisAPct, kuisBPct, kuisCPct].forEach(p => {
    if (p >= 100) starsCount += 3;
    else if (p >= 80) starsCount += 2;
    else if (p > 0) starsCount += 1;
  });

  // ── Badge counts dinamis ─────────────────────────────────
  const materiDoneCount = materiItems.filter(i => i.done).length;
  const petaDoneCount = petaItems.filter(i => i.done).length;
  const lencanaCount = (mgaDone ? 1 : 0) + (mgbDone ? 1 : 0) + (mgcDone ? 1 : 0) +
    (kuisAkhirDone ? 1 : 0) + Math.floor(petaDoneCount / 7);

  const elStars = document.getElementById('p-stars-count');
  const elMisi = document.getElementById('p-misi-count');
  const elLencana = document.getElementById('p-lencana-count');
  const elBadgeM = document.getElementById('p-badge-misi-materi');
  const elBadgeP = document.getElementById('p-badge-paspor');
  const elBarLbl = document.getElementById('p-bar-pct-label');

  if (elStars) elStars.textContent = starsCount + '/9';
  if (elMisi) elMisi.textContent = allDoneCount + '/' + total;
  if (elLencana) elLencana.textContent = lencanaCount;
  if (elBadgeM) elBadgeM.textContent = materiDoneCount + '/6 Selesai';
  if (elBadgeP) elBadgeP.textContent = petaDoneCount + '/7 Terjelajahi';
  if (elBarLbl) elBarLbl.textContent = allDoneCount + '/' + total;

  // Rank / Title berdasarkan progress
  let rankText = '<img src="iconappv2/icon-bacpak.png" alt="" class="icon-v2-inline"> Penjelajah Pemula';
  let rankClass = '';
  if (pct >= 100) { rankText ='Kapten Ekspedisi Nusantara'; rankClass ='rank-master'; }
  else if (pct >= 75) { rankText ='Garuda Penjelajah'; rankClass ='rank-tangguh'; }
  else if (pct >= 50) { rankText = '<img src="iconapp/iconkapal.png" alt="Kapal" class="icon-kapal-inline"> Pelaut Tangguh Nusantara'; rankClass = 'rank-tangguh'; }
  else if (pct >= 25) { rankText = '<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-inline"> Pengembara Peta'; rankClass = ''; }

  const elRank = document.getElementById('p-rank-badge');
  if (elRank) elRank.innerHTML = rankText;

  // Update avatar ring class based on rank
  const elIdCard = document.querySelector('.p-id-card');
  if (elIdCard) {
    elIdCard.classList.remove('rank-tangguh', 'rank-master');
    if (rankClass) elIdCard.classList.add(rankClass);
  }

  // ── Animasi Progress Ring SVG ────────────────────────────
  animatePctCounter(pct);
  const circumference = 326.7;
  const ringEl = document.getElementById('p-ring-fill');
  const pctEl = document.getElementById('p-total-pct');
  if (ringEl) {
    ringEl.style.strokeDashoffset = circumference; // reset
    setTimeout(() => {
      const offset = circumference - (pct / 100) * circumference;
      ringEl.style.strokeDashoffset = offset;
    }, 80);
  }
  if (pctEl) {
    pctEl.textContent = '0%';
    let startVal = 0;
    const step = () => {
      if (startVal < pct) {
        startVal = Math.min(startVal + 2, pct);
        pctEl.textContent = startVal + '%';
        requestAnimationFrame(step);
      }
    };
    setTimeout(step, 80);
  }

  // Animasi gliding bar & kapal meluncur
  const elBar = document.getElementById('p-total-bar');
  const elShip = document.getElementById('p-ship-pin');
  if (elBar) elBar.style.width = '0%';
  if (elShip) elShip.style.left = '2%';

  setTimeout(() => {
    if (elBar) elBar.style.width = pct + '%';
    if (elShip) {
      const clampedPct = Math.min(Math.max(pct, 2), 98);
      elShip.style.left = clampedPct + '%';
    }
  }, 60);

  // Milestones Checkpoints
  const setMsActive = (id, condition) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('p-ms-active', condition);
  };
  setMsActive('p-ms-25', pct >= 25);
  setMsActive('p-ms-50', pct >= 50);
  setMsActive('p-ms-75', pct >= 75);
  setMsActive('p-ms-100', pct >= 100);

  // Stats text
  const elSub = document.getElementById('p-total-sub');
  if (elSub) elSub.textContent = `${allDoneCount} dari ${total} misi selesai`;

  const elRemainingSub = document.getElementById('p-remaining-sub');
  if (elRemainingSub) {
    elRemainingSub.textContent = remaining === 0 ?'Semua Misi Selesai!':`Tersisa ${remaining} misi lagi`;
  }

  // Render guidance box
  renderGuidanceBox(allDoneCount, total);

  // ── Sertifikat unlock ─────────────────────────────────────
  const allDone = allDoneCount === total;
  const elLock = document.getElementById('p-sertif-lock');
  const elBtn = document.getElementById('p-sertif-btn');
  const elDesc = document.getElementById('p-sertif-lock-desc');

  if (elLock) elLock.style.display = allDone ? 'none' : 'flex';
  if (elBtn) elBtn.style.display = allDone ? 'flex' : 'none';
  if (elDesc && !allDone) {
    elDesc.textContent = `Tinggal ${remaining} misi lagi untuk membuka Peti Sertifikat Emas! Ayo tuntaskan petualanganmu!`;
  }

  if (typeof initInteractiveCardsReveal === 'function') {
    initInteractiveCardsReveal();
  }
}

/* ============================================================
   SERTIFIKAT — canvas render + download
============================================================ */
// Simpan dataURL sertifikat setelah render
let _sertifDataURL = null;
let _sertifNama = null;

function editNamaSebelumKunciSertif() {
  playClick();
  const lockModal = document.getElementById('modal-kunci-nama-sertif');
  if (lockModal) lockModal.style.display = 'none';
  showModalNama(true);
}

function konfirmasiKunciNamaSertif() {
  playClick();
  const owner = getNama() || 'Pelajar';
  lsSet(SK.SERTIF_OWNER, owner);
  lsSet(SK.NAMA, owner);
  const lockModal = document.getElementById('modal-kunci-nama-sertif');
  if (lockModal) lockModal.style.display = 'none';
  _syncNamaLockUI();
  unduhSertifikat();
}

function unduhSertifikat() {
  playClick();
  if (!isNamaTerkunciSertif()) {
    const previewEl = document.getElementById('kunci-nama-preview');
    if (previewEl) previewEl.textContent = getNama() || 'Pelajar';
    const lockModal = document.getElementById('modal-kunci-nama-sertif');
    if (lockModal) {
      lockModal.style.display = 'flex';
      return;
    }
  }
  const nama = getSertifOwner() || getNama() || 'Pelajar';
  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const canvas = document.getElementById('sertif-canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = 'assets/images/sertifikat-template.png';

  const _showPreview = () => {
    _sertifDataURL = canvas.toDataURL('image/png');
    _sertifNama = nama;
    const previewImg = document.getElementById('sertif-preview-img');
    if (previewImg) previewImg.src = _sertifDataURL;
    const modal = document.getElementById('modal-sertif-preview');
    if (modal) {
      modal.style.display = 'flex';
      // Animasi bintang kecil
      modal.querySelectorAll('.sertif-star').forEach(s => {
        s.style.animation = 'none'; void s.offsetWidth;
        s.style.animation = '';
      });
    }
    playSuccess();
  };

  img.onload = () => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);
    const W = img.naturalWidth;
    const H = img.naturalHeight;
    // Nama murid — di dalam kotak ungu tengah (~54% dari atas)
    ctx.font = `bold ${Math.round(W * 0.048)}px Georgia, serif`;
    ctx.fillStyle = '#3B2F8F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nama, W * 0.5, H * 0.510);
    // Tanggal — tepat di sebelah kanan kata "pada" agar tidak menimpa
    ctx.font = `${Math.round(W * 0.022)}px Arial, sans-serif`;
    ctx.fillStyle = '#444';
    ctx.textAlign = 'left';
    ctx.fillText(tgl, W * 0.462, H * 0.685);
    _showPreview();
  };

  img.onerror = () => {
    // Fallback: buat sertifikat dari kode kalau template belum ada
    canvas.width = 1200;
    canvas.height = 850;
    const grad = ctx.createLinearGradient(0, 0, 1200, 850);
    grad.addColorStop(0, '#E3F2FD');
    grad.addColorStop(1, '#E8F5E9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 850);
    ctx.strokeStyle = '#1565C0'; ctx.lineWidth = 18;
    ctx.strokeRect(30, 30, 1140, 790);
    ctx.strokeStyle = '#FFD600'; ctx.lineWidth = 6;
    ctx.strokeRect(46, 46, 1108, 758);
    ctx.fillStyle = '#1565C0';
    ctx.font = 'bold 64px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SERTIFIKAT BELAJAR', 600, 160);
    ctx.font = '30px Arial, sans-serif'; ctx.fillStyle = '#555';
    ctx.fillText('GeoMapTara: Media Pembelajaran IPAS Kelas 5 SD', 600, 220);
    ctx.fillStyle = '#FFD600'; ctx.fillRect(200, 245, 800, 5);
    ctx.font = '28px Arial'; ctx.fillStyle = '#333';
    ctx.fillText('Diberikan kepada:', 600, 320);
    ctx.font = 'bold 72px Georgia, serif'; ctx.fillStyle = '#1565C0';
    ctx.fillText(nama, 600, 430);
    ctx.fillStyle = '#1565C0'; ctx.fillRect(250, 455, 700, 3);
    ctx.font = '26px Arial'; ctx.fillStyle = '#444';
    ctx.fillText('telah menyelesaikan seluruh materi dan kuis dengan hasil terbaik', 600, 520);
    ctx.fillText('pada program pembelajaran Geografi Indonesia', 600, 560);
    ctx.font = '22px Arial'; ctx.fillStyle = '#777';
    ctx.fillText(tgl, 600, 650);
    _showPreview();
  };
}

function unduhSertifikatPNG() {
  playClick();
  if (!_sertifDataURL) return;
  const a = document.createElement('a');
  a.download = 'Sertifikat_GeoMapTara_' + (_sertifNama || 'Pelajar').replace(/\s+/g, '_') + '.png';
  a.href = _sertifDataURL;
  a.click();
  playSuccess();
}

function closeSertifPreview() {
  playClick();
  const modal = document.getElementById('modal-sertif-preview');
  if (modal) modal.style.display = 'none';
}


/* ============================================================
   RESET PROGRESS
============================================================ */
function confirmResetProgress() {
  playClick();
  document.getElementById('modal-reset-1').style.display = 'flex';
}
function showResetStep2() {
  document.getElementById('modal-reset-1').style.display = 'none';
  document.getElementById('modal-reset-2').style.display = 'flex';
}
function doResetProgress() {
  Object.values(SK).forEach(key => {
    if (key !== SK.NAMA && key !== SK.AUDIO_PREF && key !== SK.DEV_MODE) lsDel(key); // Nama, audio & mode dev tetap disimpan
  });
  // Reset juga tutorial agar muncul kembali
  lsDel(SK.TUTORIAL_DONE);
  // Reset aktivitas unsur materi
  _visitedUnsurSet.clear();
  document.querySelectorAll('.unsur-btn.visited-unsur').forEach(b => b.classList.remove('visited-unsur'));
  const trackerEl = document.getElementById('komponen-tracker-text');
  if (trackerEl) trackerEl.textContent = '0/7 Komponen Diamati';
  // Reset sesi evaluasi CBT yang sedang berjalan
  clearInterval(evState.interval);
  evState.aktif = false;
  document.getElementById('modal-reset-2').style.display = 'none';
  refreshPencapaian();
  if (typeof initLevelSystem === 'function') initLevelSystem();
  if (typeof initAllTTS === 'function') initAllTTS();
  if (typeof renderAllKuisLaunchpads === 'function') renderAllKuisLaunchpads();
  if (typeof resetPosGateDOM === 'function') resetPosGateDOM();
  playNotif();
}

/* ============================================================
   HOOK — focusPulau sudah langsung di-patch di fungsi aslinya
============================================================ */


/* ============================================================
   EVALUASI CBT
============================================================ */
const EVAL_DURASI = 30 * 60; // 30 menit dalam detik

const soalEvaluasi = [
  // ── Bagian I: Pilihan Ganda Biasa (Nomor 1–8) ──
  {
    id: 1, tipe: 'pg',
    level: 'C4 – Menganalisis Fungsi Skala Peta',
    pertanyaan: 'Rafi sedang mengamati peta Provinsi Nusa Tenggara Barat yang memiliki skala 1:425.000. Ia mengukur jarak lurus antara Kota Mataram dan sebuah kota kabupaten di peta tersebut menggunakan penggaris dan mendapati jaraknya adalah 4 cm. Apabila Rafi ingin menempuh perjalanan darat antara kedua kota tersebut, kesimpulan yang paling tepat mengenai jarak tempuhnya adalah ....',
    pilihan: [
      'A. jarak sebenarnya tepat 17 km karena garis lurus di peta selalu sama dengan panjang jalan raya',
      'B. jarak sebenarnya lebih dari 17 km karena jalur darat di permukaan bumi berbelok-belok mengikuti kontur wilayah',
      'C. jarak sebenarnya kurang dari 17 km karena peta menggambarkan wilayah pada bidang datar',
      'D. jarak sebenarnya adalah 1.700 km karena setiap 1 cm pada peta mewakili 425 km'
    ],
    jawaban: 1,
    pembahasan: 'Pada skala 1:425.000, jarak lurus 4 cm setara dengan 4 × 425.000 cm = 1.700.000 cm = 17 km. Karena jalan darat berbelok-belok mengikuti kontur wilayah, jarak tempuh sebenarnya lebih dari 17 km.'
  },
  {
    id: 2, tipe: 'pg',
    level: 'C5 – Mengevaluasi Komponen Peta',
    gambar: 'assets/soal/soal2.jpg',
    pertanyaan: 'Seorang turis asing ingin mendaki gunung tertinggi di Pulau Jawa menggunakan peta seperti pada gambar di atas. Kendala utama yang akan dialami turis tersebut saat menggunakan peta itu adalah ....',
    pilihan: [
      'A. tidak dapat menentukan arah utara dan selatan wilayah Pulau Jawa',
      'B. tidak mengetahui nama provinsi yang sedang ia kunjungi',
      'C. tidak dapat membedakan arti simbol gunung berapi dan gagal memperkirakan jarak tempuh pendakian',
      'D. tidak dapat melihat batas antara wilayah daratan dan wilayah lautan di sekitar Pulau Jawa'
    ],
    jawaban: 2,
    pembahasan: 'Tanpa legenda (keterangan simbol) dan skala, pembaca peta tidak dapat membedakan jenis simbol gunung berapi maupun memperkirakan jarak tempuh pendakian.'
  },
  {
    id: 3, tipe: 'pg',
    level: 'C4 – Menganalisis Tata Warna Peta',
    pertanyaan: 'Dalam tata warna peta, wilayah perairan digambarkan dengan warna biru, dataran rendah dengan warna hijau, dan dataran tinggi dengan warna kuning hingga cokelat. Jika sebuah kabupaten di Indonesia pada peta didominasi oleh warna hijau muda di bagian utara dan warna cokelat tua di bagian selatan, mata pencaharian penduduk yang paling sesuai dikembangkan secara berurutan dari utara ke selatan adalah ....',
    pilihan: [
      'A. perkebunan teh di utara dan pertambangan garam di selatan',
      'B. tambak ikan bandeng di utara dan perkebunan sayuran dataran tinggi di selatan',
      'C. peternakan sapi perah di utara dan budi daya rumput laut di selatan',
      'D. perdagangan antarpulau di utara dan penangkapan ikan tuna di selatan'
    ],
    jawaban: 1,
    pembahasan: 'Warna hijau menunjukkan dataran rendah/pesisir (cocok untuk tambak ikan bandeng), sedangkan warna cokelat tua menunjukkan dataran tinggi (cocok untuk perkebunan sayuran dataran tinggi).'
  },
  {
    id: 4, tipe: 'pg',
    level: 'C4 – Menganalisis Letak Geografis Indonesia',
    pertanyaan: 'Indonesia terletak di posisi silang antara Benua Asia dan Benua Australia serta di antara Samudra Hindia dan Samudra Pasifik. Dampak logis dari posisi strategis tersebut terhadap kondisi sosial budaya masyarakat Indonesia adalah ....',
    pilihan: [
      'A. masyarakat Indonesia hanya berinteraksi dengan negara-negara yang memiliki daratan yang menyatu',
      'B. terjadinya percampuran budaya (akulturasi) akibat banyaknya pedagang asing yang singgah di pelabuhan Nusantara sejak dahulu',
      'C. seluruh wilayah Indonesia memiliki iklim dingin karena diapit oleh dua samudra yang sangat luas',
      'D. budaya asli daerah pesisir menjadi hilang sepenuhnya karena digantikan oleh budaya dari Benua Australia'
    ],
    jawaban: 1,
    pembahasan: 'Posisi silang Indonesia di jalur pelayaran perdagangan dunia menyebabkan banyak pedagang asing singgah sehingga memicu percampuran budaya (akulturasi).'
  },
  {
    id: 5, tipe: 'pg',
    level: 'C4 – Menganalisis Hubungan Kondisi Geografis dengan Kesuburan Tanah',
    gambar: 'assets/soal/soal5.jpg',
    pertanyaan: 'Perhatikan peta persebaran gunung berapi di Indonesia.\nMeskipun keberadaan gunung berapi aktif sering menimbulkan risiko bencana erupsi, wilayah di sekitar lereng gunung berapi di Indonesia tetap padat penduduk dan menjadi pusat kegiatan agraris karena ....',
    pilihan: [
      'A. wilayah lereng gunung berapi memiliki curah hujan yang sangat rendah sehingga cocok untuk menjemur hasil panen',
      'B. abu vulkanik yang dikeluarkan gunung berapi mengandung mineral yang mampu menyuburkan tanah untuk pertanian dan perkebunan',
      'C. suhu udara di puncak gunung berapi sangat panas sehingga mempercepat pertumbuhan tanaman padi',
      'D. lereng gunung berapi selalu berdekatan dengan pantai sehingga memudahkan distribusi hasil tani lewat laut'
    ],
    jawaban: 1,
    pembahasan: 'Abu vulkanik gunung berapi mengandung mineral yang menyuburkan tanah di sekitarnya sehingga mendukung kegiatan pertanian dan perkebunan.'
  },
  {
    id: 6, tipe: 'pg',
    level: 'C5 – Mengevaluasi Potensi Maritim',
    pertanyaan: 'Pulau X merupakan pulau kecil yang dikelilingi lautan luas dengan gelombang yang cukup kuat dan angin laut yang bertiup kencang sepanjang tahun. Namun, pulau tersebut belum memiliki jaringan listrik dari pulau utama. Berdasarkan materi pemanfaatan laut Indonesia, solusi paling tepat untuk mengatasi masalah energi di Pulau X adalah ....',
    pilihan: [
      'A. membangun pembangkit listrik tenaga uap berbahan bakar batu bara dari luar negeri',
      'B. memanfaatkan angin laut untuk membangun pembangkit listrik tenaga angin sebagai energi alternatif',
      'C. mengimpor baterai raksasa setiap minggu menggunakan kapal layar tradisional',
      'D. memindahkan seluruh penduduk Pulau X ke pulau besar agar mendapatkan listrik'
    ],
    jawaban: 1,
    pembahasan: 'Laut Indonesia memiliki potensi energi alternatif berupa pembangkit listrik tenaga angin di kawasan pesisir yang berangin kencang.'
  },
  {
    id: 7, tipe: 'pg',
    level: 'C4 – Menganalisis Perubahan Budaya Agraris',
    gambar: 'assets/soal/soal7.jpg',
    pertanyaan: 'Perhatikan gambar perubahan alat pertanian tersebut.\nDampak positif yang paling dirasakan masyarakat agraris akibat pergeseran penggunaan alat tradisional menjadi mesin modern adalah ....',
    pilihan: [
      'A. hilangnya tradisi gotong royong dan pesta panen di desa',
      'B. proses panen dan pengolahan padi menjadi jauh lebih cepat selesai sehingga menghemat waktu dan tenaga petani',
      'C. lahan persawahan menjadi semakin sempit karena terpakai untuk parkir mesin',
      'D. petani tidak lagi membutuhkan tanah yang subur untuk menanam padi'
    ],
    jawaban: 1,
    pembahasan: 'Mesin modern mempercepat proses panen dan pengolahan hasil pertanian sehingga menghemat waktu dan tenaga petani.'
  },
  {
    id: 8, tipe: 'pg',
    level: 'C5 – Mengevaluasi Masalah Alih Fungsi Lahan Agraris',
    pertanyaan: 'Kabupaten Sukamaju terletak di dataran rendah yang sangat subur dan menjadi lumbung padi utama. Namun, dalam lima tahun terakhir, banyak lahan sawah diubah menjadi kawasan pabrik dan perumahan padat penduduk. Kebijakan paling bijak yang harus diambil pemerintah daerah agar pembangunan tetap berjalan tanpa menghilangkan identitas agrarisnya adalah ....',
    pilihan: [
      'A. melarang seluruh pembangunan gedung dan pabrik di seluruh wilayah kabupaten selamanya',
      'B. mengubah seluruh sisa sawah menjadi pusat perbelanjaan agar pendapatan daerah meningkat cepat',
      'C. menetapkan kawasan lahan pertanian berkelanjutan yang dilindungi dan mengarahkan pabrik ke tanah yang kurang subur',
      'D. meminta petani beralih profesi menjadi nelayan meskipun wilayahnya jauh dari pantai'
    ],
    jawaban: 2,
    pembahasan: 'Penetapan lahan pertanian berkelanjutan melindungi area subur sebagai lumbung pangan sekaligus tetap memberi ruang pembangunan industri di area yang kurang subur.'
  },

  // ── Bagian II: Pilihan Ganda Kompleks – Kotak Centang (Nomor 9–12) ──
  {
    id: 9, tipe: 'pgk_centang',
    level: 'C4 – Menganalisis Syarat Negara Maritim',
    pertanyaan: 'Negara A memiliki garis pantai yang panjang dan wilayah perairan yang sangat luas. Namun, sebagian besar penduduknya hanya bekerja sebagai petani di pedalaman, pelabuhan dagangnya terbengkalai, dan negara tersebut tidak memiliki kapal patroli untuk menjaga wilayah lautnya dari pencurian ikan. Berdasarkan ciri-ciri negara maritim, manakah pernyataan yang tepat untuk mengevaluasi kondisi Negara A? (Pilih lebih dari satu jawaban yang benar)',
    pilihan: [
      'Negara A sudah sepenuhnya menjadi negara maritim yang maju karena wilayah lautnya luas',
      'Negara A belum memenuhi ciri negara maritim dalam hal pemanfaatan laut untuk kesejahteraan rakyat',
      'Kedaulatan wilayah perairan Negara A terancam karena tidak memiliki armada militer laut',
      'Negara A perlu mengembangkan transportasi dan perdagangan laut agar potensi maritimnya optimal'
    ],
    jawaban: [1, 2, 3],
    pembahasan: 'Jawaban yang benar adalah kotak ke-2, ke-3, dan ke-4: (1) Negara A belum memenuhi ciri negara maritim dalam hal pemanfaatan laut untuk kesejahteraan rakyat; (2) Kedaulatan wilayah perairan Negara A terancam karena tidak memiliki armada militer laut; (3) Negara A perlu mengembangkan transportasi dan perdagangan laut agar potensi maritimnya optimal.'
  },
  {
    id: 10, tipe: 'pgk_centang',
    level: 'C4 – Menganalisis Informasi Peta NTB',
    gambar: 'assets/soal/soal10.jpg',
    pertanyaan: 'Berdasarkan pengamatan pada peta Provinsi Nusa Tenggara Barat (NTB), informasi geografis manakah yang dapat dibuktikan kebenarannya? (Pilih lebih dari satu jawaban yang benar)',
    pilihan: [
      'Wilayah Provinsi NTB berbentuk daratan tunggal yang menyatu tanpa dipisahkan oleh perairan',
      'Jika berlayar ke arah utara dari Pulau Sumbawa, kapal akan memasuki wilayah Laut Flores',
      'Di Provinsi NTB terdapat kenampakan alam berupa dataran tinggi dan gunung berapi seperti Gunung Rinjani',
      'Peta Kota Mataram ditampilkan dalam ukuran lebih besar di bagian bawah melalui fitur peta sisipan'
    ],
    jawaban: [1, 2, 3],
    pembahasan: 'Jawaban yang benar adalah kotak ke-2, ke-3, dan ke-4: (1) Jika berlayar ke arah utara dari Pulau Sumbawa, kapal akan memasuki wilayah Laut Flores; (2) Di Provinsi NTB terdapat kenampakan alam berupa dataran tinggi dan gunung berapi seperti Gunung Rinjani; (3) Peta Kota Mataram ditampilkan dalam ukuran lebih besar di bagian bawah melalui fitur peta sisipan.'
  },
  {
    id: 11, tipe: 'pgk_centang',
    level: 'C4 – Mengaitkan Sektor Agraris dan Peternakan',
    pertanyaan: 'Dalam kegiatan ekonomi negara agraris, sektor pertanian sering kali berkaitan erat dengan sektor peternakan. Manakah pernyataan berikut yang menjelaskan hubungan saling menguntungkan antara kedua sektor tersebut? (Pilih lebih dari satu jawaban yang benar)',
    pilihan: [
      'Limbah hasil pertanian seperti jerami padi dan dedak jagung dapat diolah menjadi pakan ternak yang bergizi',
      'Kotoran hewan ternak dapat dimanfaatkan petani sebagai pupuk organik untuk menyuburkan lahan kebun',
      'Hewan ternak seperti kerbau dan sapi dapat membantu petani membajak sawah',
      'Hasil peternakan menggantikan seluruh kebutuhan lahan pertanian di suatu negara'
    ],
    jawaban: [0, 1, 2],
    pembahasan: 'Jawaban yang benar adalah kotak ke-1, ke-2, dan ke-3: (1) Limbah hasil pertanian seperti jerami padi dan dedak jagung dapat diolah menjadi pakan ternak yang bergizi; (2) Kotoran hewan ternak dapat dimanfaatkan petani sebagai pupuk organik untuk menyuburkan lahan kebun; (3) Hewan ternak seperti kerbau dan sapi dapat membantu petani membajak sawah.'
  },
  {
    id: 12, tipe: 'pgk_centang',
    level: 'C4 – Menganalisis Budaya Maritim dan Agraris',
    pertanyaan: 'Masyarakat Indonesia memiliki beragam tradisi budaya yang lahir dari rasa syukur atas kondisi alam tempat tinggalnya. Manakah pasangan antara tradisi budaya dan latar belakang geografis masyarakatnya yang tepat? (Pilih lebih dari satu jawaban yang benar)',
    pilihan: [
      'Pesta Hajat Laut di Pantai Pangandaran → Budaya masyarakat maritim sebagai ungkapan syukur atas tangkapan ikan',
      "Tradisi <i>Lep'mali Auh Kabang</i> di Kalimantan Utara → Budaya masyarakat agraris sebagai ungkapan syukur atas panen padi",
      'Keberadaan pasar ikan di pesisir pantai → Terbentuk karena kebutuhan distribusi hasil tangkapan nelayan',
      'Pembuatan perahu layar tradisional → Budaya masyarakat dataran tinggi untuk mengangkut hasil sayuran'
    ],
    jawaban: [0, 1, 2],
    pembahasan: "Jawaban yang benar adalah kotak ke-1, ke-2, dan ke-3: (1) Pesta Hajat Laut di Pantai Pangandaran → Budaya masyarakat maritim sebagai ungkapan syukur atas tangkapan ikan; (2) Tradisi <i>Lep'mali Auh Kabang</i> di Kalimantan Utara → Budaya masyarakat agraris sebagai ungkapan syukur atas panen padi; (3) Keberadaan pasar ikan di pesisir pantai → Terbentuk karena kebutuhan distribusi hasil tangkapan nelayan."
  },

  // ── Bagian III: Pilihan Ganda Kompleks – Kategori (Nomor 13–15) ──
  {
    id: 13, tipe: 'pgk_kategori',
    level: 'C4 – Menganalisis Keterkaitan Komponen Peta',
    pertanyaan: 'Perhatikan tabel pernyataan mengenai fungsi komponen peta berikut.\nApakah pernyataan tersebut Benar atau Salah berdasarkan kaidah pembacaan peta?',
    kolom: ['Benar', 'Salah'],
    pernyataan: [
      '1. Jika ingin membuat peta tematik persebaran gunung berapi, kita wajib mencantumkan seluruh simbol jalan raya dan rel kereta api agar peta terlihat ramai.',
      '2. Tanpa adanya arah mata angin (orientasi), pembaca peta akan kesulitan menentukan batas utara, selatan, timur, dan barat suatu pulau.',
      '3. Peta sisipan digunakan untuk memperjelas wilayah tertentu yang terlalu kecil jika digambar pada skala peta utama.'
    ],
    jawaban: [1, 0, 0],
    pembahasan: 'Pernyataan 1: Salah (Peta tematik hanya mencantumkan simbol sesuai tema khusus yang dipilih). Pernyataan 2: Benar. Pernyataan 3: Benar.'
  },
  {
    id: 14, tipe: 'pgk_kategori',
    level: 'C5 – Mengevaluasi Ancaman dan Pelestarian Wilayah Maritim',
    konteks: 'Di Desa Pesisir Indah, sebagian nelayan mulai menggunakan pukat harimau dan bom ikan agar mendapatkan tangkapan dalam jumlah besar dalam waktu singkat. Akibatnya, terumbu karang di sekitar pantai rusak parah dan jumlah ikan kecil menurun drastis.',
    pertanyaan: 'Apakah pernyataan evaluasi berikut Sesuai atau Tidak Sesuai dengan upaya menjaga kelestarian wilayah maritim?',
    kolom: ['Sesuai', 'Tidak Sesuai'],
    pernyataan: [
      '1. Penggunaan bom ikan diperbolehkan selama hasil tangkapan dijual di pasar ikan lokal untuk memenuhi kebutuhan warga.',
      '2. Kerusakan terumbu karang akan mengancam keberlanjutan mata pencaharian nelayan itu sendiri di masa depan.',
      '3. Pelestarian wilayah maritim dapat dilakukan dengan menanam kembali hutan bakau (<i>mangrove</i>) dan menggunakan jaring ramah lingkungan.'
    ],
    jawaban: [1, 0, 0],
    pembahasan: 'Pernyataan 1: Tidak Sesuai. Pernyataan 2: Sesuai. Pernyataan 3: Sesuai.'
  },
  {
    id: 15, tipe: 'pgk_kategori',
    level: 'C4 – Menganalisis Identitas Ganda Indonesia',
    pertanyaan: 'Indonesia dikenal sebagai negara kepulauan yang memiliki dua julukan sekaligus, yaitu negara maritim dan negara agraris.\nApakah alasan di balik julukan tersebut Tepat atau Tidak Tepat?',
    kolom: ['Tepat', 'Tidak Tepat'],
    pernyataan: [
      '1. Indonesia disebut negara kepulauan karena memiliki 17.380 pulau yang tersebar dari Sabang sampai Merauke.',
      '2. Julukan negara maritim diberikan karena luas wilayah daratan Indonesia lebih besar daripada luas wilayah lautannya.',
      '3. Julukan negara agraris muncul karena Indonesia memiliki daratan luas dengan tanah subur yang dimanfaatkan sebagian besar penduduk untuk bercocok tanam.'
    ],
    jawaban: [0, 1, 0],
    pembahasan: 'Pernyataan 1: Tepat. Pernyataan 2: Tidak Tepat (Wilayah lautan Indonesia jauh lebih luas daripada daratannya). Pernyataan 3: Tepat.'
  },

  // ── Bagian IV: Pilihan Ganda Asosiasi & Sebab-Akibat (Nomor 16–20) ──
  {
    id: 16, tipe: 'pg',
    level: 'C4 – Mengelompokkan Manfaat Laut Indonesia',
    konteks: 'Perhatikan beberapa aktivitas ekonomi berikut.\n1) Pengeboran minyak bumi dan gas alam di lepas pantai Laut Jawa\n2) Budi daya tanaman teh dan kopi di lereng pegunungan\n3) Penguapan air laut di tambak pesisir Madura untuk menghasilkan garam\n4) Wisata menyelam (<i>snorkeling</i>) untuk melihat keindahan taman laut di Raja Ampat\n5) Pengolahan jerami padi menjadi pakan ternak sapi',
    pertanyaan: 'Aktivitas yang menunjukkan pemanfaatan potensi wilayah maritim Indonesia ditunjukkan oleh nomor ....',
    pilihan: [
      'A. 1, 2, dan 3',
      'B. 1, 3, dan 4',
      'C. 2, 3, dan 5',
      'D. 3, 4, dan 5'
    ],
    jawaban: 1,
    pembahasan: 'Nomor 1, 3, dan 4 merupakan contoh pemanfaatan sumber daya laut/maritim.'
  },
  {
    id: 17, tipe: 'pg',
    level: 'C4 – Menganalisis Persiapan Pembuatan Peta Tematik',
    gambar: 'assets/soal/soal17.jpg',
    konteks: 'Siti mendapat tugas membuat peta tematik persebaran sungai di provinsinya. Agar peta yang dibuat Siti informatif dan mudah dibaca oleh teman-temannya, langkah-langkah yang paling tepat ia lakukan adalah ....\n1) Memberi judul "Peta Persebaran Sungai Provinsi Jawa Tengah" di bagian atas\n2) Mewarnai seluruh aliran sungai dengan warna cokelat tua agar terlihat jelas\n3) Membuat legenda yang menjelaskan simbol garis biru berkelok sebagai sungai\n4) Menggambar tanda panah huruf "U" di pojok peta sebagai penunjuk arah utara',
    pertanyaan: 'Kombinasi langkah yang benar adalah ....',
    pilihan: [
      'A. 1, 2, dan 3',
      'B. 1, 2, dan 4',
      'C. 1, 3, dan 4',
      'D. 2, 3, dan 4'
    ],
    jawaban: 2,
    pembahasan: 'Nomor 2 salah karena kenampakan sungai/perairan pada peta digambarkan dengan warna biru, bukan cokelat. Maka kombinasi langkah yang benar adalah 1, 3, dan 4.'
  },
  {
    id: 18, tipe: 'pg',
    level: 'C4 – Menganalisis Faktor Pengaruh Budaya Masyarakat',
    konteks: 'Perhatikan pernyataan-pernyataan berikut:\n1) Kondisi alam dan letak geografis tempat tinggal masyarakat\n2) Kebiasaan mata pencaharian sehari-hari penduduk setempat\n3) Warna tinta yang digunakan untuk mencetak peta wilayah tersebut\n4) Kebutuhan masyarakat untuk berinteraksi dan memenuhi kebutuhan hidup',
    pertanyaan: 'Faktor utama yang membentuk lahirnya budaya maritim maupun budaya agraris pada suatu daerah ditunjukkan oleh nomor ....',
    pilihan: [
      'A. 1, 2, dan 3',
      'B. 1, 2, dan 4',
      'C. 1, 3, dan 4',
      'D. 2, 3, dan 4'
    ],
    jawaban: 1,
    pembahasan: 'Nomor 1, 2, dan 4 adalah faktor utama yang membentuk budaya masyarakat maritim dan agraris.'
  },
  {
    id: 19, tipe: 'pg',
    level: 'C4 – Menganalisis Perbandingan Skala Peta',
    gambar: 'assets/soal/soal19.jpg',
    konteks: 'Perhatikan pernyataan sebab-akibat berikut.\nPernyataan: Untuk mengamati jalur sungai dan jalan antardesa secara lebih jelas dan rinci, Dara sebaiknya memilih Peta A (1:100.000) dibandingkan Peta B (1:1.000.000).\nSEBAB\nAlasan: Semakin kecil angka penyebut pada skala peta, semakin besar dan detail kenampakan wilayah yang digambarkan pada bidang peta.',
    pertanyaan: 'Hubungan yang tepat antara pernyataan dan alasan tersebut adalah ....',
    pilihan: [
      'A. pernyataan benar, alasan benar, dan keduanya menunjukkan hubungan sebab-akibat',
      'B. pernyataan benar, alasan benar, tetapi keduanya tidak menunjukkan hubungan sebab-akibat',
      'C. pernyataan benar, tetapi alasan salah',
      'D. pernyataan salah, tetapi alasan benar'
    ],
    jawaban: 0,
    pembahasan: 'Pernyataan benar dan alasan benar serta saling berhubungan (skala 1:100.000 lebih besar daripada 1:1.000.000 sehingga objek peta tampak lebih detail).'
  },
  {
    id: 20, tipe: 'pg',
    level: 'C4 – Menganalisis Peran Laut pada Negara Kepulauan',
    konteks: 'Perhatikan pernyataan sebab-akibat berikut.\nPernyataan: Sebagai negara kepulauan dengan 17.380 pulau, keberadaan sarana transportasi laut dan pelabuhan sangat vital bagi perekonomian Indonesia.\nSEBAB\nAlasan: Wilayah perairan laut di Indonesia berfungsi sebagai penghubung distribusi barang dan mobilitas penduduk antarpulau yang terpisah oleh lautan.',
    pertanyaan: 'Hubungan yang tepat antara pernyataan dan alasan tersebut adalah ....',
    pilihan: [
      'A. pernyataan benar, alasan benar, dan keduanya menunjukkan hubungan sebab-akibat',
      'B. pernyataan benar, alasan benar, tetapi keduanya tidak menunjukkan hubungan sebab-akibat',
      'C. pernyataan benar, tetapi alasan salah',
      'D. pernyataan salah, tetapi alasan benar'
    ],
    jawaban: 0,
    pembahasan: 'Pernyataan benar dan alasan benar serta saling berhubungan (laut di negara kepulauan berperan sebagai penghubung antarpulau).'
  }
];

// State evaluasi
let evState = {
  aktif: false,
  soalIdx: 0,
  jawaban: new Array(soalEvaluasi.length).fill(null),
  sisa: EVAL_DURASI,
  interval: null,
  mulaiAt: null,
  jodohPilihan: { kiri: null, kanan: null, matched: [] }
};

function _saveEvalSession() {
  if (!evState.aktif) return;
  try {
    lsSet(SK.EVAL_SESSION, JSON.stringify({
      soalIdx: evState.soalIdx,
      jawaban: evState.jawaban,
      sisa: evState.sisa,
      mulaiAt: evState.mulaiAt,
      jodohMatched: evState.jodohPilihan ? evState.jodohPilihan.matched : []
    }));
  } catch { }
}

function _clearEvalSession() {
  lsDel(SK.EVAL_SESSION);
}

function _saveEvalResult(data) {
  try {
    lsSet(SK.EVAL_RESULT, JSON.stringify(data));
  } catch { }
}

function _clearEvalResult() {
  lsDel(SK.EVAL_RESULT);
}

function _restoreEvalResult() {
  try {
    const raw = lsGet(SK.EVAL_RESULT);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.jawaban) || saved.jawaban.length !== soalEvaluasi.length) {
      _clearEvalResult();
      return false;
    }
    _renderEvalResult(saved);
    return true;
  } catch {
    _clearEvalResult();
    return false;
  }
}

function _setEvalFocusMode(active) {
  document.body.classList.toggle('eval-cbt-active', !!active);
  if (typeof setExamFocusGuard === 'function') setExamFocusGuard(!!active);
  if (active) {
    pauseBgMusicForGame();
  } else {
    resumeBgMusicAfterGame();
  }
}

function _restoreEvalSession() {
  if (evState.aktif) return false;
  try {
    const raw = lsGet(SK.EVAL_SESSION);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.jawaban) || saved.jawaban.length !== soalEvaluasi.length || !(saved.sisa > 0)) {
      _clearEvalSession();
      return false;
    }
    evState = {
      aktif: true,
      soalIdx: Math.max(0, Math.min(saved.soalIdx || 0, soalEvaluasi.length - 1)),
      jawaban: saved.jawaban,
      sisa: saved.sisa,
      interval: null,
      mulaiAt: saved.mulaiAt || Date.now(),
      jodohPilihan: { kiri: null, kanan: null, matched: Array.isArray(saved.jodohMatched) ? saved.jodohMatched : [] }
    };
    document.getElementById('ev-landing').style.display = 'none';
    document.getElementById('ev-hasil').style.display = 'none';
    document.getElementById('ev-cbt').style.display = 'flex';
    _setEvalFocusMode(true);
    buatNavGrid();
    tampilSoal(evState.soalIdx);
    updateTimerUI();
    mulaiTimer();
    return true;
  } catch {
    _clearEvalSession();
    return false;
  }
}

window.addEventListener('beforeunload', () => {
  if (evState.aktif) _saveEvalSession();
});

function mulaiEvaluasi() {
  playClick();
  _clearEvalResult();
  evState = {
    aktif: true,
    soalIdx: 0,
    jawaban: new Array(soalEvaluasi.length).fill(null),
    sisa: EVAL_DURASI,
    interval: null,
    mulaiAt: Date.now(),
    jodohPilihan: { kiri: null, kanan: null, matched: [] }
  };
  document.getElementById('ev-landing').style.display = 'none';
  document.getElementById('ev-hasil').style.display = 'none';
  document.getElementById('ev-cbt').style.display = 'flex';
  _setEvalFocusMode(true);

  buatNavGrid();
  tampilSoal(0);
  mulaiTimer();
  _saveEvalSession();
}

function mulaiTimer() {
  clearInterval(evState.interval);
  evState.interval = setInterval(() => {
    evState.sisa--;
    updateTimerUI();
    if (evState.sisa > 0 && evState.sisa % 5 === 0) _saveEvalSession();
    if (evState.sisa <= 0) {
      clearInterval(evState.interval);
      submitEvaluasi(true);
    }
  }, 1000);
}

function updateTimerUI() {
  const m = Math.floor(evState.sisa / 60);
  const s = evState.sisa % 60;
  document.getElementById('ev-timer').textContent =
    String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  const wrap = document.getElementById('ev-timer-wrap');
  if (evState.sisa <= 300) wrap.classList.add('danger');
  else wrap.classList.remove('danger');
}

function buatNavGrid() {
  const grid = document.getElementById('ev-nav-grid');
  grid.innerHTML = '';
  soalEvaluasi.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'ev-nav-btn leg-unanswered';
    btn.id = 'ev-nav-' + i;
    btn.textContent = i + 1;
    btn.onclick = () => { playClick(); tampilSoal(i); };
    grid.appendChild(btn);
  });
  updateNavGrid();
  _saveEvalSession();
}

function isSoalDijawab(soal, jaw) {
  if (jaw === null || jaw === undefined) return false;
  if (soal.tipe === 'pgk_centang') return Array.isArray(jaw) && jaw.length > 0;
  if (soal.tipe === 'pgk_kategori') return Array.isArray(jaw) && jaw.length === soal.pernyataan.length && jaw.every(v => v !== null && v !== undefined);
  return true;
}

function updateNavGrid() {
  soalEvaluasi.forEach((s, i) => {
    const btn = document.getElementById('ev-nav-' + i);
    if (!btn) return;
    btn.className = 'ev-nav-btn ' + (
      i === evState.soalIdx ? 'leg-current' :
        isSoalDijawab(s, evState.jawaban[i]) ? 'leg-answered' : 'leg-unanswered'
    );
  });
  const dijawab = soalEvaluasi.filter((s, i) => isSoalDijawab(s, evState.jawaban[i])).length;
  document.getElementById('ev-stat-jawab').textContent = dijawab;
}

let _lastEvSlideIdx = -1;

function tampilSoal(idx) {
  const isNewQuestion = _lastEvSlideIdx !== idx;
  _lastEvSlideIdx = idx;
  evState.soalIdx = idx;
  const soal = soalEvaluasi[idx];
  const total = soalEvaluasi.length;

  // Header
  document.getElementById('ev-soal-num-badge').textContent = 'Soal ' + (idx + 1);
  const tipeLbl = {
    pg: 'Pilihan Ganda',
    pgk_centang: 'Pilihan Ganda Kompleks (Kotak Centang)',
    pgk_kategori: 'Pilihan Ganda Kompleks (Kategori)',
    tf: 'Benar/Salah',
    jodoh: 'Menjodohkan'
  };
  const labelTipe = tipeLbl[soal.tipe] || soal.tipe;
  document.getElementById('ev-soal-type-badge').textContent = soal.level ? `${labelTipe} • ${soal.level}` : labelTipe;

  // Progress
  document.getElementById('ev-soal-fill').style.width = ((idx + 1) / total * 100) + '%';

  // Navigasi tombol
  document.getElementById('ev-btn-prev').style.visibility = idx === 0 ? 'hidden' : 'visible';
  const isLast = idx === total - 1;
  document.getElementById('ev-btn-next').textContent = isLast ? 'Selesai ✓' : 'Selanjutnya →';
  document.getElementById('ev-btn-next').onclick = isLast ? konfirmasiSelesai : () => navSoal(1);
  document.querySelector('.ev-nav-skip').style.visibility = isLast ? 'hidden' : 'visible';

  // Render soal
  const box = document.getElementById('ev-soal-box');
  box.innerHTML = renderSoal(soal, idx);
  if (isNewQuestion) {
    box.classList.remove('soal-slide-in');
    void box.offsetWidth;
    box.classList.add('soal-slide-in');
  }
  updateNavGrid();
  _saveEvalSession();
}

function renderSoal(soal, idx) {
  let html = '';

  // Konteks
  if (soal.konteks) {
    html += `<div class="ev-konteks">
      <div class="ev-konteks-label"><img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-inline"> Baca konteks berikut</div>
      ${soal.konteks.replace(/\n/g, '<br>')}
    </div>`;
  }

  // Gambar
  if (soal.gambar) {
    html += `<img class="ev-soal-img" src="${soal.gambar}" alt="Gambar Soal"
      onerror="this.style.display='none'"/>`;
  }

  // Pertanyaan
  html += `<div class="ev-pertanyaan">${soal.pertanyaan.replace(/\n/g, '<br>')}</div>`;

  // Tipe soal
  if (soal.tipe === 'pg') {
    html += '<div class="ev-options">';
    soal.pilihan.forEach((p, pi) => {
      const sel = evState.jawaban[idx] === pi ? ' selected' : '';
      html += `<button class="ev-option${sel}" onclick="pilihPG(${idx},${pi})">
        <div class="ev-option-key">${String.fromCharCode(65 + pi)}</div>
        <span>${p.replace(/^[A-D]\.\s*/, '')}</span>
      </button>`;
    });
    html += '</div>';

  } else if (soal.tipe === 'pgk_centang') {
    const dipilih = Array.isArray(evState.jawaban[idx]) ? evState.jawaban[idx] : [];
    html += '<div class="ev-options">';
    soal.pilihan.forEach((p, pi) => {
      const isChecked = dipilih.includes(pi);
      const sel = isChecked ? ' selected' : '';
      html += `<button class="ev-option${sel}" onclick="togglePGKCentang(${idx},${pi})">
        <div class="ev-option-key" style="border-radius:6px;">${isChecked ? '✓' : '☐'}</div>
        <span>${p}</span>
      </button>`;
    });
    html += '</div>';

  } else if (soal.tipe === 'pgk_kategori') {
    const jawArr = Array.isArray(evState.jawaban[idx])
      ? evState.jawaban[idx]
      : new Array(soal.pernyataan.length).fill(null);
    html += `<div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:13px;font-weight:700;color:#263238;background:#FAFCFF;border:2px solid #E1EDFA;border-radius:14px;overflow:hidden;">
        <thead>
          <tr style="background:#E3F2FD;color:#1565C0;text-align:left;">
            <th style="padding:12px 14px;border-bottom:2px solid #BBDEFB;">Pernyataan</th>
            ${soal.kolom.map(k => `<th style="padding:12px 14px;border-bottom:2px solid #BBDEFB;text-align:center;width:120px;">${k}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${soal.pernyataan.map((perny, ri) => `
            <tr style="border-bottom:1px solid #E1EDFA;background:${ri % 2 === 0 ? '#FFFFFF' : '#F8FBFF'};">
              <td style="padding:12px 14px;line-height:1.55;">${perny}</td>
              ${soal.kolom.map((k, ki) => {
      const active = jawArr[ri] === ki;
      return `<td style="padding:10px;text-align:center;">
                  <button type="button" onclick="pilihPGKKategori(${idx},${ri},${ki})"
                    style="padding:7px 14px;border-radius:10px;cursor:pointer;font-family:'Mulish',sans-serif;font-weight:800;font-size:12px;transition:all .18s;border:2px solid ${active ? '#FF9100' : '#CFD8DC'};background:${active ? '#FFF8E1' : '#FFFFFF'};color:${active ? '#E65100' : '#546E7A'};">
                    ${active ? '✓ ' + k : k}
                  </button>
                </td>`;
    }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;

  } else if (soal.tipe === 'tf') {
    const jawaban = evState.jawaban[idx];
    const selT = jawaban === true ? ' selected-true' : '';
    const selF = jawaban === false ? ' selected-false' : '';
    html += `<div class="ev-tf-wrap">
      <button class="ev-tf-btn${selT}" onclick="pilihTF(${idx},true)">
         <span>BENAR</span>
      </button>
      <button class="ev-tf-btn${selF}" onclick="pilihTF(${idx},false)">
         <span>SALAH</span>
      </button>
    </div>`;

  } else if (soal.tipe === 'jodoh') {
    html += renderJodoh(soal, idx);
  }

  return html;
}

function pilihPG(soalIdx, pilihanIdx) {
  playBenar();
  evState.jawaban[soalIdx] = pilihanIdx;
  tampilSoal(soalIdx);
}
function togglePGKCentang(soalIdx, pilihanIdx) {
  playClick();
  let cur = Array.isArray(evState.jawaban[soalIdx]) ? [...evState.jawaban[soalIdx]] : [];
  if (cur.includes(pilihanIdx)) {
    cur = cur.filter(x => x !== pilihanIdx);
  } else {
    cur.push(pilihanIdx);
    cur.sort((a, b) => a - b);
  }
  evState.jawaban[soalIdx] = cur.length > 0 ? cur : null;
  tampilSoal(soalIdx);
}
function pilihPGKKategori(soalIdx, barisIdx, kolomIdx) {
  playClick();
  const soal = soalEvaluasi[soalIdx];
  let cur = Array.isArray(evState.jawaban[soalIdx])
    ? [...evState.jawaban[soalIdx]]
    : new Array(soal.pernyataan.length).fill(null);
  cur[barisIdx] = kolomIdx;
  evState.jawaban[soalIdx] = cur;
  tampilSoal(soalIdx);
}
function pilihTF(soalIdx, nilai) {
  playBenar();
  evState.jawaban[soalIdx] = nilai;
  tampilSoal(soalIdx);
}

// ── JODOH ──
let jodohState = {}; // per soal

function renderJodoh(soal, idx) {
  if (!jodohState[idx]) {
    jodohState[idx] = { kiri: null, kanan: null, matched: [] };
  }
  const js = jodohState[idx];
  const n = soal.pasangan.length;

  let kiriHtml = '', kananHtml = '';
  for (let i = 0; i < n; i++) {
    const isMatchedKiri = js.matched.some(m => m.kiri === i);
    const isMatchedKanan = js.matched.some(m => m.kanan === i);
    const selKiri = js.kiri === i && !isMatchedKiri ? ' selected' : '';
    const selKanan = js.kanan === i && !isMatchedKanan ? ' selected' : '';
    const mkKiri = isMatchedKiri ? ' matched' : '';
    const mkKanan = isMatchedKanan ? ' matched' : '';
    kiriHtml += `<div class="ev-match-item${selKiri}${mkKiri}"  onclick="pilihJodoh(${idx},'kiri',${i})">${soal.pasangan[i].kiri}</div>`;
    kananHtml += `<div class="ev-match-item${selKanan}${mkKanan}" onclick="pilihJodoh(${idx},'kanan',${i})">${soal.pasangan[i].kanan}</div>`;
  }

  // Hitung progress jodoh
  const prog = js.matched.length + '/' + n + ' pasangan cocok';
  if (js.matched.length === n) {
    evState.jawaban[idx] = js.matched;
  }

  return `<div class="ev-match-wrap">
    <div class="ev-match-col">
      <div class="ev-match-col-title">Kolom A</div>
      ${kiriHtml}
    </div>
    <div class="ev-match-col">
      <div class="ev-match-col-title">Kolom B</div>
      ${kananHtml}
    </div>
  </div>
  <div style="margin-top:10px;font-size:12px;font-weight:800;color:var(--primary);">${prog}</div>`;
}

function pilihJodoh(soalIdx, sisi, i) {
  playClick();
  const js = jodohState[soalIdx];
  if (!js) return;
  // Jangan pilih yang sudah matched
  const alreadyMatched = js.matched.some(m => m[sisi] === i);
  if (alreadyMatched) return;

  js[sisi] = i;

  // Jika dua sisi sudah dipilih
  if (js.kiri !== null && js.kanan !== null) {
    const soal = soalEvaluasi[soalIdx];
    // Cek apakah pasangan (kiri, kanan) sama index (berarti cocok)
    if (js.kiri === js.kanan) {
      js.matched.push({ kiri: js.kiri, kanan: js.kanan });
      playBenar();
    } else {
      playSalah();
    }
    js.kiri = null;
    js.kanan = null;
    // Update jawaban jika semua cocok
    if (js.matched.length === soal.pasangan.length) {
      evState.jawaban[soalIdx] = js.matched;
    }
  }
  tampilSoal(soalIdx);
}

function navSoal(arah) {
  playClick();
  const next = evState.soalIdx + arah;
  if (next >= 0 && next < soalEvaluasi.length) {
    tampilSoal(next);
  }
}

function konfirmasiSelesai() {
  playClick();
  const dijawab = soalEvaluasi.filter((s, i) => isSoalDijawab(s, evState.jawaban[i])).length;
  const belum = soalEvaluasi.length - dijawab;
  let msg = `Kamu telah menjawab <b>${dijawab} dari ${soalEvaluasi.length} soal</b>.`;
  if (belum >0) msg +=`<br><span style="color:#C62828">${belum} soal belum dijawab.</span>`;
  msg += '<br>Yakin ingin menyelesaikan evaluasi sekarang?';
  document.getElementById('ev-konfirm-msg').innerHTML = msg;
  document.getElementById('ev-modal-konfirmasi').style.display = 'flex';
}

function isJawabanBenar(soal, jaw) {
  if (!isSoalDijawab(soal, jaw)) return false;
  if (soal.tipe === 'pg') return jaw === soal.jawaban;
  if (soal.tipe === 'tf') return jaw === soal.jawaban;
  if (soal.tipe === 'jodoh') return Array.isArray(jaw) && jaw.length === soal.pasangan.length;
  if (soal.tipe === 'pgk_centang') {
    if (!Array.isArray(jaw) || jaw.length !== soal.jawaban.length) return false;
    const s1 = [...jaw].sort((a, b) => a - b);
    const s2 = [...soal.jawaban].sort((a, b) => a - b);
    return s1.every((v, idx) => v === s2[idx]);
  }
  if (soal.tipe === 'pgk_kategori') {
    if (!Array.isArray(jaw) || jaw.length !== soal.jawaban.length) return false;
    return jaw.every((v, idx) => v === soal.jawaban[idx]);
  }
  return false;
}

function _renderEvalResult(resultData) {
  const jawabanList = Array.isArray(resultData && resultData.jawaban)
    ? resultData.jawaban
    : new Array(soalEvaluasi.length).fill(null);
  const waktuDipakai = Math.max(0, parseInt(resultData && resultData.waktuDipakai, 10) || 0);
  const habisWaktu = !!(resultData && resultData.habisWaktu);

  document.getElementById('ev-modal-konfirmasi').style.display = 'none';
  document.getElementById('ev-landing').style.display = 'none';
  document.getElementById('ev-cbt').style.display = 'none';

  // Hitung skor
  let benar = 0, salah = 0, skip = 0;
  soalEvaluasi.forEach((soal, i) => {
    const jaw = jawabanList[i];
    if (!isSoalDijawab(soal, jaw)) { skip++; return; }
    const correct = isJawabanBenar(soal, jaw);
    if (correct) benar++; else salah++;
  });

  const nilai = Math.round(benar / soalEvaluasi.length * 100);
  const wm = Math.floor(waktuDipakai / 60), ws = waktuDipakai % 60;
  const waktuStr = `${wm}:${String(ws).padStart(2, '0')}`;

  // Tampilkan hasil
  document.getElementById('ev-hasil').style.display = 'flex';

  // Emoji & pesan
  let emoji, judul, sub;
  if (nilai >= 90) { emoji = '<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-hero">'; judul = 'Luar Biasa!'; sub = 'Kamu memahami materi dengan sangat baik!'; }
  else if (nilai >= 75) { emoji = '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-piala-hero">'; judul ='Bagus Sekali!'; sub ='Tetap semangat belajar!'; }
  else if (nilai >= 60) { emoji = '<img src="iconapp/iconlampu.png" alt="Semangat" class="icon-piala-hero">'; judul ='Cukup Baik!'; sub ='Pelajari kembali materi yang belum dikuasai.'; }
  else { emoji = '<img src="iconapp/iconbukutiga.png" alt="Belajar" class="icon-piala-hero">'; judul ='Terus Belajar!'; sub ='Jangan menyerah, ulangi materinya, ya!'; }

  if (habisWaktu) sub = '<img src="iconapp/iconjam.png" alt="Jam" class="icon-jam-inline"> Waktu habis! ' + sub;

  document.getElementById('ev-hasil-emoji').innerHTML = emoji;
  document.getElementById('ev-hasil-judul').textContent = judul;
  document.getElementById('ev-hasil-sub').innerHTML = sub;
  document.getElementById('ev-skor-num').textContent = nilai;
  document.getElementById('ev-stat-benar').textContent = benar;
  document.getElementById('ev-stat-salah').textContent = salah;
  document.getElementById('ev-stat-skip').textContent = skip;
  document.getElementById('ev-stat-waktu').textContent = waktuStr;

  // Warna ring berdasarkan nilai
  const arc = document.getElementById('ev-ring-arc');
  const circumference = 314;
  arc.style.stroke = nilai >= 75 ? '#FFD600' : nilai >= 60 ? '#FF6B35' : '#ef5350';
  arc.style.strokeDashoffset = String(circumference);
  setTimeout(() => {
    arc.style.strokeDashoffset = circumference - (nilai / 100 * circumference);
  }, 200);

  // Header warna
  const headerEl = document.getElementById('ev-hasil-header');
  headerEl.style.marginBottom = '0';

  // Pembahasan
  const pList = document.getElementById('ev-pembahasan-list');
  pList.innerHTML = soalEvaluasi.map((soal, i) => {
    const jaw = jawabanList[i];
    const dijawab = isSoalDijawab(soal, jaw);
    let status = 'skip', correct = false;
    if (dijawab) {
      correct = isJawabanBenar(soal, jaw);
      status = correct ? 'benar' : 'salah';
    }
    let jawabanBenar = '';
    if (soal.tipe === 'pg') jawabanBenar = soal.pilihan[soal.jawaban];
    if (soal.tipe === 'tf') jawabanBenar = soal.jawaban ? 'BENAR' : 'SALAH';
    if (soal.tipe === 'jodoh') jawabanBenar = 'Semua pasangan cocok';
    if (soal.tipe === 'pgk_centang') {
      jawabanBenar = 'Kotak ke-' + soal.jawaban.map(idx => idx + 1).join(', ke-');
    }
    if (soal.tipe === 'pgk_kategori') {
      jawabanBenar = soal.jawaban.map((kIdx, pIdx) => `Pernyataan ${pIdx + 1}: ${soal.kolom[kIdx]}`).join(' | ');
    }

    const canReveal = correct || (typeof isDevModeActive === 'function' && isDevModeActive());
    const refObj = EVAL_MATERI_REF[soal.id] || { sub: 'a', target: 'mt-sec-a-materi1', label: 'materi terkait' };

    return `<div class="ev-bahas-item">
      <div class="ev-bahas-q">Soal ${i + 1}${soal.level ? ` (${soal.level})` : ''}:<br>${soal.pertanyaan.replace(/\n/g, '<br>')}</div>
      <div class="ev-bahas-row">
        <span class="ev-bahas-tag ${status}">${status === 'benar' ? 'Benar' : status === 'salah' ? 'Kurang Tepat' : 'Dilewati'}</span>
        ${(!correct && canReveal) ? `<span class="ev-bahas-tag correct-ans">✓ Kunci: ${jawabanBenar}</span>` : ''}
      </div>
      ${buildFeedbackHtml(status, refObj)}
      <div class="ev-bahas-explain">Pembahasan: ${soal.pembahasan}</div>
    </div>`;
  }).join('');

  return nilai;
}

function submitEvaluasi(habisWaktu = false) {
  clearInterval(evState.interval);
  evState.aktif = false;
  _clearEvalSession();
  _setEvalFocusMode(false);

  const waktuDipakai = Math.max(0, EVAL_DURASI - evState.sisa);
  const resultData = {
    jawaban: Array.isArray(evState.jawaban) ? [...evState.jawaban] : new Array(soalEvaluasi.length).fill(null),
    waktuDipakai,
    habisWaktu: !!habisWaktu,
    finishedAt: Date.now()
  };

  _saveEvalResult(resultData);
  const nilai = _renderEvalResult(resultData);

  // Simpan ke sistem pencapaian (terhubung ke halaman Pencapaian)
  const prevNilai = parseInt(lsGet(SK.KUIS_AKHIR_PCT) || '0');
  if (nilai > prevNilai) markKuisAkhir(nilai);
  else refreshPencapaian();

  playSuccess();
  window.scrollTo(0, 0);
}

function resetEvaluasi() {
  playClick();
  _clearEvalResult();
  clearInterval(evState.interval);
  evState.aktif = false;
  _setEvalFocusMode(false);
  document.getElementById('ev-hasil').style.display = 'none';
  document.getElementById('ev-cbt').style.display = 'none';
  document.getElementById('ev-landing').style.display = 'flex';

  // Reset timer UI
  document.getElementById('ev-timer').textContent = '30:00';
  document.getElementById('ev-timer-wrap').classList.remove('danger');

  // Reset ring
  document.getElementById('ev-ring-arc').style.strokeDashoffset = '314';

  // Reset jodoh state
  jodohState = {};
}

// Override initKuis agar tidak crash kalau dipanggil
function initKuis() {
  // Pulihkan sesi Evaluasi CBT yang belum selesai jika ada di LocalStorage
  if (!_restoreEvalSession() && !evState.aktif) {
    if (!_restoreEvalResult()) {
      const landing = document.getElementById('ev-landing');
      const cbt = document.getElementById('ev-cbt');
      const hasil = document.getElementById('ev-hasil');
      if (landing && cbt && hasil) {
        hasil.style.display = 'none';
        landing.style.display = '';
        cbt.style.display = 'none';
      }
    }
  } else if (evState.aktif) {
    _setEvalFocusMode(true);
  }
}

/* ============================================================
   PENGATURAN — render & logic
============================================================ */
function refreshPengaturan() {
  // Update nama & status kunci sertifikat di profil card
  _syncNamaLockUI();

  // Update status audio SFX
  const statusEl = document.getElementById('cfg-audio-status');
  const soundBtn = document.getElementById('cfg-btn-sound');
  if (statusEl) {
    statusEl.innerHTML = soundOn
      ?'Status: <b>Suara Aktif</b>'
      :'Status: <b>Suara Mati</b>';
  }
  if (soundBtn) {
    soundBtn.textContent = soundOn ?'Matikan Suara':'Aktifkan Suara';
    soundBtn.className = soundOn ? 'cfg-btn primary' : 'cfg-btn secondary';
  }

  // Update status backsound
  _updateBgMusicUI();

  // Update status Mode Developer
  _updateDevModeUI();

  if (typeof initInteractiveCardsReveal === 'function') {
    initInteractiveCardsReveal();
  }
}

/* ============================================================
   MODE DEVELOPER (Khusus Presentasi / Pengujian)
============================================================ */
const DEV_PASSWORD = 'gmt123';
let _devTapCount = 0;
let _devTapTimer = null;
let _devCardRevealed = false;

function handleSecretDevTap() {
  _devTapCount++;
  clearTimeout(_devTapTimer);
  if (_devTapCount >= 3) {
    _devTapCount = 0;
    _devCardRevealed = true;
    _updateDevModeUI();
    playNotif();
    const card = document.getElementById('cfg-dev-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  _devTapTimer = setTimeout(() => { _devTapCount = 0; }, 1500);
}

function isDevModeActive() {
  return lsGet(SK.DEV_MODE) === '1';
}

function _updateDevModeUI() {
  const active = isDevModeActive();
  const card = document.getElementById('cfg-dev-card');
  const badge = document.getElementById('dev-status-badge');
  const lockedRow = document.getElementById('cfg-dev-locked-row');
  const panel = document.getElementById('cfg-dev-panel');
  if (card) card.style.display = (active || _devCardRevealed) ? 'block' : 'none';
  if (badge) {
    badge.textContent = active ? 'Aktif' : 'Nonaktif';
    badge.classList.toggle('active', active);
  }
  if (lockedRow) lockedRow.style.display = active ? 'none' : 'flex';
  if (panel) panel.style.display = active ? 'block' : 'none';
  if (typeof refreshAllPosGateButtons === 'function') refreshAllPosGateButtons();
}

function _showDevFeedback(msg) {
  const el = document.getElementById('cfg-dev-feedback');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
}

function openDevAuthModal() {
  playClick();
  const modal = document.getElementById('modal-dev-auth');
  const inp = document.getElementById('dev-pw-input');
  const err = document.getElementById('dev-pw-error');
  if (inp) inp.value = '';
  if (err) { err.style.display = 'none'; err.textContent = ''; }
  if (modal) modal.style.display = 'flex';
  setTimeout(() => { if (inp) inp.focus(); }, 100);
}

function closeDevAuthModal() {
  playClick();
  const modal = document.getElementById('modal-dev-auth');
  if (modal) modal.style.display = 'none';
}

function checkDevPassword() {
  const inp = document.getElementById('dev-pw-input');
  const err = document.getElementById('dev-pw-error');
  const pw = inp ? inp.value.trim() : '';
  if (pw !== DEV_PASSWORD) {
    playSalah();
    if (err) {
      err.textContent = 'Password salah! Coba lagi.';
      err.style.display = 'block';
    }
    if (inp) { inp.focus(); inp.select(); }
    return;
  }
  lsSet(SK.DEV_MODE, '1');
  const modal = document.getElementById('modal-dev-auth');
  if (modal) modal.style.display = 'none';
  _updateDevModeUI();
  _showDevFeedback('Mode Developer berhasil diaktifkan!');
  playSuccess();
}

function exitDevMode() {
  playClick();
  lsDel(SK.DEV_MODE);
  _devCardRevealed = false;
  const fb = document.getElementById('cfg-dev-feedback');
  if (fb) fb.style.display = 'none';
  _updateDevModeUI();
}

function devUnlockAllLevels() {
  playBenar();
  const p = getLevelProgress();
  ['a', 'b', 'c'].forEach(sub => {
    p[sub].unlocked = 7;
    p[sub].completed = [1, 2, 3, 4, 5, 6, 7];
  });
  saveLevelProgress(p);
  if (typeof completeAllPosGates === 'function') completeAllPosGates();
  if (typeof initLevelSystem === 'function') initLevelSystem();
  if (typeof renderAllKuisLaunchpads === 'function') renderAllKuisLaunchpads();
  if (typeof refreshAllPosGateButtons === 'function') refreshAllPosGateButtons();
  _showDevFeedback('Semua pos materi (Pos 1–7) pada Submateri A, B, dan C sekarang terbuka dan tuntas.');
}

function devCompleteAllStamps() {
  playSuccess();
  PULAU_DATA.forEach(item => markPulauVisited(item.name));
  refreshPencapaian();
  _showDevFeedback('Semua tujuh stempel pulau Nusantara sudah terselesaikan.');
}

function devSolveAllTTS() {
  playSuccess();
  ['a', 'b', 'c'].forEach(sub => {
    const cfg = TTS_CONFIG[sub];
    if (!cfg) return;
    const cells = {};
    cfg.words.forEach(w => {
      for (let i = 0; i < w.ans.length; i++) {
        const rr = w.dir === 'across' ? w.r : w.r + i;
        const cc = w.dir === 'across' ? w.c + i : w.c;
        cells[`${rr}-${cc}`] = w.ans[i];
      }
    });
    try {
      const all = JSON.parse(lsGet(SK.TTS_PROGRESS) || '{}');
      all[sub] = cells;
      lsSet(SK.TTS_PROGRESS, JSON.stringify(all));
    } catch { }
    renderTTS(sub);
  });
  markMgaDone();
  markMgbDone();
  markMgcDone();
  const p = getLevelProgress();
  ['a', 'b', 'c'].forEach(sub => {
    if (!p[sub].completed.includes(6)) p[sub].completed.push(6);
    p[sub].unlocked = 7;
  });
  saveLevelProgress(p);
  if (typeof initLevelSystem === 'function') initLevelSystem();
  _showDevFeedback('Seluruh Teka-Teki Silang (A, B, C) sudah terisi otomatis!');
}

function devCompleteAllMissions() {
  playSuccess();
  devSolveAllTTS();
  const p = getLevelProgress();
  ['a', 'b', 'c'].forEach(sub => {
    p[sub] = { unlocked: 7, completed: [1, 2, 3, 4, 5, 6, 7] };
  });
  saveLevelProgress(p);
  ['a', 'b', 'c'].forEach(sub => {
    saveKuisSubHistory(sub, 100);
    markKuisPanel(sub, 100);
  });
  PULAU_DATA.forEach(item => markPulauVisited(item.name));
  markKuisAkhir(100);
  if (typeof completeAllPosGates === 'function') completeAllPosGates();
  if (typeof initLevelSystem === 'function') initLevelSystem();
  if (typeof renderAllKuisLaunchpads === 'function') renderAllKuisLaunchpads();
  refreshPencapaian();
  _showDevFeedback('Semua misi, tujuh pulau, kuis, dan Sertifikat Emas sudah terbuka.');
}

function devSimulateEvaluasi() {
  playSuccess();
  evState = {
    aktif: true,
    soalIdx: 0,
    jawaban: soalEvaluasi.map(s => {
      if (s.tipe === 'pg' || s.tipe === 'tf') return s.jawaban;
      if (s.tipe === 'pgk_centang' || s.tipe === 'pgk_kategori') return [...s.jawaban];
      if (s.tipe === 'jodoh') return s.pasangan.map((_, idx) => idx);
      return null;
    }),
    sisa: EVAL_DURASI - 120,
    interval: null,
    mulaiAt: Date.now() - 120000,
    jodohPilihan: { kiri: null, kanan: null, matched: [] }
  };
  goTo('kuis');
  submitEvaluasi(false);
}

function devQuickReset() {
  playNotif();
  Object.values(SK).forEach(key => {
    if (key !== SK.NAMA && key !== SK.AUDIO_PREF && key !== SK.DEV_MODE) lsDel(key);
  });
  _visitedUnsurSet.clear();
  document.querySelectorAll('.unsur-btn.visited-unsur').forEach(b => b.classList.remove('visited-unsur'));
  const trackerEl = document.getElementById('komponen-tracker-text');
  if (trackerEl) trackerEl.textContent = '0/7 Komponen Diamati';
  clearInterval(evState.interval);
  evState.aktif = false;
  refreshPencapaian();
  if (typeof initLevelSystem === 'function') initLevelSystem();
  if (typeof initAllTTS === 'function') initAllTTS();
  if (typeof renderAllKuisLaunchpads === 'function') renderAllKuisLaunchpads();
  if (typeof resetPosGateDOM === 'function') resetPosGateDOM();
  _showDevFeedback('Progress belajar berhasil direset ke kondisi awal (Mode Developer tetap aktif).');
}

document.addEventListener('DOMContentLoaded', () => {
  const devInp = document.getElementById('dev-pw-input');
  if (devInp) {
    devInp.addEventListener('keydown', e => {
      if (e.key === 'Enter') checkDevPassword();
    });
  }
  _updateDevModeUI();
});

function toggleSoundFromSettings() {
  toggleSound();
}

function testSoundEffect() {
  if (!soundOn) {
    // Sementara aktifkan 1 kali untuk tes
    const prevState = soundOn;
    soundOn = true;
    playNotif();
    setTimeout(() => { soundOn = prevState; }, 800);
  } else {
    playNotif();
  }
}

/* ============================================================
   MASKOT – Pesan per pulau (Jelajah Peta)
============================================================ */
const PULAU_MASKOT_MSG = {
  'Sumatera': 'Wah, ini Pulau Sumatra! Tahukah kamu, di sini ada Danau Toba, danau vulkanik terbesar di dunia, serta harimau sumatra yang gagah tinggal di hutan-hutannya.',
  'Jawa': 'Ini dia Pulau Jawa. Pulau terpadat di Indonesia dengan 150 juta penduduk. Di sini ada Jakarta, ibu kota kita, dan 29 gunung berapi aktif, lo. Cek juga tab Budaya untuk mengenal tradisi khas Kabupaten Kendal!',
  'Kalimantan': 'Ayo ke Kalimantan! Pulau terbesar ketiga di dunia ini memiliki hutan hujan tropis yang sangat luas dan menjadi rumah orangutan liar.',
  'Sulawesi': 'Lihat Pulau Sulawesi. Bentuknya unik seperti huruf K! Di sini tinggal anoa, kerbau kecil langka yang hanya ada di Sulawesi.',
  'Papua': 'Ini Pulau Papua, pulau terbesar di Indonesia. Ada Puncak Jaya yang bersalju dan burung cenderawasih, si burung surga. Itu keluargaku!',
  'Maluku': 'Selamat datang di Kepulauan Maluku. Dahulu disebut <i>Spice Islands</i> karena kaya rempah-rempah cengkih dan pala terbaik dunia.',
  'Bali': 'Ini Pulau Bali yang mendunia. Dikenal sebagai Pulau Dewata dengan seni dan budaya yang sangat kaya.'
};

/* ============================================================
   TUTORIAL ONBOARDING - Sistem tutorial interaktif
   Hanya muncul sekali (localStorage). Bisa dipanggil ulang
   via tombol Bantuan di menu utama.
============================================================ */

/**
 * TUTORIAL_STEPS – setiap step bisa punya `target` (CSS selector elemen yang
 * akan di-highlight dengan spotlight). Jika null/undefined → dialog muncul
 * di tengah layar tanpa spotlight.
 */
const TUTORIAL_STEPS = [
  {
    img: 'terbang menghadap ke kiri.webp',
    title: 'Halo, Petualang! <img src="iconapp/iconsapa.png" alt="Sapa" class="icon-sapa-inline">',
    msg: 'Selamat datang di GeoMapTara. Aku Tara, burung cenderawasih yang akan menemanimu menjelajahi Indonesia. Ayo, aku tunjukkan cara menggunakan aplikasi ini.',
    target: null
  },
  {
    img: 'bawa buku.webp',
    title: 'Menu Belajar (Tujuh Pos) <img src="iconapp/iconbukutiga.png" alt="Buku" class="icon-bukutiga-inline">',
    msg: 'Di menu Belajar, kamu akan menyelesaikan tujuh pos materi secara bertahap tentang komponen peta, letak geografis, dan kekayaan Indonesia. Setiap submateri dilengkapi <i>mini game</i> dan kuis.',
    target: '.card-belajar'
  },
  {
    img: 'mengarahkan v2.webp',
    title: 'Jelajah Peta <img src="iconapp/iconpetanekuk.png" alt="Peta" class="icon-peta-inline">',
    msg: 'Di Jelajah Peta, kamu dapat mengklik pulau-pulau, mengubah empat mode peta tematik, dan mengukur jarak antarpulau. Aku akan muncul dan menceritakan fakta menarik tentang setiap pulau.',
    target: '.card-peta'
  },
  {
    img: 'mengarahkan.webp',
    title: 'Evaluasi HOTS',
    msg: 'Setelah belajar, uji pemahamanmu di menu Evaluasi. Jawab soal-soal HOTS dan raih nilai terbaik. Kamu pasti bisa!',
    target: '.card-kuis'
  },
  {
    img: 'pose jempol bagus.webp',
    title: '<i>Mini Game</i> Nusantara <img src="iconapp/icongame.png" alt="Game" class="icon-game-inline">',
    msg: 'Ingin bermain sambil mengasah pengetahuan? Coba <i>Mini Game</i> Tebas Buah Nusantara di sini sebagai tantangan belajar.',
    target: '.card-side-game'
  },
  {
    img: 'yeay benar.webp',
    title: 'Jurnal Pencapaian <img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline">',
    msg: 'Pantau pangkat petualangmu, koleksi stempel paspor tujuh pulau, dan unduh sertifikat kelulusan di menu Pencapaian.',
    target: '.menu-top-btn[onclick*="pencapaian"]'
  },
  {
    img: 'bawa buku.webp',
    title: 'Gabung Kelas (Opsional) <img src="iconapp/iconbukutiga.png" alt="Kelas" class="icon-bukutiga-inline">',
    msg: 'Jika gurumu memberikan kode kelas, klik di sini agar progres dan nilaimu terhubung ke Dasbor Guru. Jika belajar mandiri, kamu dapat langsung melewatinya.',
    target: '#menu-kelas-btn'
  },
  {
    img: 'yeay benar.webp',
    title: 'Siap Menjelajah!',
    msg: 'Kamu sudah siap memulai petualangan. Jika membutuhkan bantuan lagi, klik tombol <img src="iconapp/icontandatanya.png" alt="Bantuan" class="icon-tanya-inline"> Bantuan di menu utama. Selamat belajar, Petualang!',
    target: '.help-btn'
  }
];

let _tutorialStep = 0;

/**
 * Cek apakah tutorial perlu ditampilkan (pertama kali masuk menu)
 */
function checkTutorial() {
  if (lsGet(SK.TUTORIAL_DONE)) return;
  startTutorial();
}

/**
 * Mulai tutorial dari step 0 (dipanggil otomatis atau dari tombol Bantuan)
 */
function startTutorial() {
  _tutorialStep = 0;
  const overlay = document.getElementById('tutorial-overlay');
  if (!overlay) return;
  overlay.style.display = 'flex';
  overlay.classList.remove('closing');

  // Reset backdrop ke state awal (visible, full-screen)
  const backdrop = document.getElementById('tutorial-backdrop');
  if (backdrop) {
    backdrop.style.display = 'block';
    backdrop.style.background = 'rgba(10, 25, 60, 0.78)';
    backdrop.style.backdropFilter = 'blur(4px)';
    backdrop.style.webkitBackdropFilter = 'blur(4px)';
    backdrop.style.boxShadow = 'none';
    backdrop.style.clipPath = 'none';
  }
  // Sembunyikan SVG overlay dari sesi sebelumnya
  const svgOvl = document.getElementById('tutorial-svg-overlay');
  if (svgOvl) svgOvl.style.display = 'none';

  // Animasi masuk container
  const container = document.getElementById('tutorial-container');
  if (container) {
    container.classList.remove('tut-anim-in');
    void container.offsetHeight;
    container.classList.add('tut-anim-in');
  }

  _renderTutorialStep();
  playNotif();
}

/**
 * Posisikan tutorial container di sekitar elemen target,
 * tampilkan spotlight ring + arrow, dan update backdrop clip-path.
 *
 * @param {Element|null} targetEl - elemen yang akan di-highlight
 */
function _positionTutorialAroundTarget(targetEl) {
  const ring = document.getElementById('tutorial-spotlight-ring');
  const arrow = document.getElementById('tutorial-arrow');
  const backdrop = document.getElementById('tutorial-backdrop');
  const container = document.getElementById('tutorial-container');
  if (!ring || !arrow || !backdrop || !container) return;

  if (!targetEl) {
    // Tidak ada target: posisi tengah layar, sembunyikan spotlight
    ring.style.display = 'none';
    arrow.style.display = 'none';
    backdrop.style.clipPath = 'none';
    backdrop.style.display = 'block';
    backdrop.style.background = 'rgba(10, 25, 60, 0.78)';
    backdrop.style.backdropFilter = 'blur(4px)';
    backdrop.style.webkitBackdropFilter = 'blur(4px)';
    const svgOvl = document.getElementById('tutorial-svg-overlay');
    if (svgOvl) svgOvl.style.display = 'none';
    container.style.position = 'relative';
    container.style.top = '';
    container.style.left = '';
    container.style.bottom = '';
    container.style.transform = '';
    // Kembalikan overlay ke flex center
    const overlay = document.getElementById('tutorial-overlay');
    if (overlay) {
      overlay.style.alignItems = 'center';
      overlay.style.justifyContent = 'center';
    }
    return;
  }

  // Ada target: posisikan spotlight di atas elemen
  const overlay = document.getElementById('tutorial-overlay');
  if (overlay) {
    overlay.style.alignItems = 'flex-start';
    overlay.style.justifyContent = 'flex-start';
  }
  container.style.position = 'absolute';

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = targetEl.getBoundingClientRect();
  const PAD = 12;

  // Posisi spotlight ring
  const rx = rect.left - PAD;
  const ry = rect.top - PAD;
  const rw = rect.width + PAD * 2;
  const rh = rect.height + PAD * 2;

  ring.style.display = 'block';
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  ring.style.width = rw + 'px';
  ring.style.height = rh + 'px';

  // Hitung koordinat lubang spotlight dalam viewport
  const x1 = Math.max(0, rx);
  const y1 = Math.max(0, ry);
  const x2 = Math.min(vw, rx + rw);
  const y2 = Math.min(vh, ry + rh);

  // Sembunyikan backdrop asli, gantikan dengan SVG yang punya lubang transparan
  backdrop.style.display = 'none';

  let svgOverlay = document.getElementById('tutorial-svg-overlay');
  if (!svgOverlay) {
    svgOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgOverlay.id = 'tutorial-svg-overlay';
    svgOverlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:100000;';
    backdrop.parentNode.insertBefore(svgOverlay, backdrop.nextSibling);
  }
  svgOverlay.style.display = 'block';
  svgOverlay.style.pointerEvents = 'all';
  const cornerR = 14;
  svgOverlay.setAttribute('width', vw);
  svgOverlay.setAttribute('height', vh);
  svgOverlay.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  svgOverlay.innerHTML = `
    <defs>
      <mask id="tut-mask">
        <rect width="${vw}" height="${vh}" fill="white"/>
        <rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="${cornerR}" ry="${cornerR}" fill="black"/>
      </mask>
    </defs>
    <rect id="tut-svg-bg" width="${vw}" height="${vh}" fill="rgba(10,25,60,0.82)" mask="url(#tut-mask)"/>
  `;
  // Click di area gelap → tutup tutorial
  const svgBg = svgOverlay.querySelector('#tut-svg-bg');
  if (svgBg) {
    svgBg.style.pointerEvents = 'all';
    svgBg.style.cursor = 'default';
    svgBg.addEventListener('click', () => closeTutorial(), { once: false });
  }

  // Dimensi perkiraan dialog
  const dialogH = 240;
  const dialogW = Math.min(520, vw - 32);
  const arrowSz = 44;

  const spaceBelow = vh - (ry + rh + PAD);
  const spaceAbove = ry - PAD;
  const arrowEl = arrow.querySelector('.tutorial-arrow-inner');

  arrow.style.display = 'block';

  if (spaceBelow >= dialogH + 50) {
    // Dialog di BAWAH target
    container.style.top = (ry + rh + PAD + 20) + 'px';
    container.style.bottom = '';
    container.style.transform = '';
    arrow.style.top = (ry + rh + PAD - 6) + 'px';
    arrow.style.left = (rx + rw / 2 - arrowSz / 2) + 'px';
    if (arrowEl) arrowEl.style.transform = 'rotate(0deg)';
  } else if (spaceAbove >= dialogH + 50) {
    // Dialog di ATAS target
    const topPos = Math.max(8, ry - dialogH - 30);
    container.style.top = topPos + 'px';
    container.style.bottom = '';
    container.style.transform = '';
    arrow.style.top = (ry - PAD - arrowSz + 4) + 'px';
    arrow.style.left = (rx + rw / 2 - arrowSz / 2) + 'px';
    if (arrowEl) arrowEl.style.transform = 'rotate(180deg) scaleX(-1)';
  } else {
    // Fallback: di bawah, sedekat mungkin
    container.style.top = Math.min(ry + rh + PAD + 8, vh - dialogH - 16) + 'px';
    container.style.bottom = '';
    container.style.transform = '';
    arrow.style.top = (ry + rh + 4) + 'px';
    arrow.style.left = (rx + rw / 2 - arrowSz / 2) + 'px';
    if (arrowEl) arrowEl.style.transform = 'rotate(0deg)';
  }

  // Horizontal centering (jangan keluar layar)
  const targetCenterX = rx + rw / 2;
  let dialogLeft = targetCenterX - dialogW / 2;
  dialogLeft = Math.max(16, Math.min(dialogLeft, vw - dialogW - 16));
  container.style.left = dialogLeft + 'px';
}

/**
 * Render step tutorial saat ini
 */
function _renderTutorialStep() {
  const step = TUTORIAL_STEPS[_tutorialStep];
  if (!step) return;

  const total = TUTORIAL_STEPS.length;

  // Update badge
  document.getElementById('tutorial-step-badge').textContent =
    'Langkah ' + (_tutorialStep + 1) + '/' + total;

  // Update mascot image
  const img = document.getElementById('tutorial-mascot-img');
  img.src = 'assets/maskot/' + step.img;
  img.classList.toggle('flip-h', _tutorialStep === 0); // flip horizontal hanya di langkah 1
  // Re-trigger float animation on image swap
  const area = img.closest('.tutorial-mascot-area');
  if (area) {
    area.style.animation = 'none';
    void area.offsetHeight;
    area.style.animation = '';
  }

  // Update text
  document.getElementById('tutorial-title').innerHTML = step.title;
  document.getElementById('tutorial-message').innerHTML = step.msg;

  // Update dots
  const dotsEl = document.getElementById('tutorial-dots');
  dotsEl.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = 'tutorial-dot';
    if (i < _tutorialStep) dot.classList.add('done');
    if (i === _tutorialStep) dot.classList.add('active');
    dotsEl.appendChild(dot);
  }

  // Update button text
  const btnNext = document.getElementById('tutorial-btn-next');
  if (_tutorialStep === total - 1) {
    btnNext.textContent = 'Mulai Belajar!';
  } else {
    btnNext.textContent = 'Lanjut \u2192';
  }

  // Posisikan spotlight ke elemen target step ini
  const targetEl = step.target ? document.querySelector(step.target) : null;
  requestAnimationFrame(() => {
    _positionTutorialAroundTarget(targetEl);
  });
}

/**
 * Lanjut ke step berikutnya, atau tutup jika sudah selesai
 */
function nextTutorialStep() {
  playClick();
  _tutorialStep++;
  if (_tutorialStep >= TUTORIAL_STEPS.length) {
    closeTutorial();
    return;
  }
  _renderTutorialStep();
}

/**
 * Tutup tutorial overlay dengan animasi
 */
function closeTutorial() {
  playClick();
  const overlay = document.getElementById('tutorial-overlay');
  if (!overlay) return;

  // Tandai sudah selesai
  lsSet(SK.TUTORIAL_DONE, '1');

  // Sembunyikan spotlight
  const ring = document.getElementById('tutorial-spotlight-ring');
  const arrow = document.getElementById('tutorial-arrow');
  const backdrop = document.getElementById('tutorial-backdrop');
  const svgOvl = document.getElementById('tutorial-svg-overlay');
  if (ring) ring.style.display = 'none';
  if (arrow) arrow.style.display = 'none';
  if (backdrop) {
    backdrop.style.display = 'block';
    backdrop.style.background = 'rgba(10, 25, 60, 0.78)';
    backdrop.style.backdropFilter = 'blur(4px)';
    backdrop.style.webkitBackdropFilter = 'blur(4px)';
    backdrop.style.boxShadow = 'none';
    backdrop.style.clipPath = 'none';
  }
  if (svgOvl) svgOvl.style.display = 'none';

  // Animasi keluar
  overlay.classList.add('closing');
  setTimeout(() => {
    overlay.style.display = 'none';
    overlay.classList.remove('closing');
  }, 320);
}

/* ============================================================
   PETUNJUK PENGGUNAAN – Tab Switcher
============================================================ */
function switchPtkTab(tabKey, btn) {
  if (typeof playClick === 'function') playClick();
  document.querySelectorAll('.ptk-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.ptk-panel').forEach(p => p.classList.remove('active'));

  if (btn) btn.classList.add('active');
  const target = document.getElementById('ptk-panel-' + tabKey);
  if (target) {
    target.classList.add('active');
    const rect = target.getBoundingClientRect();
    if (rect.top < 60) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  setTimeout(initInteractiveCardsReveal, 80);
}

/* ============================================================
   TENTANG MEDIA – Tab Switcher
============================================================ */
function switchTtTab(tabKey, btn) {
  if (typeof playClick === 'function') playClick();
  document.querySelectorAll('.tt-tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tt-panel').forEach(p => p.classList.remove('active'));

  if (btn) btn.classList.add('active');
  const target = document.getElementById('tt-panel-' + tabKey);
  if (target) {
    target.classList.add('active');
    const rect = target.getBoundingClientRect();
    if (rect.top < 60) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  setTimeout(initInteractiveCardsReveal, 80);
}

/* ============================================================
   INTERACTIVE CARDS SCROLL REVEAL (PETUNJUK & TENTANG)
   – Menggunakan IntersectionObserver agar animasi berulang
     setiap kali card masuk viewport (scroll atas & bawah)
============================================================ */

// Satu observer global yang di-reuse
let _cardObserver = null;

function _getCardObserver() {
  if (_cardObserver) return _cardObserver;

  _cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const card = entry.target;
      if (entry.isIntersecting) {
        // Ambil stagger delay dari data attribute (diset saat observe)
        const delay = parseInt(card.dataset.gmDelay || '0', 10);
        setTimeout(() => {
          card.classList.add('gm-card-visible');
        }, delay);
      } else {
        // Reset saat keluar → animasi muncul lagi saat scroll kembali
        card.classList.remove('gm-card-visible');
      }
    });
  }, {
    threshold: 0.08,      // cukup 8% card terlihat → trigger
    rootMargin: '0px 0px -30px 0px'
  });

  return _cardObserver;
}

const CARD_SELECTORS = [
  '#screen-petunjuk .ptk-hero-banner',
  '#screen-petunjuk .ptk-panel.active .ptk-step-card',
  '#screen-petunjuk .ptk-panel.active .ptk-quote-box',
  '#screen-petunjuk .ptk-panel.active .ptk-feature-card',
  '#screen-petunjuk .ptk-panel.active .ptk-card-box',
  '#screen-petunjuk .ptk-panel.active .ptk-icon-card',
  '#screen-tentang .tt-hero-banner',
  '#screen-tentang .tt-panel.active .tt-card-box',
  '#screen-tentang .tt-panel.active .tt-feat-card',
  '#screen-tentang .tt-panel.active .tt-tp-item',
  '#screen-tentang .tt-panel.active .tt-topik-card',
  '#screen-pencapaian .p-hero-banner',
  '#screen-pencapaian .p-id-card',
  '#screen-pencapaian .p-expedition-card',
  '#screen-pencapaian .p-guidance-box',
  '#screen-pencapaian .p-materi-card',
  '#screen-pencapaian .p-stamp-card',
  '#screen-pencapaian #p-list-kuis > .p-kuis-akhir-box',
  '#screen-pencapaian .p-sertifikat-wrap',
  '#screen-pengaturan .cfg-card'
];

function initInteractiveCardsReveal() {
  const observer = _getCardObserver();
  const cards = document.querySelectorAll(CARD_SELECTORS.join(', '));

  cards.forEach((card, idx) => {
    // Tambahkan class base jika belum ada
    if (!card.classList.contains('gm-interactive-card')) {
      card.classList.add('gm-interactive-card');
    }

    // Simpan stagger delay agar observer bisa membacanya
    card.dataset.gmDelay = String((idx % 8) * 55);

    // Reset terlebih dahulu agar observer bisa memutuskan ulang
    card.classList.remove('gm-card-visible');

    // Unobserve dulu (hindari dobel-observe) lalu observe ulang
    observer.unobserve(card);
    observer.observe(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(initInteractiveCardsReveal, 300);
  setTimeout(initLevelSystem, 320);
  setTimeout(renderAllKuisLaunchpads, 340);
});

/* ============================================================
   SISTEM LEVEL & PERAYAAN MASKOT (DUOLINGO STYLE)
============================================================ */

const LEVEL_A_DATA = {
  1: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 1 Tuntas!',
    title: 'Yeay, Bioskop Peta Selesai! <img src="iconapp/iconrollonvideo.png" alt="Video" class="icon-video-title">',
    msg: 'Keren sekali! Kamu sudah menyimak video pembelajaran dan kosakata baru. Sekarang Pos 2 (cerita dan materi inti) telah terbuka.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-a-materi1',
    nextBtnText: 'Lanjut ke Pos 2 (materi inti) ➔'
  },
  2: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 2 Tuntas!',
    title: 'Hebat, Pemahaman Mantap! <img src="iconapp/iconbukuterbuka.png" alt="Buku" class="icon-buku-inline">',
    msg: 'Bagus sekali! Sekarang kamu sudah menganalisis cerita Raka dan Siti tentang fungsi peta. Ayo lanjut ke Pos 3 (eksplorasi tujuh komponen peta).',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-a-komponen',
    nextBtnText: 'Lanjut ke Pos 3 (komponen peta) ➔'
  },
  3: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 3 Tuntas!',
    title: 'Detektif Peta Andal! <img src="iconapp/iconkacapembesar.png" alt="Detektif" class="icon-kaca-title">',
    msg: 'Bagus sekali! Kamu sudah mengenal tujuh komponen penting dalam peta. Sekarang giliran mencoba simulasi skala di Pos 4.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-a-cara',
    nextBtnText: 'Lanjut ke Pos 4 (simulasi skala) ➔'
  },
  4: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 4 Tuntas!',
    title: 'Kartografer Cilik! <img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-title">',
    msg: 'Mantap! Kamu sudah paham cara membaca arah, simbol, dan rumus skala. Mari tinjau ringkasan singkat sebelum bermain teka-teki silang.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-a-ringkasan',
    nextBtnText: 'Lanjut ke Pos 5 (ringkasan) ➔'
  },
  5: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 5 Tuntas!',
    title: 'Ringkasan Dikuasai! <img src="iconapp/iconcatatanlist.png" alt="Catatan" class="icon-catatanlist-inline">',
    msg: 'Semua poin penting sudah kamu kuasai dengan baik. Sekarang saatnya menguji ketangkasanmu di teka-teki silang (TTS) komponen peta.',
    mascot: 'assets/maskot/terbang menghadap ke kiri.webp',
    nextTarget: 'mt-sec-a-game',
    nextBtnText: 'Buka teka-teki silang <img src="iconapp/icongame.png" alt="Game" class="icon-game-inline"> ➔'
  },
  6: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 6 Tuntas!',
    title: 'Juara Teka-Teki Silang! <img src="iconapp/icongame.png" alt="Game" class="icon-game-title">',
    msg: 'Wah, jempolan! Seluruh kata kunci komponen peta berhasil kamu pecahkan. Pos kuis akhir sekarang resmi terbuka.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-a-kuis',
    nextBtnText: 'Menuju kuis akhir <img src="iconapp/icontask.png" alt="Kuis" class="icon-task-inline"> ➔'
  },
  7: {
    badge: '<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline"> SUBMATERI A TUNTAS!',
    title: 'Selamat, Master Peta! <img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">',
    msg: 'Selamat! Kamu berhasil menuntaskan seluruh tantangan di Submateri A. Lencana bintang ahli membaca peta resmi kamu peroleh.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-a-ringkasan',
    nextBtnText: 'Selesai dan rayakan! <img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline">'
  }
};

const LEVEL_B_DATA = {
  1: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 1 Tuntas!',
    title:'Penjelajah Globe Hebat!',
    msg: 'Keren! Kamu sudah menganalisis cerita Dafa tentang arti letak geografis. Yuk, lanjut ke Pos 2 (posisi silang Indonesia di dunia).',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-b-posisi',
    nextBtnText: 'Lanjut ke Pos 2 (posisi RI) ➔'
  },
  2: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 2 Tuntas!',
    title: 'Ahli Persilangan Dunia! <img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-inline">',
    msg: 'Mantap! Kamu sudah mengamati posisi Indonesia di antara dua benua dan dua samudra. Sekarang Pos 3 (batas wilayah dan kepulauan) telah terbuka.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-b-batas',
    nextBtnText: 'Lanjut ke Pos 3 (batas wilayah) ➔'
  },
  3: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 3 Tuntas!',
    title: 'Sahabat 17.380 Pulau! <img src="iconapp/iconpulau.png" alt="Pulau" class="icon-pulau-title">',
    msg: 'Mantap! Kamu sudah mengenal batas empat penjuru mata angin dan fakta negara kepulauan. Ayo pelajari pengaruhnya di Pos 4.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-b-pengaruh',
    nextBtnText: 'Lanjut ke Pos 4 (pengaruh) ➔'
  },
  4: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 4 Tuntas!',
    title:'Analisis Iklim Mantap!',
    msg: 'Hebat! Kamu sudah menalar hubungan garis khatulistiwa, angin muson, dan gunung berapi. Yuk, baca ringkasannya di Pos 5.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-b-ringkasan',
    nextBtnText: 'Lanjut ke Pos 5 (ringkasan) ➔'
  },
  5: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 5 Tuntas!',
    title: 'Ringkasan Sub B Dikuasai! <img src="iconapp/iconcatatanlist.png" alt="Catatan" class="icon-catatanlist-inline">',
    msg: 'Semua konsep letak geografis sudah di tanganmu. Sekarang waktunya menaklukkan teka-teki silang (TTS) di Pos 6.',
    mascot: 'assets/maskot/terbang menghadap ke kiri.webp',
    nextTarget: 'mt-sec-b-game',
    nextBtnText: 'Buka teka-teki silang <img src="iconapp/icongame.png" alt="Game" class="icon-game-inline"> ➔'
  },
  6: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 6 Tuntas!',
    title: 'Juara TTS Geografis! <img src="iconapp/icongame.png" alt="Game" class="icon-game-title">',
    msg: 'Hebat sekali! Semua kata kunci letak geografis Indonesia terjawab benar. Kuis akhir Submateri B kini terbuka.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-b-kuis',
    nextBtnText: 'Menuju kuis akhir <img src="iconapp/icontask.png" alt="Kuis" class="icon-task-inline"> ➔'
  },
  7: {
    badge: '<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline"> SUBMATERI B TUNTAS!',
    title: 'Navigator Nusantara! <img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">',
    msg: 'Hebat! Seluruh tantangan Submateri B tentang letak geografis Indonesia berhasil kamu selesaikan.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-b-ringkasan',
    nextBtnText: 'Selesai dan rayakan! <img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline">'
  }
};

const LEVEL_C_DATA = {
  1: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 1 Tuntas!',
    title: 'Pelaut Nusantara Tangguh! <img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-inline">',
    msg: 'Bagus sekali! Kamu sudah menganalisis cerita Bayu dan mengenal lima ciri negara maritim. Yuk, lanjut ke Pos 2 (tujuh manfaat laut).',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-c-manfaat',
    nextBtnText: 'Lanjut ke Pos 2 (manfaat laut) ➔'
  },
  2: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 2 Tuntas!',
    title:'Penjelajah Kekayaan Laut!',
    msg: 'Keren! Ketujuh manfaat laut Indonesia sudah kamu pelajari. Sekarang mari kita ke daratan untuk mengenal negara agraris di Pos 3.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-c-agraris',
    nextBtnText: 'Lanjut ke Pos 3 (negara agraris) ➔'
  },
  3: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 3 Tuntas!',
    title:'Sahabat Tanah Subur!',
    msg: 'Tepat sekali! Kamu sudah memahami rahasia kesuburan tanah akibat abu vulkanik gunung berapi. Sekarang bandingkan negara maritim dan agraris di Pos 4.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-c-vs',
    nextBtnText: 'Lanjut ke Pos 4 (perbandingan) ➔'
  },
  4: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 4 Tuntas!',
    title:'Analis Ulung!',
    msg: 'Mantap! Kamu berhasil membandingkan ciri negara maritim dan negara agraris. Mari simak ringkasan di Pos 5.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-c-ringkasan',
    nextBtnText: 'Lanjut ke Pos 5 (ringkasan) ➔'
  },
  5: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 5 Tuntas!',
    title: 'Ringkasan Sub C Tuntas! <img src="iconapp/iconcatatanlist.png" alt="Catatan" class="icon-catatanlist-inline">',
    msg: 'Seluruh rangkuman maritim dan agraris sudah kamu kuasai. Sekarang waktunya bermain teka-teki silang di Pos 6.',
    mascot: 'assets/maskot/terbang menghadap ke kiri.webp',
    nextTarget: 'mt-sec-c-game',
    nextBtnText: 'Buka teka-teki silang <img src="iconapp/icongame.png" alt="Game" class="icon-game-inline"> ➔'
  },
  6: {
    badge: '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline"> Pos 6 Tuntas!',
    title: 'Juara TTS Maritim dan Agraris! <img src="iconapp/icongame.png" alt="Game" class="icon-game-title">',
    msg: 'Jempolan! Seluruh kata pada TTS maritim dan agraris berhasil kamu pecahkan. Kuis evaluasi Submateri C kini terbuka.',
    mascot: 'assets/maskot/yeay benar.webp',
    nextTarget: 'mt-sec-c-kuis',
    nextBtnText: 'Menuju kuis akhir <img src="iconapp/icontask.png" alt="Kuis" class="icon-task-inline"> ➔'
  },
  7: {
    badge: '<img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline"> SUBMATERI C TUNTAS!',
    title: 'Kapten Maritim dan Agraris! <img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">',
    msg: 'Selamat! Kamu berhasil menuntaskan seluruh pos di Submateri C. Jangan lupa cek perkembanganmu di menu Pencapaian.',
    mascot: 'assets/maskot/pose jempol bagus.webp',
    nextTarget: 'mt-sec-c-ringkasan',
    nextBtnText: 'Selesai dan rayakan! <img src="iconapp/iconpiala.png" alt="Piala" class="icon-piala-inline">'
  }
};

const LEVEL_ALL_DATA = { a: LEVEL_A_DATA, b: LEVEL_B_DATA, c: LEVEL_C_DATA };

let _nextLevelCelebrationTarget = null;
let _lockedToastTimer = null;

function getLevelProgress() {
  try {
    const raw = lsGet(SK.LEVEL_PROGRESS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        a: parsed.a || { unlocked: 1, completed: [] },
        b: parsed.b || { unlocked: 1, completed: [] },
        c: parsed.c || { unlocked: 1, completed: [] }
      };
    }
  } catch (e) { }
  return {
    a: { unlocked: 1, completed: [] },
    b: { unlocked: 1, completed: [] },
    c: { unlocked: 1, completed: [] }
  };
}

function saveLevelProgress(p) {
  try {
    lsSet(SK.LEVEL_PROGRESS, JSON.stringify(p));
  } catch (e) { }
}

function getActiveMateriSub() {
  const activeTab = document.querySelector('.mt-tab.active');
  return activeTab && activeTab.dataset.panel ? activeTab.dataset.panel : 'a';
}

function initLevelSystem() {
  const p = getLevelProgress();
  ['a', 'b', 'c'].forEach(sub => renderLevelUI(sub, p[sub]));
  // Pastikan progress bar di Hero mencerminkan tab yang sedang aktif
  const activeSub = getActiveMateriSub();
  renderLevelUI(activeSub, p[activeSub]);
}

function renderLevelUI(sub, subProg) {
  if (!subProg) {
    const p = getLevelProgress();
    subProg = p[sub] || { unlocked: 1, completed: [] };
  }

  // Sinkronisasi pencapaian mini game & kuis untuk sub A, B, maupun C
  const doneKeyMap = { a: SK.MGA_DONE, b: SK.MGB_DONE, c: SK.MGC_DONE };
  const kuisKeyMap = { a: SK.KUIS_A_PCT, b: SK.KUIS_B_PCT, c: SK.KUIS_C_PCT };

  if (lsGet(doneKeyMap[sub]) === '1' && !subProg.completed.includes(6)) {
    subProg.completed.push(6);
    subProg.unlocked = Math.max(subProg.unlocked, 7);
  }
  const kuisPct = parseInt(lsGet(kuisKeyMap[sub]) || '0', 10);
  if (kuisPct >= 70 && !subProg.completed.includes(7)) {
    subProg.completed.push(7);
  }

  const stepsWrap = document.getElementById('mt-steps-' + sub);
  if (!stepsWrap) return;

  const defaultIconsBySub = {
    a: { 1:'<img src="iconapp/iconrollonvideo.png" alt="Video" class="icon-video-dot">', 2:'<img src="iconapp/iconbukuterbuka.png" alt="Buku" class="icon-buku-dot">', 3:'<img src="iconapp/iconkacapembesar.png" alt="Komponen" class="icon-kaca-dot">', 4:'<img src="iconapp/iconpenggaris.png" alt="Penggaris" class="icon-penggaris-dot">', 5:'<img src="iconapp/iconcatatanlist.png" alt="Ringkasan" class="icon-pin-dot">', 6:'<img src="iconapp/icongame.png" alt="Game" class="icon-game-dot">', 7:'<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-dot">' },
    b: { 1:'<img src="iconapp/iconglobe.png" alt="Globe" class="icon-pin-dot">', 2:'<img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-dot">', 3:'<img src="iconapp/iconkompas.png" alt="Kompas" class="icon-kompas-dot">', 4:'<img src="iconapp/iconlampu.png" alt="Pengaruh" class="icon-pin-dot">', 5:'<img src="iconapp/iconcatatanlist.png" alt="Ringkasan" class="icon-pin-dot">', 6:'<img src="iconapp/icongame.png" alt="Game" class="icon-game-dot">', 7:'<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-dot">' },
    c: { 1:'<img src="iconapp/iconjangkar.png" alt="Jangkar" class="icon-jangkar-dot">', 2:'<img src="iconapp/iconkapal.png" alt="Laut" class="icon-pin-dot">', 3:'<img src="iconapp/iconpulau.png" alt="Agraris" class="icon-pin-dot">', 4:'<img src="iconapp/iconkacapembesar.png" alt="Bandingkan" class="icon-pin-dot">', 5:'<img src="iconapp/iconcatatanlist.png" alt="Ringkasan" class="icon-pin-dot">', 6:'<img src="iconapp/icongame.png" alt="Game" class="icon-game-dot">', 7:'<img src="iconapp/icontask.png" alt="Kuis" class="icon-task-dot">' }
  };

  const steps = stepsWrap.querySelectorAll('.mt-step');
  steps.forEach(stepEl => {
    const lvl = parseInt(stepEl.dataset.level, 10);
    const isCompleted = subProg.completed.includes(lvl);
    const isUnlocked = lvl <= subProg.unlocked;
    const isCurrentActive = lvl === subProg.unlocked && !isCompleted;

    stepEl.classList.toggle('completed', isCompleted);
    stepEl.classList.toggle('locked', !isUnlocked);
    stepEl.classList.toggle('active-pos', isCurrentActive);

    const badgeEl = document.getElementById(`mt-badge-${sub}-${lvl}`);
    const dotIconEl = document.getElementById(`mt-dot-icon-${sub}-${lvl}`);

    if (badgeEl) {
      if (isCompleted) {
        badgeEl.innerHTML = '<img src="iconapp/iconbintang.png" alt="Bintang" class="icon-bintang-inline">';
        badgeEl.title = 'Pos Tuntas!';
      } else if (isCurrentActive) {
        badgeEl.textContent = '▶';
        badgeEl.title = 'Pos Aktif';
      } else if (isUnlocked) {
        badgeEl.textContent = '•';
        badgeEl.title = 'Terbuka';
      } else {
        badgeEl.innerHTML = '<img src="iconapp/icongembok.png" alt="Terkunci" class="icon-gembok-dot">';
        badgeEl.title = 'Terkunci';
      }
    }

    if (dotIconEl) {
      if (isCompleted) {
        dotIconEl.textContent = '✓';
      } else if (!isUnlocked) {
        dotIconEl.innerHTML = '<img src="iconapp/icongembok.png" alt="Terkunci" class="icon-gembok-dot">';
      } else {
        const iconMap = defaultIconsBySub[sub] || defaultIconsBySub.a;
        dotIconEl.innerHTML = iconMap[lvl] || '<img src="iconapp/iconpin.png" alt="Pin" class="icon-pin-dot">';
      }
    }

    // Update status tombol pemicu lanjut di panel materi
    const advanceBtn = document.getElementById(`btn-advance-${sub}-${lvl}`);
    if (advanceBtn) {
      if (isCompleted) {
        advanceBtn.classList.add('completed-state');
        const textSpan = advanceBtn.querySelector('.mt-btn-text');
        if (textSpan && !textSpan.textContent.startsWith('✓')) {
          textSpan.textContent = '✓ ' + textSpan.textContent;
        }
      } else {
        advanceBtn.classList.remove('completed-state');
      }
    }
  });

  const totalSteps = 7;

  // Update section blur & lock gates
  for (let l = 1; l <= totalSteps; l++) {
    const secEl = document.getElementById(`mt-lvl-${sub}-${l}`);
    if (secEl) {
      const isUnlocked = l <= subProg.unlocked;
      secEl.classList.toggle('mt-level-locked', !isUnlocked);
    }
  }

  // Update Hero Progress Bar hanya jika sub yang di-render adalah tab yang sedang aktif
  if (sub === getActiveMateriSub()) {
    const pct = Math.min(100, Math.round((subProg.completed.length / totalSteps) * 100));
    const heroBar = document.getElementById('mt-hero-bar');
    const heroPct = document.getElementById('mt-hero-pct');
    if (heroBar) heroBar.style.width = pct + '%';
    if (heroPct) heroPct.textContent = pct + '%';
  }
  if (typeof refreshPosGateUI === 'function') refreshPosGateUI(sub, subProg);
}

function handleLockedSectionClick(sub, lvl) {
  playSalah();
  showLevelLockedToast(lvl);
  const card = document.querySelector(`#mt-lvl-${sub}-${lvl} .mt-level-lock-card`);
  if (card) {
    card.classList.add('shake-locked');
    setTimeout(() => card.classList.remove('shake-locked'), 480);
  }
}

function jumpToCurrentActiveLevel(sub) {
  playClick();
  const p = getLevelProgress();
  const subProg = p[sub] || { unlocked: 1, completed: [] };
  const targetLvl = subProg.unlocked;

  const secEl = document.getElementById(`mt-lvl-${sub}-${targetLvl}`);
  if (secEl) {
    secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(mtRevealVisible, 250);
  }

  const stepEl = document.querySelector(`.mt-step[data-sub="${sub}"][data-level="${targetLvl}"]`);
  if (stepEl) {
    const wrap = stepEl.closest('.mt-steps');
    if (wrap) wrap.querySelectorAll('.mt-step').forEach(s => s.classList.remove('active'));
    stepEl.classList.add('active');
  }
}

function handleLevelStepClick(targetId, stepEl, sub, lvl) {
  const p = getLevelProgress();
  const subProg = p[sub] || { unlocked: 1, completed: [] };

  if (lvl > subProg.unlocked) {
    playSalah();
    showLevelLockedToast(lvl);
    stepEl.classList.add('shake-locked');
    setTimeout(() => stepEl.classList.remove('shake-locked'), 480);
    return;
  }

  mtScrollTo(targetId, stepEl);
}

function showLevelLockedToast(lvl) {
  const toast = document.getElementById('level-locked-toast');
  const textEl = document.getElementById('level-locked-toast-text');
  if (!toast) return;

  if (textEl) {
    textEl.textContent =`Pos ${lvl} masih terkunci. Selesaikan Pos ${lvl - 1} terlebih dahulu, ya, Petualang!`;
  }
  toast.style.display = 'flex';

  if (_lockedToastTimer) clearTimeout(_lockedToastTimer);
  _lockedToastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 2800);
}

function completeMateriLevel(sub, lvl) {
  if (typeof isPosGateMet === 'function' && !isPosGateMet(sub, lvl)) {
    playSalah();
    if (typeof showPosGateBlockedToast === 'function') showPosGateBlockedToast(sub, lvl);
    const btn = document.getElementById(`btn-advance-${sub}-${lvl}`);
    if (btn) {
      btn.classList.add('shake-locked');
      setTimeout(() => btn.classList.remove('shake-locked'), 480);
    }
    return;
  }
  if (sub === 'a' && lvl === 1) stopMateriVideoA();
  const p = getLevelProgress();
  if (!p[sub]) p[sub] = { unlocked: 1, completed: [] };

  if (!p[sub].completed.includes(lvl)) {
    p[sub].completed.push(lvl);
  }

  if (lvl < 7) {
    p[sub].unlocked = Math.max(p[sub].unlocked, lvl + 1);
  }

  saveLevelProgress(p);
  renderLevelUI(sub, p[sub]);

  playLevelCelebration();

  const subData = LEVEL_ALL_DATA[sub] || LEVEL_A_DATA;
  const info = subData[lvl];
  if (info) {
    _nextLevelCelebrationTarget = info.nextTarget;
    const overlay = document.getElementById('level-celebrate-overlay');
    const badgeEl = document.getElementById('level-celebrate-badge');
    const titleEl = document.getElementById('level-celebrate-title');
    const msgEl = document.getElementById('level-celebrate-message');
    const imgEl = document.getElementById('level-celebrate-mascot-img');
    const nextBtn = document.getElementById('level-celebrate-btn-next');

    if (badgeEl) badgeEl.innerHTML = info.badge;
    if (titleEl) titleEl.innerHTML = info.title;
    if (msgEl) msgEl.textContent = info.msg;
    if (imgEl) imgEl.src = info.mascot;
    if (nextBtn) nextBtn.innerHTML = info.nextBtnText || 'Lanjut petualangan ➔';

    if (overlay) {
      overlay.style.display = 'flex';
      overlay.classList.remove('closing');
      const container = document.getElementById('level-celebrate-container');
      if (container) {
        container.style.animation = 'none';
        void container.offsetHeight;
        container.style.animation = '';
      }
    }
  }
}

function closeLevelCelebration() {
  playClick();
  const overlay = document.getElementById('level-celebrate-overlay');
  if (!overlay) return;
  overlay.classList.add('closing');
  setTimeout(() => {
    overlay.style.display = 'none';
    overlay.classList.remove('closing');
  }, 240);
}

function advanceNextLevel() {
  playClick();
  const targetId = _nextLevelCelebrationTarget;
  closeLevelCelebration();
  if (targetId) {
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(mtRevealVisible, 250);
      }
      // Sinkronkan step aktif di sidebar
      const stepEl = document.querySelector(`.mt-step[data-target="${targetId}"]`);
      if (stepEl) {
        const wrap = stepEl.closest('.mt-steps');
        if (wrap) wrap.querySelectorAll('.mt-step').forEach(s => s.classList.remove('active'));
        stepEl.classList.add('active');
      }
    }, 260);
  }
}

/* ============================================================
   BAHAN AJAR PDF – BUKA MODAL VIEWER & UNDUH (MENU BELAJAR)
============================================================ */
const BAHAN_AJAR_PDF_URL = 'assets/bahanajar/BAHAN%20AJAR%20BAGAIMANA%20BENTUK%20INDONESIAKU.pdf';

function bukaModalBahanAjar() {
  playClick();
  const modal = document.getElementById('modal-bahan-ajar');
  const frame = document.getElementById('ba-pdf-frame');
  const loading = document.getElementById('ba-pdf-loading');
  const isMobileViewport = window.innerWidth <= 600;

  if (frame && !isMobileViewport && !frame.getAttribute('src')) {
    if (loading) loading.style.display = 'flex';
    const hideLoading = () => { if (loading) loading.style.display = 'none'; };
    frame.onload = hideLoading;
    frame.onerror = hideLoading;
    setTimeout(hideLoading, 12000);
    frame.setAttribute('src', BAHAN_AJAR_PDF_URL);
  }
  if (modal) modal.style.display = 'flex';
}

function tutupModalBahanAjar() {
  playClick();
  const modal = document.getElementById('modal-bahan-ajar');
  if (modal) modal.style.display = 'none';
}

function unduhBahanAjar() {
  playNotif();
}

/* ============================================================
   MINI GAME SCRATCH – TEBAS BUAH NUSANTARA (games/tebas-buah.html)
============================================================ */
const MINI_GAME_URL = 'games/tebas-buah.html';

function bukaMiniGameScratch() {
  const frame = document.getElementById('gm-scratch-frame');
  if (frame && frame.getAttribute('src') !== MINI_GAME_URL) {
    frame.setAttribute('src', MINI_GAME_URL);
  }
}

function muatUlangMiniGame() {
  playClick();
  const frame = document.getElementById('gm-scratch-frame');
  if (frame) {
    frame.setAttribute('src', '');
    setTimeout(() => frame.setAttribute('src', MINI_GAME_URL), 60);
  }
}

function keluarDariMiniGame() {
  const frame = document.getElementById('gm-scratch-frame');
  if (frame) frame.setAttribute('src', '');
  resumeBgMusicAfterGame(); // lanjutkan backsound setelah keluar
  goTo('menu');
}

function keluarMiniGame() {
  const f = document.getElementById('gm-scratch-frame');
  if (f) f.src = '';
  resumeBgMusicAfterGame(); // lanjutkan backsound setelah keluar
  goTo('menu');
}


/* ============================================================
   GLOSARIUM ISTILAH GEOGRAFI & IPAS (M-P0-2)
============================================================ */
const GLOSARIUM_DATA = [
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Peta', arti: 'Gambaran permukaan bumi pada bidang datar yang diperkecil menggunakan skala tertentu.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Judul Peta', arti: 'Tulisan di bagian atas peta yang menunjukkan isi, tema, dan wilayah yang digambarkan.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Legenda', arti: 'Kotak keterangan yang menjelaskan arti simbol-simbol dan warna pada peta agar mudah dibaca.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Skala Peta', arti: 'Perbandingan antara jarak pada peta dengan jarak sebenarnya di permukaan bumi.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Arah Mata Angin (Orientasi)', arti: 'Petunjuk arah pada peta (utara, selatan, barat, timur) yang umumnya mengarah ke utara di bagian atas.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Simbol Peta', arti: 'Tanda atau gambar khusus (seperti segitiga gunung berapi, titik ibu kota, atau garis sungai) yang mewakili objek di lapangan.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Tata Warna Peta', arti: 'Penggunaan warna khusus untuk menggambarkan keadaan alam, seperti biru untuk perairan, hijau untuk dataran rendah, dan cokelat untuk dataran tinggi.' },
  { kat: 'a', katLabel: 'A. Membaca Peta', istilah: 'Peta Sisipan (<i>Inset</i>)', arti: 'Peta berukuran kecil yang disisipkan pada peta utama untuk memperjelas wilayah tertentu atau menunjukkan letaknya pada wilayah yang lebih luas.' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Letak Geografis', arti: 'Letak suatu wilayah berdasarkan kenyataannya di permukaan bumi, yaitu Indonesia berada di antara Benua Asia dan Australia serta Samudra Hindia dan Pasifik.' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Letak Astronomis', arti: 'Letak suatu wilayah berdasarkan garis lintang dan garis bujur; Indonesia terletak pada 6° LU – 11° LS dan 95° BT – 141° BT.' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Garis Lintang', arti: 'Garis khayal mendatar (horizontal) di permukaan bumi yang digunakan untuk menentukan letak utara-selatan dan pembagian iklim.' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Garis Bujur', arti: 'Garis khayal tegak (vertikal) dari kutub utara ke kutub selatan yang digunakan untuk menentukan letak barat-timur dan pembagian zona waktu (WIB, WITA, WIT).' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Garis Khatulistiwa (Ekuator)', arti: 'Garis lintang 0° yang membelah bumi menjadi belahan utara dan selatan, melewati wilayah Indonesia sehingga beriklim tropis.' },
  { kat: 'b', katLabel: 'B. Letak Geografis', istilah: 'Negara Kepulauan (<i>Archipelago</i>)', arti: 'Negara yang wilayahnya terdiri atas kumpulan ribuan pulau yang dihubungkan oleh perairan laut, seperti Indonesia yang memiliki 17.380 pulau.' },
  { kat: 'c', katLabel: 'C. Maritim dan Agraris', istilah: 'Negara Maritim', arti: 'Negara yang sebagian besar wilayahnya berupa perairan laut dan memanfaatkan kekayaan lautnya untuk kesejahteraan rakyat, perdagangan, serta pertahanan.' },
  { kat: 'c', katLabel: 'C. Maritim dan Agraris', istilah: 'Negara Agraris', arti: 'Negara yang sebagian besar penduduknya bermata pencaharian di bidang pertanian, perkebunan, dan bercocok tanam.' },
  { kat: 'c', katLabel: 'C. Maritim dan Agraris', istilah: 'Cincin Api Pasifik (<i>Ring of Fire</i>)', arti: 'Jalur rangkaian gunung berapi aktif yang melintasi Indonesia; selain berisiko erupsi, abu vulkaniknya menyuburkan tanah pertanian.' },
  { kat: 'c', katLabel: 'C. Maritim dan Agraris', istilah: 'Akulturasi', arti: 'Percampuran dua kebudayaan atau lebih yang saling bertemu dan memengaruhi tanpa menghilangkan ciri khas budaya asli.' },
  { kat: 'c', katLabel: 'C. Maritim & Agraris', istilah: '<i>Subak</i>', arti: 'Sistem irigasi persawahan tradisional masyarakat Bali yang mengatur pembagian air secara adil dan harmonis dengan alam.' }
];

let _glosariumKat = 'all';
let _glosariumQuery = '';

function bukaModalGlosarium() {
  playClick();
  const modal = document.getElementById('modal-glosarium');
  const inp = document.getElementById('glosarium-search');
  _glosariumKat = 'all';
  _glosariumQuery = '';
  if (inp) inp.value = '';
  document.querySelectorAll('#glosarium-filters .gl-filter-btn').forEach((b, idx) => {
    b.classList.toggle('active', idx === 0);
  });
  renderGlosarium();
  if (modal) modal.style.display = 'flex';
}

function tutupModalGlosarium() {
  playClick();
  const modal = document.getElementById('modal-glosarium');
  if (modal) modal.style.display = 'none';
}

function setGlosariumKat(kat, btn) {
  playClick();
  _glosariumKat = kat;
  document.querySelectorAll('#glosarium-filters .gl-filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderGlosarium();
}

function filterGlosarium(q) {
  _glosariumQuery = (q || '').trim().toLowerCase();
  renderGlosarium();
}

function renderGlosarium() {
  const listEl = document.getElementById('glosarium-list');
  if (!listEl) return;
  const filtered = GLOSARIUM_DATA.filter(item => {
    const matchKat = _glosariumKat === 'all' || item.kat === _glosariumKat;
    const matchQ = !_glosariumQuery ||
      item.istilah.toLowerCase().includes(_glosariumQuery) ||
      item.arti.toLowerCase().includes(_glosariumQuery);
    return matchKat && matchQ;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = '<div class="gl-empty">Istilah tidak ditemukan. Coba kata kunci lain, ya.</div>';
    return;
  }

  listEl.innerHTML = filtered.map(item => `
    <div class="gl-item">
      <div class="gl-item-head">
        <span class="gl-term">${item.istilah}</span>
        <span class="gl-badge kat-${item.kat}">${item.katLabel}</span>
      </div>
      <div class="gl-def">${item.arti}</div>
    </div>
  `).join('');
}


/* ============================================================
   ACTIVE LEARNING GATE – SYARAT INTERAKTIF & TIMER ADAPTIF 7-POS
============================================================ */
const POS_GATE_CONFIG = {
  'a-1': { type: 'video_timer', waitSeconds: 60, labelWaitClick: 'Putar Video Pembelajaran di atas dulu, ya!', labelTimer: 'Tonton video minimal 1 menit' },
  'a-2': { type: 'interactive', targetCount: 1, label: 'Jawab benar Ayo Analisis Cerita di atas dulu!' },
  'a-3': { type: 'interactive', targetCount: 7, label: 'Amati tujuh komponen peta di atas dulu' },
  'a-4': { type: 'interactive', targetCount: 2, label: 'Coba geser Penggaris Skala minimal 2 kali' },
  'a-5': { type: 'timer', waitSeconds: 35, labelTimer: 'Baca Ringkasan Submateri A dulu' },
  'b-1': { type: 'interactive', targetCount: 1, label: 'Jawab benar Ayo Analisis Cerita di atas dulu!' },
  'b-2': { type: 'interactive', targetCount: 4, label: 'Klik keempat tombol Posisi Geografis di atas' },
  'b-3': { type: 'timer', waitSeconds: 60, labelTimer: 'Baca materi Batas dan Kepulauan RI dulu' },
  'b-4': { type: 'interactive', targetCount: 4, label: 'Buka semua empat Kartu Sebab-Akibat di atas' },
  'b-5': { type: 'timer', waitSeconds: 35, labelTimer: 'Baca Ringkasan Submateri B dulu' },
  'c-1': { type: 'interactive', targetCount: 1, label: 'Jawab benar Ayo Analisis Cerita di atas dulu!' },
  'c-2': { type: 'interactive', targetCount: 7, label: 'Klik semua tujuh chip Manfaat Laut di atas' },
  'c-3': { type: 'interactive', targetCount: 1, label: 'Jawab benar Ayo Analisis Cerita di atas dulu!' },
  'c-4': { type: 'timer', waitSeconds: 60, labelTimer: 'Baca perbandingan Maritim vs Agraris dulu' },
  'c-5': { type: 'timer', waitSeconds: 45, labelTimer: 'Baca Ringkasan dan Kelestarian Alam dulu' }
};

function _loadPosGateState() {
  try {
    const raw = lsGet(SK.POS_GATES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) { }
  return {};
}

function _savePosGateState(st) {
  try { lsSet(SK.POS_GATES, JSON.stringify(st)); } catch (e) { }
}

function _getPosGateEntry(st, key) {
  if (!st[key]) st[key] = { items: [], elapsed: 0, videoStarted: false, done: false };
  // Kartu Sebab-Akibat pertama di Pos B4 sudah terbuka secara default
  if (key === 'b-4' && !st[key].items.includes('ce_0')) {
    st[key].items.push('ce_0');
  }
  // Sinkronkan komponen peta yang sudah diamati di _visitedUnsurSet untuk Pos A3
  if (key === 'a-3' && typeof _visitedUnsurSet !== 'undefined' && _visitedUnsurSet.size > 0) {
    _visitedUnsurSet.forEach(k => {
      if (!st[key].items.includes(k)) st[key].items.push(k);
    });
    if (st[key].items.length >= 7) st[key].done = true;
  }
  return st[key];
}

function isPosGateMet(sub, lvl) {
  const key = `${sub}-${lvl}`;
  const cfg = POS_GATE_CONFIG[key];
  if (!cfg) return true; // Pos 6 (TTS) & Pos 7 (Kuis) memakai mekanisme sendiri

  // Jika Pos sudah pernah dituntaskan, tidak perlu terkunci lagi
  try {
    const lp = getLevelProgress();
    if (lp[sub] && Array.isArray(lp[sub].completed) && lp[sub].completed.includes(lvl)) return true;
  } catch (e) { }

  const st = _loadPosGateState();
  const entry = _getPosGateEntry(st, key);
  if (entry.done) return true;

  if (cfg.type === 'interactive') {
    return entry.items.length >= cfg.targetCount;
  }
  if (cfg.type === 'timer') {
    return entry.elapsed >= cfg.waitSeconds;
  }
  if (cfg.type === 'video_timer') {
    return entry.videoStarted && entry.elapsed >= cfg.waitSeconds;
  }
  return true;
}

function _formatGateTimer(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function _getPosGateHint(sub, lvl) {
  const key = `${sub}-${lvl}`;
  const cfg = POS_GATE_CONFIG[key];
  if (!cfg) return '';
  const st = _loadPosGateState();
  const entry = _getPosGateEntry(st, key);

  if (cfg.type === 'interactive') {
    if (cfg.targetCount > 1) {
      return `${cfg.label} (${Math.min(entry.items.length, cfg.targetCount)}/${cfg.targetCount})`;
    }
    return cfg.label;
  }
  if (cfg.type === 'timer') {
    const rem = Math.max(0, cfg.waitSeconds - entry.elapsed);
    return `${cfg.labelTimer} (${_formatGateTimer(rem)})`;
  }
  if (cfg.type === 'video_timer') {
    if (!entry.videoStarted) return cfg.labelWaitClick;
    const rem = Math.max(0, cfg.waitSeconds - entry.elapsed);
    return `${cfg.labelTimer} (${_formatGateTimer(rem)})`;
  }
  return '';
}

function recordPosActivity(sub, lvl, itemId) {
  const key = `${sub}-${lvl}`;
  const cfg = POS_GATE_CONFIG[key];
  if (!cfg) return;

  const wasMet = isPosGateMet(sub, lvl);
  const st = _loadPosGateState();
  const entry = _getPosGateEntry(st, key);

  if (cfg.type === 'video_timer' && itemId === 'video_play') {
    entry.videoStarted = true;
  } else if (cfg.type === 'interactive') {
    if (itemId && !entry.items.includes(itemId)) {
      entry.items.push(itemId);
    }
    if (entry.items.length >= cfg.targetCount) {
      entry.done = true;
    }
  }

  _savePosGateState(st);
  refreshPosGateButton(sub, lvl);

  if (!wasMet && isPosGateMet(sub, lvl)) {
    playNotif();
  }
}

function showPosGateBlockedToast(sub, lvl) {
  const toast = document.getElementById('level-locked-toast');
  const textEl = document.getElementById('level-locked-toast-text');
  if (!toast) return;
  const hint = _getPosGateHint(sub, lvl) || 'Selesaikan aktivitas di pos ini terlebih dahulu, ya.';
  if (textEl) textEl.textContent = hint;
  toast.style.display = 'flex';
  if (_lockedToastTimer) clearTimeout(_lockedToastTimer);
  _lockedToastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 3000);
}

function refreshPosGateButton(sub, lvl) {
  const btn = document.getElementById(`btn-advance-${sub}-${lvl}`);
  if (!btn) return;
  const textSpan = btn.querySelector('.mt-btn-text');
  const arrSpan = btn.querySelector('.mt-btn-arr');
  if (textSpan && !btn.dataset.origText) {
    btn.dataset.origText = textSpan.textContent.replace(/^✓\s*/, '');
  }
  if (arrSpan && !btn.dataset.origArr) {
    btn.dataset.origArr = arrSpan.innerHTML;
  }

  const met = isPosGateMet(sub, lvl);
  const lp = getLevelProgress();
  const isCompleted = lp[sub] && Array.isArray(lp[sub].completed) && lp[sub].completed.includes(lvl);

  if (met || isCompleted) {
    btn.classList.remove('gate-locked');
    if (textSpan && btn.dataset.origText) {
      textSpan.textContent = isCompleted ? ('✓ ' + btn.dataset.origText) : btn.dataset.origText;
    }
    if (arrSpan && btn.dataset.origArr) {
      arrSpan.innerHTML = btn.dataset.origArr;
    }
  } else {
    btn.classList.add('gate-locked');
    if (textSpan) textSpan.textContent = _getPosGateHint(sub, lvl);
    if (arrSpan) arrSpan.textContent = 'Terkunci';
  }
}

function refreshPosGateUI(sub, subProg) {
  for (let lvl = 1; lvl <= 5; lvl++) {
    refreshPosGateButton(sub, lvl);
  }
}

function refreshAllPosGateButtons() {
  ['a', 'b', 'c'].forEach(sub => refreshPosGateUI(sub));
}

function completeAllPosGates() {
  const st = _loadPosGateState();
  Object.keys(POS_GATE_CONFIG).forEach(key => {
    const entry = _getPosGateEntry(st, key);
    entry.done = true;
    entry.videoStarted = true;
  });
  _savePosGateState(st);
  refreshAllPosGateButtons();
}

function resetPosGateDOM() {
  if (typeof stopMateriVideoA === 'function') stopMateriVideoA();
  document.querySelectorAll('.cek-kilat-btn').forEach(b => b.classList.remove('ck-correct', 'ck-wrong'));
  document.querySelectorAll('.cek-kilat-fb').forEach(el => {
    el.className = 'cek-kilat-fb';
    el.innerHTML = '';
  });
  document.querySelectorAll('.manfaat-chip.clickable-chip').forEach(c => c.classList.remove('active-chip'));
  const ceCards = document.querySelectorAll('#mt-lvl-b-4 .ce-card');
  ceCards.forEach((card, idx) => card.classList.toggle('ce-open', idx === 0));
  refreshAllPosGateButtons();
}

// Delegated listener untuk 4 Kartu Sebab-Akibat di Pos B4 (tanpa mengubah HTML)
document.addEventListener('click', (e) => {
  const card = e.target.closest('#mt-lvl-b-4 .ce-card');
  if (!card) return;
  const allCards = Array.from(document.querySelectorAll('#mt-lvl-b-4 .ce-card'));
  const idx = allCards.indexOf(card);
  if (idx >= 0) recordPosActivity('b', 4, 'ce_' + idx);
});

// Timer adaptif 1 detik: hanya menghitung mundur saat layar Materi & Pos terkait sedang aktif terbuka
setInterval(() => {
  const screenMateri = document.getElementById('screen-materi');
  if (!screenMateri || !screenMateri.classList.contains('active')) return;

  const sub = typeof getActiveMateriSub === 'function' ? getActiveMateriSub() : 'a';
  const lp = getLevelProgress();
  const subProg = lp[sub] || { unlocked: 1, completed: [] };

  let changed = false;
  const st = _loadPosGateState();

  for (let lvl = 1; lvl <= 5; lvl++) {
    if (lvl > subProg.unlocked || subProg.completed.includes(lvl)) continue;
    const key = `${sub}-${lvl}`;
    const cfg = POS_GATE_CONFIG[key];
    if (!cfg || (cfg.type !== 'timer' && cfg.type !== 'video_timer')) continue;

    const entry = _getPosGateEntry(st, key);
    if (entry.done) continue;
    if (cfg.type === 'video_timer' && !entry.videoStarted) continue;

    // Untuk timer baca biasa, pastikan pos sedang berada di area layar (atau pos aktif saat ini)
    if (cfg.type === 'timer') {
      const secEl = document.getElementById(`mt-lvl-${sub}-${lvl}`);
      if (secEl) {
        const r = secEl.getBoundingClientRect();
        const inView = r.bottom > 80 && r.top < window.innerHeight - 60;
        if (!inView) continue;
      }
    }

    entry.elapsed = (entry.elapsed || 0) + 1;
    changed = true;
    if (entry.elapsed >= cfg.waitSeconds) {
      entry.done = true;
      _savePosGateState(st);
      refreshPosGateButton(sub, lvl);
      playNotif();
    } else {
      _savePosGateState(st);
      refreshPosGateButton(sub, lvl);
    }
  }
}, 1000);

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(refreshAllPosGateButtons, 200);
});


/* ============================================================
   EXAM FOCUS GUARD – ANTI KELUAR TAB & JENDELA MENGAMBANG (10 DETIK)
============================================================ */
let _examGuardActive = false;
let _examPenaltyActive = false;
let _examPenaltyWaitingReturn = false;
let _examPenaltyRemaining = 0;
let _examPenaltyInterval = null;
let _examBlurTimer = null;
let _examViolationCount = 0;
let _examLastTriggerAt = 0;

function _isExamScreenVisible() {
  const evCbt = document.getElementById('ev-cbt');
  const screenKuis = document.getElementById('screen-kuis');
  const inEvaluasi = !!(screenKuis && screenKuis.classList.contains('active') && evCbt && evCbt.style.display !== 'none');

  const screenKuisSub = document.getElementById('screen-kuis-sub');
  const ksHasil = document.getElementById('ks-result-area');
  const inKuisSub = !!(screenKuisSub && screenKuisSub.classList.contains('active') && (!ksHasil || ksHasil.style.display === 'none'));

  return inEvaluasi || inKuisSub;
}

function setExamFocusGuard(active) {
  _examGuardActive = !!active;
  if (!active) {
    _examViolationCount = 0;
    _stopExamPenalty();
  }
}

function _stopExamPenalty() {
  _examPenaltyActive = false;
  _examPenaltyWaitingReturn = false;
  _examPenaltyRemaining = 0;
  if (_examPenaltyInterval) {
    clearInterval(_examPenaltyInterval);
    _examPenaltyInterval = null;
  }
  if (_examBlurTimer) {
    clearTimeout(_examBlurTimer);
    _examBlurTimer = null;
  }
  const ovl = document.getElementById('exam-focus-penalty-overlay');
  if (ovl) ovl.style.display = 'none';
}

function _startExamPenaltyCountdown() {
  if (!_examPenaltyActive || _examPenaltyInterval) return;
  _examPenaltyWaitingReturn = false;
  const numEl = document.getElementById('efp-countdown-num');
  if (numEl) numEl.textContent = String(_examPenaltyRemaining);

  _examPenaltyInterval = setInterval(() => {
    // Jika murid kembali keluar tab/jendela saat sedang hukuman, jeda hitungan sampai kembali fokus
    if (document.hidden || !document.hasFocus()) return;
    if (!_examGuardActive || !_isExamScreenVisible()) {
      _stopExamPenalty();
      return;
    }

    _examPenaltyRemaining--;
    if (numEl) numEl.textContent = String(Math.max(0, _examPenaltyRemaining));

    if (_examPenaltyRemaining <= 0) {
      _stopExamPenalty();
      playNotif();
    }
  }, 1000);
}

function triggerExamFocusPenalty() {
  if (!_examGuardActive || !_isExamScreenVisible()) return;
  if (typeof isDevModeActive === 'function' && isDevModeActive()) return;

  const now = Date.now();
  // Debounce 1,2 detik agar visibilitychange + blur dalam 1 kejadian tidak terhitung 2 kali
  if (now - _examLastTriggerAt < 1200) return;
  _examLastTriggerAt = now;

  if (!_examPenaltyActive) {
    _examViolationCount++;
  }
  _examPenaltyActive = true;
  _examPenaltyRemaining = 10;
  if (_examPenaltyInterval) {
    clearInterval(_examPenaltyInterval);
    _examPenaltyInterval = null;
  }

  const ovl = document.getElementById('exam-focus-penalty-overlay');
  const badgeEl = document.getElementById('efp-badge');
  const numEl = document.getElementById('efp-countdown-num');
  if (badgeEl) badgeEl.textContent = `Peringatan ke-${_examViolationCount}`;
  if (numEl) numEl.textContent = '10';
  if (ovl) ovl.style.display = 'flex';
  playSalah();

  // Hitungan mundur 10 detik baru dimulai ketika murid kembali ke layar ujian
  if (document.hidden || !document.hasFocus()) {
    _examPenaltyWaitingReturn = true;
  } else {
    _startExamPenaltyCountdown();
  }
}

document.addEventListener('visibilitychange', () => {
  if (!_examGuardActive || !_isExamScreenVisible()) return;
  if (typeof isDevModeActive === 'function' && isDevModeActive()) return;

  if (document.hidden) {
    triggerExamFocusPenalty();
  } else if (_examPenaltyActive && _examPenaltyWaitingReturn) {
    _startExamPenaltyCountdown();
  }
});

window.addEventListener('blur', () => {
  if (!_examGuardActive || !_isExamScreenVisible()) return;
  if (typeof isDevModeActive === 'function' && isDevModeActive()) return;

  // Jeda toleransi 400 ms untuk menghindari false positive (misal klik tombol fullscreen)
  if (_examBlurTimer) clearTimeout(_examBlurTimer);
  _examBlurTimer = setTimeout(() => {
    if (!_examGuardActive || !_isExamScreenVisible()) return;
    if (typeof isDevModeActive === 'function' && isDevModeActive()) return;
    if (!document.hasFocus() || document.hidden) {
      triggerExamFocusPenalty();
    }
  }, 400);
});

window.addEventListener('focus', () => {
  if (_examBlurTimer) {
    clearTimeout(_examBlurTimer);
    _examBlurTimer = null;
  }
  if (_examPenaltyActive && _examPenaltyWaitingReturn && !document.hidden) {
    _startExamPenaltyCountdown();
  }
});

/* ============================================================
   SMART STICKY NAVIGASI POS DI MODE MOBILE (HIDE ON SCROLL DOWN, REVEAL ON UP)
============================================================ */
function syncMobilePosStickyOffset() {
  const sidebar = document.getElementById('mt-sidebar');
  const tabWrap = document.querySelector('#screen-materi .mt-tab-wrap');
  if (!sidebar) return;
  sidebar.classList.remove('pos-nav-hidden');
  if (tabWrap && window.innerWidth <= 900) {
    const h = tabWrap.offsetHeight || 110;
    sidebar.style.setProperty('--mt-tab-h', (h + 4) + 'px');
  } else {
    sidebar.style.removeProperty('--mt-tab-h');
  }
}

(function initMobilePosSmartSticky() {
  let _lastScrollY = window.scrollY || 0;
  let _ticking = false;

  window.addEventListener('resize', syncMobilePosStickyOffset, { passive: true });

  window.addEventListener('scroll', () => {
    if (_ticking) return;
    _ticking = true;
    requestAnimationFrame(() => {
      _ticking = false;
      const curY = window.scrollY || 0;
      const sidebar = document.getElementById('mt-sidebar');
      const materiScreen = document.getElementById('screen-materi');
      if (!sidebar || !materiScreen || !materiScreen.classList.contains('active') || window.innerWidth > 900) {
        if (sidebar) sidebar.classList.remove('pos-nav-hidden');
        _lastScrollY = curY;
        return;
      }

      if (curY <= 120) {
        sidebar.classList.remove('pos-nav-hidden');
      } else if (curY - _lastScrollY > 6) {
        sidebar.classList.add('pos-nav-hidden');
      } else if (_lastScrollY - curY > 4) {
        syncMobilePosStickyOffset();
      }
      _lastScrollY = curY;
    });
  }, { passive: true });
})();
