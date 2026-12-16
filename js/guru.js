// Logika Dasbor Guru GeoMapTara (Supabase Auth dan Database).
const SUPABASE_URL = 'https://gcwfmvmowrkfpnjmxhdt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_7l_LZk897Km2oQYeFo8QTw_0Y2Cn_sn';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let authMode = 'login';
let currentUser = null;
let myClasses = [];
let activeClass = null;
let activeStudents = [];

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showAuthFeedback(msg, type) {
  const el = document.getElementById('auth-feedback');
  if (!el) return;
  el.style.display = 'block';
  el.className = 'feedback-box ' + (type || '');
  el.textContent = msg;
}

function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-register').classList.toggle('active', mode === 'register');
  document.getElementById('fg-teacher-name').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('auth-submit-btn').textContent =
    mode === 'register' ? 'Daftar Akun Guru' : 'Masuk ke Dasbor';
  const fb = document.getElementById('auth-feedback');
  if (fb) fb.style.display = 'none';
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const teacherName = document.getElementById('auth-name').value.trim();
  const btn = document.getElementById('auth-submit-btn');

  btn.disabled = true;
  btn.textContent = 'Memproses...';

  try {
    if (authMode === 'register') {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + '/guru.html',
          data: { full_name: teacherName || email.split('@')[0] }
        }
      });
      if (error) throw error;
      if (data.session) {
        await enterDashboard(data.user);
      } else {
        showAuthFeedback('Pendaftaran berhasil. Silakan cek kotak masuk email Anda untuk konfirmasi akun, lalu login.', 'ok');
      }
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await enterDashboard(data.user);
    }
  } catch (err) {
    showAuthFeedback(err.message || 'Gagal autentikasi. Periksa kembali email dan kata sandi.', 'err');
  } finally {
    btn.disabled = false;
    btn.textContent = authMode === 'register' ? 'Daftar Akun Guru' : 'Masuk ke Dasbor';
  }
}

async function handleLogout() {
  await sb.auth.signOut();
  currentUser = null;
  myClasses = [];
  activeClass = null;
  activeStudents = [];
  document.getElementById('guru-app-screen').style.display = 'none';
  document.getElementById('guru-auth-screen').style.display = 'flex';
}

async function enterDashboard(user) {
  currentUser = user;
  document.getElementById('guru-auth-screen').style.display = 'none';
  document.getElementById('guru-app-screen').style.display = 'block';
  const displayName = (user.user_metadata && user.user_metadata.full_name) || user.email;
  document.getElementById('topbar-teacher-info').textContent = displayName + ' (' + user.email + ')';
  await loadMyClasses();
}

async function loadMyClasses() {
  const listEl = document.getElementById('class-list');
  listEl.innerHTML = '<div class="empty-state state-loading" role="status">Memuat daftar kelas...</div>';

  const { data, error } = await sb
    .from('classes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    listEl.innerHTML = '<div class="empty-state state-error" role="alert">Gagal memuat kelas: ' + escapeHtml(error.message) +
      '<div><button type="button" class="state-retry-btn" onclick="loadMyClasses()">Coba Lagi</button></div></div>';
    return;
  }

  myClasses = data || [];
  renderClassList();

  if (myClasses.length > 0) {
    const stillExists = activeClass && myClasses.find(c => c.id === activeClass.id);
    await selectClass(stillExists ? stillExists.id : myClasses[0].id);
  } else {
    activeClass = null;
    document.getElementById('no-class-selected').style.display = 'block';
    document.getElementById('class-detail-view').style.display = 'none';
  }
}

function renderClassList() {
  const listEl = document.getElementById('class-list');
  if (!myClasses.length) {
    listEl.innerHTML = '<div class="empty-state">Belum ada kelas. Klik "+ Buat Kelas" untuk memulai.</div>';
    return;
  }

  listEl.innerHTML = myClasses.map(c => {
    const isActive = activeClass && activeClass.id === c.id;
    return (
      '<div class="class-item ' + (isActive ? 'active' : '') + '" onclick="selectClass(\'' + c.id + '\')">' +
      '<div class="class-item-top">' +
      '<span class="class-item-name">' + escapeHtml(c.class_name) + '</span>' +
      '<span class="class-item-code">' + escapeHtml(c.class_code) + '</span>' +
      '</div>' +
      (c.school_name ? '<div class="class-item-school">' + escapeHtml(c.school_name) + '</div>' : '') +
      '<div class="class-item-actions">' +
      '<button type="button" class="btn-del-class" onclick="event.stopPropagation(); deleteClass(\'' + c.id + '\', \'' + escapeHtml(c.class_name) + '\')">Hapus</button>' +
      '</div>' +
      '</div>'
    );
  }).join('');
}

async function selectClass(classId) {
  const found = myClasses.find(c => c.id === classId);
  if (!found) return;
  activeClass = found;
  renderClassList();

  document.getElementById('no-class-selected').style.display = 'none';
  document.getElementById('class-detail-view').style.display = 'block';
  document.getElementById('active-class-title').textContent = found.class_name;
  document.getElementById('active-class-sub').textContent =
    (found.school_name || 'GeoMapTara IPAS Kelas 5') + ' | Guru: ' + (found.teacher_name || currentUser.email);
  document.getElementById('active-class-code').textContent = found.class_code;

  await loadStudentsForActiveClass();
}

async function loadStudentsForActiveClass() {
  if (!activeClass) return;
  const tbody = document.getElementById('student-table-body');
  tbody.innerHTML = '<tr><td colspan="12" class="table-empty state-loading" role="status">Memuat data murid...</td></tr>';

  const { data, error } = await sb
    .from('student_progress')
    .select('*')
    .eq('class_id', activeClass.id)
    .order('updated_at', { ascending: false });

  if (error) {
    tbody.innerHTML = '<tr><td colspan="12" class="table-empty state-error" role="alert">Gagal memuat data: ' + escapeHtml(error.message) +
      '<div><button type="button" class="state-retry-btn" onclick="loadStudentsForActiveClass()">Coba Lagi</button></div></td></tr>';
    return;
  }

  activeStudents = data || [];
  renderStats();
  renderStudentTable();
}

function renderStats() {
  const total = activeStudents.length;
  document.getElementById('stat-total-students').textContent = String(total);

  if (total === 0) {
    document.getElementById('stat-avg-progress').textContent = '0%';
    document.getElementById('stat-avg-eval').textContent = '-';
    document.getElementById('stat-passed').textContent = '0';
    return;
  }

  const avgProg = Math.round(activeStudents.reduce((s, x) => s + (x.progress_pct || 0), 0) / total);
  document.getElementById('stat-avg-progress').textContent = avgProg + '%';

  const evalRows = activeStudents.filter(x => x.eval_score !== null && x.eval_score !== undefined);
  if (evalRows.length > 0) {
    const avgEval = Math.round(evalRows.reduce((s, x) => s + x.eval_score, 0) / evalRows.length);
    document.getElementById('stat-avg-eval').textContent = String(avgEval);
    const passed = evalRows.filter(x => x.eval_score >= 80).length;
    document.getElementById('stat-passed').textContent = String(passed);
  } else {
    document.getElementById('stat-avg-eval').textContent = '-';
    document.getElementById('stat-passed').textContent = '0';
  }
}

function renderScorePill(val) {
  if (val === null || val === undefined) return '<span class="score-pill none">-</span>';
  const cls = val >= 80 ? 'good' : (val >= 70 ? 'mid' : 'low');
  return '<span class="score-pill ' + cls + '">' + val + '</span>';
}

function formatDateTime(iso) {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '-';
  }
}

function renderStudentTable() {
  const tbody = document.getElementById('student-table-body');
  const q = (document.getElementById('student-search').value || '').trim().toLowerCase();

  const filtered = activeStudents.filter(s => {
    if (!q) return true;
    return (s.student_name || '').toLowerCase().includes(q) || (s.absen || '').toLowerCase().includes(q);
  });

  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="12" class="table-empty">' +
      (activeStudents.length ? 'Tidak ada murid yang cocok dengan pencarian.' : 'Belum ada murid yang bergabung ke kelas ini.') +
      '</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(s => {
    const pct = s.progress_pct || 0;
    const posStr = (s.materi_a_pos || 0) + '/7 | ' + (s.materi_b_pos || 0) + '/7 | ' + (s.materi_c_pos || 0) + '/7';
    return (
      '<tr>' +
      '<td>' + escapeHtml(s.absen || '-') + '</td>' +
      '<td><strong>' + escapeHtml(s.student_name) + '</strong></td>' +
      '<td><span class="prog-bar-mini"><span class="prog-bar-fill" style="width:' + pct + '%"></span></span>' + pct + '%</td>' +
      '<td>' + posStr + '</td>' +
      '<td>' + renderScorePill(s.kuis_a_score) + '</td>' +
      '<td>' + renderScorePill(s.kuis_b_score) + '</td>' +
      '<td>' + renderScorePill(s.kuis_c_score) + '</td>' +
      '<td>' + renderScorePill(s.eval_score) + '</td>' +
      '<td>' + (s.islands_count || 0) + '/7</td>' +
      '<td>' + (s.cert_unlocked ? '<span class="score-pill good">Terbuka</span>' : '<span class="score-pill none">Belum</span>') + '</td>' +
      '<td>' + formatDateTime(s.updated_at) + '</td>' +
      '<td><button type="button" class="btn-del-row" onclick="deleteStudentRow(\'' + s.id + '\', \'' + escapeHtml(s.student_name) + '\')">Hapus</button></td>' +
      '</tr>'
    );
  }).join('');
}

function generateClassCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'GMT';
  for (let i = 0; i < 3; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function openCreateClassModal() {
  document.getElementById('new-class-name').value = '';
  document.getElementById('new-school-name').value = '';
  document.getElementById('create-class-fb').style.display = 'none';
  document.getElementById('modal-create-class').style.display = 'flex';
  setTimeout(() => document.getElementById('new-class-name').focus(), 80);
}

function closeCreateClassModal() {
  document.getElementById('modal-create-class').style.display = 'none';
}

async function handleCreateClass(e) {
  e.preventDefault();
  const className = document.getElementById('new-class-name').value.trim();
  const schoolName = document.getElementById('new-school-name').value.trim();
  const fb = document.getElementById('create-class-fb');
  const btn = document.getElementById('btn-submit-class');
  if (!className || !currentUser) return;

  btn.disabled = true;
  btn.textContent = 'Membuat...';

  const teacherName = (currentUser.user_metadata && currentUser.user_metadata.full_name) || currentUser.email;
  const code = generateClassCode();

  const { data, error } = await sb
    .from('classes')
    .insert({
      teacher_id: currentUser.id,
      teacher_name: teacherName,
      class_name: className,
      school_name: schoolName,
      class_code: code,
      is_active: true
    })
    .select()
    .single();

  btn.disabled = false;
  btn.textContent = 'Buat Kelas';

  if (error) {
    fb.style.display = 'block';
    fb.className = 'feedback-box err';
    fb.textContent = 'Gagal membuat kelas: ' + error.message;
    return;
  }

  closeCreateClassModal();
  await loadMyClasses();
  if (data && data.id) await selectClass(data.id);
}

async function deleteClass(classId, className) {
  if (!confirm('Hapus kelas "' + className + '" beserta seluruh data nilai murid di dalamnya?')) return;
  const { error } = await sb.from('classes').delete().eq('id', classId);
  if (error) {
    alert('Gagal menghapus kelas: ' + error.message);
    return;
  }
  await loadMyClasses();
}

async function deleteStudentRow(rowId, studentName) {
  if (!confirm('Hapus data murid "' + studentName + '" dari kelas ini?')) return;
  const { error } = await sb.from('student_progress').delete().eq('id', rowId);
  if (error) {
    alert('Gagal menghapus data murid: ' + error.message);
    return;
  }
  await loadStudentsForActiveClass();
}

function copyActiveClassCode() {
  if (!activeClass) return;
  navigator.clipboard.writeText(activeClass.class_code).then(() => {
    const btn = document.getElementById('btn-copy-code');
    btn.textContent = 'Tersalin';
    setTimeout(() => { btn.textContent = 'Salin'; }, 1500);
  });
}

function exportStudentsExcel() {
  if (!activeClass || !activeStudents.length) {
    alert('Belum ada data murid untuk diunduh.');
    return;
  }

  const headers = [
    'No. Absen', 'Nama Murid', 'Progres (%)', 'Pos A', 'Pos B', 'Pos C',
    'Kuis A', 'Kuis B', 'Kuis C', 'Evaluasi Akhir', 'Pulau Dijelajahi', 'Sertifikat', 'Terakhir Sinkron'
  ];

  const dataRows = activeStudents.map(s => [
    s.absen || '-',
    s.student_name || '-',
    s.progress_pct || 0,
    (s.materi_a_pos || 0) + '/7',
    (s.materi_b_pos || 0) + '/7',
    (s.materi_c_pos || 0) + '/7',
    s.kuis_a_score !== null && s.kuis_a_score !== undefined ? s.kuis_a_score : '-',
    s.kuis_b_score !== null && s.kuis_b_score !== undefined ? s.kuis_b_score : '-',
    s.kuis_c_score !== null && s.kuis_c_score !== undefined ? s.kuis_c_score : '-',
    s.eval_score !== null && s.eval_score !== undefined ? s.eval_score : '-',
    (s.islands_count || 0) + '/7',
    s.cert_unlocked ? 'Terbuka' : 'Belum',
    formatDateTime(s.updated_at)
  ]);

  const safeFileBase = 'Rekap_' + activeClass.class_code + '_' + activeClass.class_name.replace(/[^a-zA-Z0-9_-]+/g, '_');

  // Gunakan xlsx-js-style untuk membuat file Excel asli (.xlsx) dengan border, warna header, & perataan rapi
  if (window.XLSX) {
    const teacherName = activeClass.teacher_name || (currentUser ? currentUser.email : '');
    const tglUnduh = new Date().toLocaleString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const aoa = [
      ['REKAP PROGRES DAN NILAI GEOMAPTARA (IPAS KELAS 5 SD)'],
      ['Kelas', activeClass.class_name, '', '', 'Kode Kelas', activeClass.class_code],
      ['Sekolah', activeClass.school_name || '-', '', '', 'Guru', teacherName],
      ['Diunduh pada', tglUnduh],
      [],
      headers,
      ...dataRows
    ];

    const ws = window.XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 12 }, // No. Absen
      { wch: 28 }, // Nama Murid
      { wch: 13 }, // Progres (%)
      { wch: 9 },  // Pos A
      { wch: 12 }, // Pos B (cukup lebar untuk label "Kode Kelas")
      { wch: 11 }, // Pos C
      { wch: 10 }, // Kuis A
      { wch: 10 }, // Kuis B
      { wch: 10 }, // Kuis C
      { wch: 15 }, // Evaluasi Akhir
      { wch: 16 }, // Pulau Dijelajahi
      { wch: 13 }, // Sertifikat
      { wch: 19 }  // Terakhir Sinkron
    ];
    ws['!rows'] = [
      { hpt: 28 }, // Baris 1: Judul
      { hpt: 19 },
      { hpt: 19 },
      { hpt: 19 },
      { hpt: 10 },
      { hpt: 26 }, // Baris 6: Header tabel
      ...dataRows.map(() => ({ hpt: 21 }))
    ];
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } },
      { s: { r: 1, c: 1 }, e: { r: 1, c: 3 } },
      { s: { r: 1, c: 5 }, e: { r: 1, c: 8 } },
      { s: { r: 2, c: 1 }, e: { r: 2, c: 3 } },
      { s: { r: 2, c: 5 }, e: { r: 2, c: 8 } },
      { s: { r: 3, c: 1 }, e: { r: 3, c: 4 } }
    ];
    ws['!autofilter'] = { ref: 'A6:M' + (6 + dataRows.length) };

    const thinBorder = {
      top: { style: 'thin', color: { rgb: 'CBD5E1' } },
      bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
      left: { style: 'thin', color: { rgb: 'CBD5E1' } },
      right: { style: 'thin', color: { rgb: 'CBD5E1' } }
    };
    const headerBorder = {
      top: { style: 'thin', color: { rgb: '0D47A1' } },
      bottom: { style: 'medium', color: { rgb: '0D47A1' } },
      left: { style: 'thin', color: { rgb: '1976D2' } },
      right: { style: 'thin', color: { rgb: '1976D2' } }
    };

    // Gaya Judul (A1)
    if (ws['A1']) {
      ws['A1'].s = {
        font: { name: 'Calibri', sz: 14, bold: true, color: { rgb: '1565C0' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    // Gaya Info Kelas (Baris 2-4)
    ['A2', 'A3', 'A4', 'E2', 'E3'].forEach(ref => {
      if (ws[ref]) {
        ws[ref].s = {
          font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '334155' } },
          alignment: { horizontal: 'left', vertical: 'center' }
        };
      }
    });
    ['B2', 'B3', 'B4', 'F2', 'F3'].forEach(ref => {
      if (ws[ref]) {
        ws[ref].s = {
          font: { name: 'Calibri', sz: 11, bold: false, color: { rgb: '0F172A' } },
          alignment: { horizontal: 'left', vertical: 'center' }
        };
      }
    });

    // Gaya Header Tabel (Baris 6, kolom 0..12)
    for (let c = 0; c < headers.length; c++) {
      const ref = window.XLSX.utils.encode_cell({ r: 5, c });
      if (ws[ref]) {
        ws[ref].s = {
          font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
          fill: { fgColor: { rgb: '1565C0' } },
          alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
          border: headerBorder
        };
      }
    }

    // Gaya Baris Data Murid (Baris 7.., kolom 0..12)
    const scoreCols = new Set([6, 7, 8, 9]); // Kuis A, B, C, Evaluasi Akhir
    for (let rIdx = 0; rIdx < dataRows.length; rIdx++) {
      const r = 6 + rIdx;
      const isAlt = rIdx % 2 === 1;
      for (let c = 0; c < headers.length; c++) {
        const ref = window.XLSX.utils.encode_cell({ r, c });
        if (!ws[ref]) continue;
        let fillRgb = isAlt ? 'F5F9FF' : 'FFFFFF';
        let fontRgb = '1E293B';
        let isBold = c === 1;

        if (scoreCols.has(c) && typeof dataRows[rIdx][c] === 'number') {
          const scoreVal = dataRows[rIdx][c];
          isBold = true;
          if (scoreVal >= 80) { fillRgb = 'E8F5E9'; fontRgb = '1B5E20'; }
          else if (scoreVal >= 70) { fillRgb = 'FFF8E1'; fontRgb = 'E65100'; }
          else { fillRgb = 'FFEBEE'; fontRgb = 'C62828'; }
        } else if (c === 11 && dataRows[rIdx][c] === 'Terbuka') {
          fillRgb = 'E8F5E9';
          fontRgb = '1B5E20';
          isBold = true;
        }

        ws[ref].s = {
          font: { name: 'Calibri', sz: 11, bold: isBold, color: { rgb: fontRgb } },
          fill: { fgColor: { rgb: fillRgb } },
          alignment: { horizontal: c === 1 ? 'left' : 'center', vertical: 'center' },
          border: thinBorder
        };
      }
    }

    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, 'Rekap Nilai');
    window.XLSX.writeFile(wb, safeFileBase + '.xlsx');
    return;
  }

  // Fallback CSV pemisah titik koma (;) agar tetap terpisah kolom di Excel Indonesia
  const csvContent = [headers, ...dataRows]
    .map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(';'))
    .join('\r\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeFileBase + '.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// Cek sesi login guru saat halaman dibuka
document.addEventListener('DOMContentLoaded', async () => {
  const { data } = await sb.auth.getSession();
  if (data && data.session && data.session.user) {
    await enterDashboard(data.session.user);
  }
});

function toggleGuruFullscreen() {
  if (!document.fullscreenElement) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => { });
    }
  } else if (document.exitFullscreen) {
    document.exitFullscreen().catch(() => { });
  }
}

document.addEventListener('fullscreenchange', () => {
  const btn = document.getElementById('guru-fullscreen-toggle');
  if (!btn) return;
  btn.innerHTML = document.fullscreenElement
    ? '<img src="iconappv2/icon-window-overlap.png" alt="Keluar Layar Penuh" class="guru-fs-icon" />'
    : '<img src="iconappv2/icon-fullscreen.png" alt="Layar Penuh" class="guru-fs-icon" />';
});
