// Sinkronisasi hybrid (LocalStorage + Supabase): mode mandiri memakai localStorage, mode kelas sinkron ke Dasbor Guru.
(function () {
  const SUPABASE_URL = 'https://gcwfmvmowrkfpnjmxhdt.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_7l_LZk897Km2oQYeFo8QTw_0Y2Cn_sn';

  const CLOUD_KEYS = {
    UID: 'gmt_student_uid',
    CLASS_CODE: 'gmt_class_code',
    CLASS_META: 'gmt_class_meta',
    ABSEN: 'gmt_student_absen',
    LAST_SYNC: 'gmt_last_sync',
    FOCUS_WARN: 'gmt_eval_focus_warnings',
    PENDING: 'gmt_cloud_pending'
  };

  const SYNC_TRIGGER_KEYS = new Set([
    'gmt_nama',
    'gmt_sertif_owner',
    'gmt_mga_done',
    'gmt_mgb_done',
    'gmt_mgc_done',
    'gmt_kuisa_pct',
    'gmt_kuisb_pct',
    'gmt_kuisc_pct',
    'gmt_pulau',
    'gmt_kuis_akhir_pct',
    'gmt_level_progress',
    'gmt_kuis_sub_history',
    'gmt_tts_progress'
  ]);

  let _syncTimer = null;
  let _isSyncing = false;

  function safeGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }

  function safeSet(k, v) {
    try { localStorage.setItem(k, String(v)); } catch (e) { }
  }

  function safeDel(k) {
    try { localStorage.removeItem(k); } catch (e) { }
  }

  function getOrCreateStudentUid() {
    let uid = safeGet(CLOUD_KEYS.UID);
    if (!uid) {
      const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      uid = 'stu_' + rand;
      safeSet(CLOUD_KEYS.UID, uid);
    }
    return uid;
  }

  function getClassCode() {
    return (safeGet(CLOUD_KEYS.CLASS_CODE) || '').trim().toUpperCase();
  }

  function getClassMeta() {
    try {
      const raw = safeGet(CLOUD_KEYS.CLASS_META);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function getAbsen() {
    return (safeGet(CLOUD_KEYS.ABSEN) || '').trim();
  }

  function parseIntOrNull(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = parseInt(val, 10);
    return Number.isFinite(n) ? n : null;
  }

  function collectProgressPayload() {
    const nama = (safeGet('gmt_sertif_owner') || safeGet('gmt_nama') || 'Murid').trim();
    const absen = getAbsen();

    let levelProg = { a: 0, b: 0, c: 0 };
    try {
      const rawLv = JSON.parse(safeGet('gmt_level_progress') || '{}');
      const countPos = (entry) => {
        if (!entry) return 0;
        if (Array.isArray(entry)) return entry.length;
        if (typeof entry === 'object' && Array.isArray(entry.completed)) return entry.completed.length;
        return parseInt(entry, 10) || 0;
      };
      levelProg.a = countPos(rawLv.a);
      levelProg.b = countPos(rawLv.b);
      levelProg.c = countPos(rawLv.c);
    } catch (e) { }

    const kuisA = parseIntOrNull(safeGet('gmt_kuisa_pct'));
    const kuisB = parseIntOrNull(safeGet('gmt_kuisb_pct'));
    const kuisC = parseIntOrNull(safeGet('gmt_kuisc_pct'));
    const evalScore = parseIntOrNull(safeGet('gmt_kuis_akhir_pct'));

    let islandsCount = 0;
    try {
      const arr = JSON.parse(safeGet('gmt_pulau') || '[]');
      islandsCount = Array.isArray(arr) ? arr.length : 0;
    } catch (e) { }

    const mgaDone = safeGet('gmt_mga_done') === '1';
    const mgbDone = safeGet('gmt_mgb_done') === '1';
    const mgcDone = safeGet('gmt_mgc_done') === '1';
    const minigameDone = mgaDone || mgbDone || mgcDone;

    // Hitung total progress % (14 misi: 3 TTS + 3 Kuis Sub + 7 Pulau + 1 Evaluasi Akhir >= 80)
    let doneCount = 0;
    if (mgaDone) doneCount++;
    if (mgbDone) doneCount++;
    if (mgcDone) doneCount++;
    if (kuisA !== null && kuisA >= 80) doneCount++;
    if (kuisB !== null && kuisB >= 80) doneCount++;
    if (kuisC !== null && kuisC >= 80) doneCount++;
    doneCount += Math.min(7, islandsCount);
    const evalPassed = evalScore !== null && evalScore >= 80;
    if (evalPassed) doneCount++;
    const progressPct = Math.round((doneCount / 14) * 100);

    const evalCorrect = evalScore !== null ? Math.round((evalScore / 100) * 20) : null;
    const evalTotal = evalScore !== null ? 20 : null;
    const focusWarn = parseInt(safeGet(CLOUD_KEYS.FOCUS_WARN) || '0', 10) || 0;
    const certUnlocked = !!safeGet('gmt_sertif_owner') || progressPct >= 100;

    return {
      p_class_code: getClassCode(),
      p_student_uid: getOrCreateStudentUid(),
      p_student_name: nama,
      p_absen: absen,
      p_progress_pct: progressPct,
      p_materi_a_pos: Math.min(7, Math.max(0, levelProg.a)),
      p_materi_b_pos: Math.min(7, Math.max(0, levelProg.b)),
      p_materi_c_pos: Math.min(7, Math.max(0, levelProg.c)),
      p_kuis_a_score: kuisA,
      p_kuis_b_score: kuisB,
      p_kuis_c_score: kuisC,
      p_eval_score: evalScore,
      p_eval_correct: evalCorrect,
      p_eval_total: evalTotal,
      p_eval_focus_warnings: focusWarn,
      p_islands_count: Math.min(7, Math.max(0, islandsCount)),
      p_minigame_done: minigameDone,
      p_cert_unlocked: certUnlocked
    };
  }

  async function rpcCall(fnName, body, opts) {
    const timeoutMs = (opts && opts.timeoutMs) || 0;
    let controller = null;
    let timer = null;
    if (timeoutMs > 0 && typeof AbortController === 'function') {
      controller = new AbortController();
      timer = setTimeout(() => controller.abort(), timeoutMs);
    }
    try {
      const res = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fnName, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY
        },
        body: JSON.stringify(body),
        signal: controller ? controller.signal : undefined
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
      if (!res.ok) {
        const err = new Error((data && data.message) || ('HTTP ' + res.status));
        err.status = res.status;
        throw err;
      }
      return data;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const timeoutErr = new Error('Permintaan ke server melebihi batas waktu.');
        timeoutErr.isNetwork = true;
        throw timeoutErr;
      }
      if (!err || typeof err.status !== 'number') {
        const netErr = err instanceof Error ? err : new Error(String(err || 'Gagal terhubung'));
        netErr.isNetwork = true;
        throw netErr;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function gradeQuiz(quizType, answersMap, opts) {
    const timeExpired = !!(opts && opts.timeExpired);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        ok: false,
        offline: true,
        error: 'Kamu sedang offline. Penilaian kuis membutuhkan koneksi internet, tetapi jawabanmu sudah tersimpan aman di perangkat. Sambungkan internet lalu kirim ulang.'
      };
    }
    try {
      const data = await rpcCall('grade_quiz_submission', {
        p_quiz_type: quizType,
        p_answers: answersMap || {},
        p_time_expired: timeExpired
      }, { timeoutMs: 15000 });
      if (!data || data.ok !== true || !data.results || typeof data.results !== 'object') {
        return {
          ok: false,
          offline: false,
          error: (data && data.error) || 'Server penilaian mengembalikan data yang tidak valid. Coba kirim ulang sebentar lagi.'
        };
      }
      return data;
    } catch (err) {
      const isNet = !!(err && err.isNetwork);
      return {
        ok: false,
        offline: isNet,
        error: isNet
          ? 'Tidak dapat terhubung ke server penilaian. Periksa koneksi internetmu lalu kirim ulang. Jawabanmu tetap tersimpan aman.'
          : 'Gagal menilai jawaban di server (' + ((err && err.message) || 'kesalahan tak terduga') + '). Silakan coba lagi.'
      };
    }
  }

  async function lookupClass(code) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return { ok: false, error: 'Masukkan kode kelas terlebih dahulu.' };
    try {
      const rows = await rpcCall('lookup_class_by_code', { p_code: clean });
      if (Array.isArray(rows) && rows.length > 0) {
        return { ok: true, data: rows[0] };
      }
      return { ok: false, error: 'Kode kelas tidak ditemukan atau sudah ditutup guru.' };
    } catch (err) {
      return { ok: false, error: 'Tidak dapat terhubung ke server. Periksa koneksi internetmu.' };
    }
  }

  async function syncNow() {
    const code = getClassCode();
    if (!code) return { ok: false, skipped: true };
    if (_isSyncing) {
      safeSet(CLOUD_KEYS.PENDING, '1');
      return { ok: false, queued: true };
    }
    _isSyncing = true;
    try {
      const payload = collectProgressPayload();
      const res = await rpcCall('sync_student_progress', payload);
      if (res && res.ok) {
        safeSet(CLOUD_KEYS.LAST_SYNC, new Date().toISOString());
        safeDel(CLOUD_KEYS.PENDING);
        updateClassUI();
        return { ok: true };
      }
      return { ok: false, error: (res && res.error) || 'Sinkronisasi gagal.' };
    } catch (err) {
      safeSet(CLOUD_KEYS.PENDING, '1');
      updateClassUI('offline');
      return { ok: false, error: err.message };
    } finally {
      _isSyncing = false;
      if (safeGet(CLOUD_KEYS.PENDING) === '1' && navigator.onLine) {
        safeDel(CLOUD_KEYS.PENDING);
        setTimeout(() => syncNow(), 1500);
      }
    }
  }

  function scheduleSync(changedKey) {
    if (!getClassCode()) return;
    if (changedKey && !SYNC_TRIGGER_KEYS.has(changedKey)) return;
    if (_syncTimer) clearTimeout(_syncTimer);
    _syncTimer = setTimeout(() => { syncNow(); }, 450);
  }

  async function joinClass(code, absen) {
    const res = await lookupClass(code);
    if (!res.ok) return res;
    safeSet(CLOUD_KEYS.CLASS_CODE, res.data.class_code);
    safeSet(CLOUD_KEYS.CLASS_META, JSON.stringify(res.data));
    if (typeof absen === 'string') {
      safeSet(CLOUD_KEYS.ABSEN, absen.trim());
    }
    updateClassUI();
    await syncNow();
    return { ok: true, data: res.data };
  }

  function leaveClass() {
    safeDel(CLOUD_KEYS.CLASS_CODE);
    safeDel(CLOUD_KEYS.CLASS_META);
    safeDel(CLOUD_KEYS.PENDING);
    updateClassUI();
  }

  function recordFocusWarning() {
    const cur = parseInt(safeGet(CLOUD_KEYS.FOCUS_WARN) || '0', 10) || 0;
    safeSet(CLOUD_KEYS.FOCUS_WARN, String(cur + 1));
    scheduleSync();
  }

  function formatLastSync() {
    const iso = safeGet(CLOUD_KEYS.LAST_SYNC);
    if (!iso) return 'Belum tersinkron';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Tersinkron';
    }
  }

  function updateClassUI(stateOverride) {
    const code = getClassCode();
    const meta = getClassMeta();

    // Update badge di Menu Utama
    const menuBtn = document.getElementById('menu-kelas-btn');
    const menuLabel = document.getElementById('menu-kelas-label');
    if (menuBtn && menuLabel) {
      if (code && meta) {
        menuBtn.classList.add('connected');
        menuLabel.textContent = meta.class_name || code;
      } else {
        menuBtn.classList.remove('connected');
        menuLabel.textContent = 'Gabung Kelas';
      }
    }

    // Update kartu di Pengaturan
    const statusBox = document.getElementById('cfg-kelas-status');
    const joinForm = document.getElementById('cfg-kelas-form');
    const activeBox = document.getElementById('cfg-kelas-active');
    if (statusBox && joinForm && activeBox) {
      if (code && meta) {
        joinForm.style.display = 'none';
        activeBox.style.display = 'block';
        const syncText = stateOverride === 'offline'
          ? 'Menunggu sinyal (tersimpan lokal)'
          : 'Tersinkron pukul ' + formatLastSync();
        statusBox.innerHTML =
          '<div><strong>' + escapeHtml(meta.class_name || code) + '</strong>' +
          (meta.school_name ? ' - ' + escapeHtml(meta.school_name) : '') + '</div>' +
          '<div style="font-size:12px;color:#455A64;margin-top:2px;">Kode: <b>' + escapeHtml(code) + '</b>' +
          (meta.teacher_name ? ' | Guru: ' + escapeHtml(meta.teacher_name) : '') +
          (getAbsen() ? ' | Absen: ' + escapeHtml(getAbsen()) : '') + '</div>' +
          '<div style="font-size:11px;color:#2E7D32;font-weight:800;margin-top:4px;">' + escapeHtml(syncText) + '</div>';
      } else {
        joinForm.style.display = 'block';
        activeBox.style.display = 'none';
      }
    }
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Modal Gabung Kelas
  function openModalKelas() {
    const modal = document.getElementById('modal-kelas');
    if (!modal) return;
    const inpCode = document.getElementById('modal-kelas-code');
    const inpAbsen = document.getElementById('modal-kelas-absen');
    const fb = document.getElementById('modal-kelas-fb');
    const activeInfo = document.getElementById('modal-kelas-active-info');
    const formWrap = document.getElementById('modal-kelas-form-wrap');
    const code = getClassCode();
    const meta = getClassMeta();

    if (fb) { fb.style.display = 'none'; fb.textContent = ''; }
    if (code && meta && activeInfo && formWrap) {
      formWrap.style.display = 'none';
      activeInfo.style.display = 'block';
      activeInfo.innerHTML =
        '<div class="mk-connected-box">' +
        '<div class="mk-connected-title">Terhubung ke Kelas</div>' +
        '<div class="mk-connected-name">' + escapeHtml(meta.class_name || code) + '</div>' +
        (meta.school_name ? '<div class="mk-connected-sub">' + escapeHtml(meta.school_name) + '</div>' : '') +
        '<div class="mk-connected-meta">Kode: <b>' + escapeHtml(code) + '</b>' +
        (meta.teacher_name ? ' | Guru: ' + escapeHtml(meta.teacher_name) : '') +
        (getAbsen() ? ' | No. Absen: ' + escapeHtml(getAbsen()) : '') + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
        '<button type="button" class="btn-modal-ok" onclick="GeoCloud.syncNow().then(() => GeoCloud.closeModalKelas())">Sinkronkan Sekarang</button>' +
        '<button type="button" class="btn-modal-cancel" onclick="GeoCloud.handleLeaveFromModal()">Keluar dari Kelas</button>' +
        '</div>';
    } else {
      if (formWrap) formWrap.style.display = 'block';
      if (activeInfo) activeInfo.style.display = 'none';
      if (inpCode) inpCode.value = '';
      if (inpAbsen) inpAbsen.value = getAbsen();
    }
    modal.style.display = 'flex';
    if (!code && inpCode) setTimeout(() => inpCode.focus(), 100);
  }

  function closeModalKelas() {
    const modal = document.getElementById('modal-kelas');
    if (modal) modal.style.display = 'none';
  }

  async function handleJoinFromModal() {
    const inpCode = document.getElementById('modal-kelas-code');
    const inpAbsen = document.getElementById('modal-kelas-absen');
    const fb = document.getElementById('modal-kelas-fb');
    const btn = document.getElementById('modal-kelas-submit');
    if (!inpCode || !fb) return;

    const code = inpCode.value.trim().toUpperCase();
    const absen = inpAbsen ? inpAbsen.value.trim() : '';
    if (!code) {
      fb.style.display = 'block';
      fb.className = 'mk-fb err';
      fb.textContent = 'Masukkan kode kelas dari gurumu terlebih dahulu.';
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Memeriksa kode...'; }
    const res = await joinClass(code, absen);
    if (btn) { btn.disabled = false; btn.textContent = 'Gabung kelas'; }

    if (res.ok) {
      fb.style.display = 'block';
      fb.className = 'mk-fb ok';
      fb.textContent = 'Berhasil bergabung ke ' + (res.data.class_name || code) + '. Progresmu otomatis tersinkron.';
      setTimeout(() => closeModalKelas(), 1100);
    } else {
      fb.style.display = 'block';
      fb.className = 'mk-fb err';
      fb.textContent = res.error || 'Gagal bergabung ke kelas.';
    }
  }

  function handleLeaveFromModal() {
    leaveClass();
    openModalKelas();
  }

  async function handleJoinFromSettings() {
    const inpCode = document.getElementById('cfg-kelas-code');
    const inpAbsen = document.getElementById('cfg-kelas-absen');
    const fb = document.getElementById('cfg-kelas-fb');
    if (!inpCode || !fb) return;

    const code = inpCode.value.trim().toUpperCase();
    const absen = inpAbsen ? inpAbsen.value.trim() : '';
    fb.style.display = 'block';
    fb.className = 'mk-fb';
    fb.textContent = 'Memeriksa kode kelas...';

    const res = await joinClass(code, absen);
    if (res.ok) {
      fb.className = 'mk-fb ok';
      fb.textContent = 'Berhasil terhubung ke ' + (res.data.class_name || code) + '.';
      inpCode.value = '';
    } else {
      fb.className = 'mk-fb err';
      fb.textContent = res.error || 'Kode kelas tidak ditemukan.';
    }
  }

  window.addEventListener('online', () => {
    if (getClassCode()) syncNow();
  });

  document.addEventListener('DOMContentLoaded', () => {
    updateClassUI();
    if (getClassCode() && navigator.onLine) {
      setTimeout(() => syncNow(), 1500);
    }
  });

  window.geoCloudScheduleSync = scheduleSync;
  window.GeoCloud = {
    SUPABASE_URL,
    SUPABASE_KEY,
    getClassCode,
    getClassMeta,
    lookupClass,
    joinClass,
    leaveClass,
    syncNow,
    scheduleSync,
    gradeQuiz,
    recordFocusWarning,
    updateClassUI,
    openModalKelas,
    closeModalKelas,
    handleJoinFromModal,
    handleLeaveFromModal,
    handleJoinFromSettings
  };
})();
