// UI jadwal appointment coach. Logika murni ada di logic.js.
(function () {
  'use strict';
  var L = window.JadwalLogic;
  var KEY = 'jadwal-appointment-coach-v1';
  var HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  // Data contoh dibuat relatif terhadap minggu berjalan supaya
  // halaman langsung kelihatan hidup kapan pun dibuka.
  function seed() {
    var senin = L.mondayOf(todayStr());
    var contoh = [
      [0, '09:00', 60, 'Sari (contoh)', 'Karier', 'online', 'terjadwal', 'Bahas target promosi'],
      [0, '13:00', 45, 'Budi (contoh)', 'Follow-up', 'online', 'terjadwal', ''],
      [1, '10:00', 90, 'PT Contoh Sejahtera', 'Bisnis', 'offline', 'terjadwal', 'Sesi tim, ruang meeting contoh'],
      [2, '08:30', 60, 'Rina (contoh)', 'Life coaching', 'online', 'terjadwal', ''],
      [2, '15:00', 30, 'Dimas (contoh)', 'Konsultasi awal', 'online', 'terjadwal', 'Kenalan dulu, belum tentu lanjut'],
      [3, '09:00', 60, 'Sari (contoh)', 'Karier', 'offline', 'terjadwal', ''],
      [4, '14:00', 60, 'Agus (contoh)', 'Bisnis', 'online', 'batal', 'Klien contoh minta geser minggu depan'],
      [5, '10:00', 45, 'Maya (contoh)', 'Life coaching', 'online', 'terjadwal', 'Sesi Sabtu pagi']
    ];
    return contoh.map(function (c, i) {
      return {
        id: 'contoh-' + (i + 1), date: L.addDays(senin, c[0]), start: c[1],
        duration: c[2], client: c[3], type: c[4], mode: c[5], status: c[6], notes: c[7]
      };
    });
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* localStorage tidak tersedia, pakai data contoh */ }
    return seed();
  }

  var appointments = load();
  var monday = L.mondayOf(todayStr());
  var editingId = null;

  var $ = function (id) { return document.getElementById(id); };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(appointments)); } catch (e) { /* abaikan */ }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function labelTanggal(dateStr) {
    var p = dateStr.split('-');
    return Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1] + ' ' + p[0];
  }

  function renderStats() {
    var s = L.stats(appointments, monday);
    var jam = (s.totalMenit / 60).toFixed(s.totalMenit % 60 ? 1 : 0).replace('.', ',');
    var items = [
      [s.total, 'sesi minggu ini'],
      [jam + ' jam', 'total jam coaching'],
      [s.online, 'sesi online'],
      [s.offline, 'sesi offline'],
      [s.selesai, 'sudah selesai'],
      [s.batal, 'batal']
    ];
    $('stats').innerHTML = items.map(function (it) {
      return '<div class="stat"><b>' + it[0] + '</b><span>' + it[1] + '</span></div>';
    }).join('');
  }

  function visible(a) {
    var q = $('search').value.trim().toLowerCase();
    if (q && a.client.toLowerCase().indexOf(q) === -1) return false;
    if ($('filterStatus').value && a.status !== $('filterStatus').value) return false;
    if ($('filterMode').value && a.mode !== $('filterMode').value) return false;
    return true;
  }

  function renderWeek() {
    var dates = L.weekDates(monday);
    $('weekLabel').textContent = labelTanggal(dates[0]) + ' – ' + labelTanggal(dates[6]);
    var today = todayStr();
    $('weekGrid').innerHTML = dates.map(function (dateStr, i) {
      var list = appointments
        .filter(function (a) { return a.date === dateStr && visible(a); })
        .sort(function (a, b) { return a.start.localeCompare(b.start); });
      var isi = list.length ? list.map(function (a) {
        return '<article class="appt ' + a.mode + ' ' + a.status + '">' +
          '<div class="jam">' + a.start + '–' + L.toHHMM(L.endMinutes(a)) + '</div>' +
          '<div class="klien">' + esc(a.client) + '</div>' +
          '<div class="meta"><span class="tag">' + esc(a.type) + '</span> ' +
          (a.mode === 'online' ? 'Online' : 'Offline') + ' · ' + a.status + '</div>' +
          (a.notes ? '<div class="meta">' + esc(a.notes) + '</div>' : '') +
          '<div class="row"><button type="button" data-edit="' + a.id + '">Edit</button>' +
          '<button type="button" data-del="' + a.id + '">Hapus</button></div></article>';
      }).join('') : '<p class="kosong">Tidak ada sesi.</p>';
      return '<section class="day' + (dateStr === today ? ' today' : '') + '">' +
        '<h3>' + HARI[i] + '</h3><div class="tgl">' + labelTanggal(dateStr) + '</div>' + isi + '</section>';
    }).join('');
  }

  function render() { renderStats(); renderWeek(); }

  function openModal(appt) {
    editingId = appt ? appt.id : null;
    $('modalTitle').textContent = appt ? 'Edit appointment' : 'Tambah appointment';
    $('formError').textContent = '';
    var f = $('apptForm');
    f.reset();
    f.client.value = appt ? appt.client : '';
    f.date.value = appt ? appt.date : todayStr();
    f.start.value = appt ? appt.start : '09:00';
    f.duration.value = appt ? String(appt.duration) : '60';
    f.type.value = appt ? appt.type : 'Karier';
    f.mode.value = appt ? appt.mode : 'online';
    f.status.value = appt ? appt.status : 'terjadwal';
    f.notes.value = appt ? (appt.notes || '') : '';
    $('modalBackdrop').hidden = false;
    f.client.focus();
  }

  function closeModal() { $('modalBackdrop').hidden = true; editingId = null; }

  $('apptForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target;
    var appt = {
      id: editingId || 'appt-' + Date.now(),
      client: f.client.value.trim(), date: f.date.value, start: f.start.value,
      duration: Number(f.duration.value), type: f.type.value,
      mode: f.mode.value, status: f.status.value, notes: f.notes.value.trim()
    };
    var errors = L.validate(appt);
    if (!errors.length) {
      var conflict = L.findConflict(appointments, appt, editingId);
      if (conflict) {
        errors.push('Bentrok dengan sesi ' + conflict.client + ' jam ' + conflict.start +
          '–' + L.toHHMM(L.endMinutes(conflict)) + ' di tanggal yang sama.');
      }
    }
    if (errors.length) { $('formError').textContent = errors.join(' '); return; }
    if (editingId) {
      appointments = appointments.map(function (a) { return a.id === editingId ? appt : a; });
    } else {
      appointments.push(appt);
    }
    monday = L.mondayOf(appt.date);
    save(); closeModal(); render();
  });

  $('weekGrid').addEventListener('click', function (ev) {
    var editId = ev.target.getAttribute('data-edit');
    var delId = ev.target.getAttribute('data-del');
    if (editId) openModal(appointments.find(function (a) { return a.id === editId; }));
    if (delId) {
      var target = appointments.find(function (a) { return a.id === delId; });
      if (target && confirm('Hapus sesi ' + target.client + ' tanggal ' + labelTanggal(target.date) + '?')) {
        appointments = appointments.filter(function (a) { return a.id !== delId; });
        save(); render();
      }
    }
  });

  $('prevWeek').addEventListener('click', function () { monday = L.addDays(monday, -7); render(); });
  $('nextWeek').addEventListener('click', function () { monday = L.addDays(monday, 7); render(); });
  $('thisWeek').addEventListener('click', function () { monday = L.mondayOf(todayStr()); render(); });
  $('addBtn').addEventListener('click', function () { openModal(null); });
  $('cancelBtn').addEventListener('click', closeModal);
  $('modalBackdrop').addEventListener('click', function (ev) {
    if (ev.target === this) closeModal();
  });
  ['search', 'filterStatus', 'filterMode'].forEach(function (id) {
    $(id).addEventListener('input', renderWeek);
  });
  $('resetBtn').addEventListener('click', function () {
    if (confirm('Reset ke data contoh? Perubahanmu di browser ini akan hilang.')) {
      appointments = seed(); monday = L.mondayOf(todayStr()); save(); render();
    }
  });

  function download(filename, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  $('exportCsv').addEventListener('click', function () {
    download('jadwal-appointment-coach.csv', L.toCSV(appointments), 'text/csv;charset=utf-8');
  });
  $('exportIcs').addEventListener('click', function () {
    var now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    download('jadwal-appointment-coach.ics', L.toICS(appointments, now), 'text/calendar;charset=utf-8');
  });

  save();
  render();
})();
