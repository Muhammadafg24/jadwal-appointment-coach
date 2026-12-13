// Logika inti jadwal appointment — dipakai browser (app.js) dan tes Node (test_logic.js).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JadwalLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function toMinutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return null;
    var h = +m[1], min = +m[2];
    if (h > 23 || min > 59) return null;
    return h * 60 + min;
  }

  function toHHMM(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function endMinutes(appt) {
    var start = toMinutes(appt.start);
    return start === null ? null : start + Number(appt.duration || 0);
  }

  // Dua appointment bentrok kalau tanggal sama, jamnya tumpang tindih,
  // dan dua-duanya bukan status batal. Sesi yang nempel persis
  // (satu selesai 10:00, berikutnya mulai 10:00) TIDAK bentrok.
  function overlaps(a, b) {
    if (a.date !== b.date) return false;
    if (a.status === 'batal' || b.status === 'batal') return false;
    var aStart = toMinutes(a.start), bStart = toMinutes(b.start);
    if (aStart === null || bStart === null) return false;
    return aStart < endMinutes(b) && bStart < endMinutes(a);
  }

  function findConflict(list, candidate, excludeId) {
    for (var i = 0; i < list.length; i++) {
      if (excludeId && list[i].id === excludeId) continue;
      if (overlaps(list[i], candidate)) return list[i];
    }
    return null;
  }

  function parseDate(dateStr) {
    var p = String(dateStr).split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
  }

  function formatDate(date) {
    return date.getUTCFullYear() + '-' +
      String(date.getUTCMonth() + 1).padStart(2, '0') + '-' +
      String(date.getUTCDate()).padStart(2, '0');
  }

  function addDays(dateStr, days) {
    var d = parseDate(dateStr);
    d.setUTCDate(d.getUTCDate() + days);
    return formatDate(d);
  }

  // Senin dari minggu yang memuat dateStr (minggu dimulai Senin).
  function mondayOf(dateStr) {
    var d = parseDate(dateStr);
    var dow = d.getUTCDay(); // 0=Minggu
    var diff = dow === 0 ? -6 : 1 - dow;
    d.setUTCDate(d.getUTCDate() + diff);
    return formatDate(d);
  }

  function weekDates(mondayStr) {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(mondayStr, i));
    return out;
  }

  function validate(appt) {
    var errors = [];
    if (!appt.client || !String(appt.client).trim()) errors.push('Nama klien wajib diisi.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appt.date || '')) errors.push('Tanggal tidak valid.');
    if (toMinutes(appt.start) === null) errors.push('Jam mulai tidak valid.');
    var dur = Number(appt.duration);
    if (!dur || dur < 15 || dur > 480) errors.push('Durasi harus 15–480 menit.');
    if (toMinutes(appt.start) !== null && dur && toMinutes(appt.start) + dur > 24 * 60) {
      errors.push('Sesi melewati tengah malam, kurangi durasi atau majukan jam mulai.');
    }
    return errors;
  }

  function stats(list, mondayStr) {
    var dates = weekDates(mondayStr);
    var inWeek = list.filter(function (a) { return dates.indexOf(a.date) !== -1; });
    var aktif = inWeek.filter(function (a) { return a.status !== 'batal'; });
    var totalMenit = aktif.reduce(function (s, a) { return s + Number(a.duration || 0); }, 0);
    return {
      total: aktif.length,
      totalMenit: totalMenit,
      online: aktif.filter(function (a) { return a.mode === 'online'; }).length,
      offline: aktif.filter(function (a) { return a.mode === 'offline'; }).length,
      selesai: aktif.filter(function (a) { return a.status === 'selesai'; }).length,
      batal: inWeek.filter(function (a) { return a.status === 'batal'; }).length
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function toCSV(list) {
    var rows = [['tanggal', 'jam_mulai', 'jam_selesai', 'durasi_menit', 'klien', 'jenis_sesi', 'mode', 'status', 'catatan']];
    list.slice().sort(function (a, b) {
      return (a.date + a.start).localeCompare(b.date + b.start);
    }).forEach(function (a) {
      rows.push([a.date, a.start, toHHMM(endMinutes(a)), a.duration, a.client, a.type, a.mode, a.status, a.notes || '']);
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\n');
  }

  // Format .ics supaya jadwal bisa diimpor ke Google Calendar,
  // sesuai arah brief-nya. Waktu ditulis floating (tanpa timezone)
  // supaya Google Calendar membacanya sebagai jam lokal pengguna.
  function icsStamp(dateStr, hhmm) {
    return dateStr.replace(/-/g, '') + 'T' + hhmm.replace(':', '') + '00';
  }

  function toICS(list, nowStamp) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jadwal-appointment-coach//ID'];
    list.filter(function (a) { return a.status !== 'batal'; }).forEach(function (a) {
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + a.id + '@jadwal-appointment-coach');
      lines.push('DTSTAMP:' + (nowStamp || '20260101T000000Z'));
      lines.push('DTSTART:' + icsStamp(a.date, a.start));
      lines.push('DTEND:' + icsStamp(a.date, toHHMM(endMinutes(a))));
      lines.push('SUMMARY:Sesi ' + a.type + ' — ' + a.client);
      lines.push('DESCRIPTION:Mode: ' + a.mode + (a.notes ? '\\nCatatan: ' + a.notes : ''));
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  return {
    toMinutes: toMinutes, toHHMM: toHHMM, endMinutes: endMinutes,
    overlaps: overlaps, findConflict: findConflict,
    addDays: addDays, mondayOf: mondayOf, weekDates: weekDates,
    validate: validate, stats: stats, toCSV: toCSV, toICS: toICS
  };
});
