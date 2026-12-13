// Tes logika jadwal: node test_logic.js
'use strict';
const L = require('./logic.js');

let pass = 0, fail = 0;
function cek(nama, kondisi) {
  if (kondisi) { pass++; console.log('  ok  ' + nama); }
  else { fail++; console.log('GAGAL ' + nama); }
}

const a = { id: '1', client: 'Contoh A', date: '2026-12-14', start: '09:00', duration: 60, type: 'Karier', mode: 'online', status: 'terjadwal' };
const nempel = { id: '2', client: 'Contoh B', date: '2026-12-14', start: '10:00', duration: 60, type: 'Bisnis', mode: 'offline', status: 'terjadwal' };
const tabrak = { id: '3', client: 'Contoh C', date: '2026-12-14', start: '09:30', duration: 60, type: 'Karier', mode: 'online', status: 'terjadwal' };
const batal = { id: '4', client: 'Contoh D', date: '2026-12-14', start: '09:15', duration: 60, type: 'Karier', mode: 'online', status: 'batal' };
const bedaHari = { id: '5', client: 'Contoh E', date: '2026-12-15', start: '09:30', duration: 60, type: 'Karier', mode: 'online', status: 'terjadwal' };

cek('toMinutes 09:30 = 570', L.toMinutes('09:30') === 570);
cek('toMinutes jam rusak = null', L.toMinutes('25:99') === null);
cek('toHHMM 570 = 09:30', L.toHHMM(570) === '09:30');
cek('endMinutes 09:00+60 = 600', L.endMinutes(a) === 600);
cek('sesi nempel persis tidak bentrok', L.overlaps(a, nempel) === false);
cek('sesi tumpang tindih bentrok', L.overlaps(a, tabrak) === true);
cek('sesi batal tidak bentrok', L.overlaps(a, batal) === false);
cek('beda hari tidak bentrok', L.overlaps(a, bedaHari) === false);
cek('findConflict menemukan yang tabrak', (L.findConflict([a, nempel], tabrak) || {}).id === '1');
cek('findConflict abaikan diri sendiri saat edit', L.findConflict([a], a, '1') === null);
cek('mondayOf Minggu 2026-12-13 = 2026-12-07', L.mondayOf('2026-12-13') === '2026-12-07');
cek('mondayOf Senin tetap dirinya', L.mondayOf('2026-12-14') === '2026-12-14');
cek('weekDates 7 hari Senin–Minggu', L.weekDates('2026-12-14').join(',') ===
  '2026-12-14,2026-12-15,2026-12-16,2026-12-17,2026-12-18,2026-12-19,2026-12-20');
cek('addDays lintas bulan', L.addDays('2026-12-31', 1) === '2027-01-01');
cek('validate data benar = tanpa error', L.validate(a).length === 0);
cek('validate klien kosong ditolak', L.validate({ ...a, client: ' ' }).length === 1);
cek('validate durasi terlalu pendek ditolak', L.validate({ ...a, duration: 5 }).length === 1);
cek('validate lewat tengah malam ditolak', L.validate({ ...a, start: '23:30', duration: 60 }).length === 1);

const s = L.stats([a, nempel, batal, bedaHari], '2026-12-14');
cek('stats total aktif minggu itu = 3', s.total === 3);
cek('stats total menit = 180', s.totalMenit === 180);
cek('stats online 2 / offline 1', s.online === 2 && s.offline === 1);
cek('stats batal dihitung terpisah = 1', s.batal === 1);

const csv = L.toCSV([{ ...a, client: 'Sari, S.Pd', notes: 'bawa "laptop"' }]);
cek('CSV meng-quote koma dan petik', csv.includes('"Sari, S.Pd"') && csv.includes('"bawa ""laptop"""'));
cek('CSV ada header + jam selesai', csv.split('\n')[0].startsWith('tanggal,') && csv.includes('10:00'));

const ics = L.toICS([a, batal], '20261213T000000Z');
cek('ICS berisi 1 event (yang batal dibuang)', (ics.match(/BEGIN:VEVENT/g) || []).length === 1);
cek('ICS DTSTART/DTEND benar', ics.includes('DTSTART:20261214T090000') && ics.includes('DTEND:20261214T100000'));
cek('ICS ditutup END:VCALENDAR', ics.trimEnd().endsWith('END:VCALENDAR'));

console.log('\nHasil: ' + pass + ' lulus, ' + fail + ' gagal dari ' + (pass + fail) + ' tes.');
process.exit(fail ? 1 : 0);
