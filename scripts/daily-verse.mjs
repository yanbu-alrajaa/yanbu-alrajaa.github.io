// Default push targets 09:00 Europe/Rome with a catch-up window before 10:30.
// The chosen-hour cohort still uses its existing UTC hour filter. DRY=1 never sends.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const APP_ID = 'd4afa55f-eb6b-4ffc-8b70-f685c132edf9';
const now = new Date();
const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
const g = k => +parts.find(p => p.type === k).value;
const [Y, M, D, H, minute] = [g('year'), g('month'), g('day'), g('hour'), g('minute')];
const romeDate = `${Y}-${String(M).padStart(2, '0')}-${String(D).padStart(2, '0')}`;
const romeMinute = H * 60 + minute;
const sendDefault = romeMinute >= 9 * 60 && romeMinute < 10 * 60 + 30;
const HOURLY = !!process.env.HOURLY;
if (!sendDefault && !HOURLY && H !== 9) {
  console.log(`Outside default push window on ${romeDate}; skipping`);
  if (process.env.DRY) console.log('[]');
  process.exit(0);
}
// RFC 9562 UUIDv5: fixed namespace and name for one app/date/cohort.
function defaultKey(day) {
  const namespace = Buffer.from(APP_ID.replaceAll('-', ''), 'hex');
  const b = createHash('sha1').update(namespace).update(`daily-verse/default-rome/${day}`).digest().subarray(0, 16);
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
function cohortKey(day, hour) {
  const namespace = Buffer.from(APP_ID.replaceAll('-', ''), 'hex');
  const b = createHash('sha1').update(namespace).update(`daily-verse/custom-vu/${day}/${hour}`).digest().subarray(0, 16);
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}
const n = Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(Y, 0, 0)) / 864e5);
const app = fs.readFileSync('app.js', 'utf8');
const VODL = JSON.parse(app.match(/const VODL=(\[.*?\]);/)[1].replace(/'/g, '"'));
const bible = JSON.parse(fs.readFileSync('38-bible.json', 'utf8'));
let r = VODL[n % VODL.length], v2 = r[2], ov = '', rf = '';
try { const S = JSON.parse(fs.readFileSync('vodsched.json', 'utf8')); if (S[romeDate]) { const row = S[romeDate]; r = [row[0], row[1], row[2]]; v2 = row[3]; ov = row[5]; rf = row[6]; } } catch {}
const b = bible.books.find(x => x.n === r[0]);
let text = ov || ''; if (!ov) for (let i = r[2]; i <= v2; i++) text += (text ? ' ' : '') + b.ch[r[1] - 1][i - 1];
const ar = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const body = `${text}\n${rf || (r[0] + ' ' + ar(r[1]) + ': ' + ar(r[2]) + (v2 > r[2] ? '-' + ar(v2) : ''))}`;
const base = { app_id: APP_ID, target_channel: 'push', headings: { en: 'آية اليوم', ar: 'آية اليوم' }, contents: { en: body, ar: body }, url: 'https://yanbu-alrajaa.github.io/#/vod' };
const U = now.getUTCHours();
// Default 9:00 Rome goes to everyone without a chosen hour; chosen-hour users get it when vu equals the current UTC hour.
const payloads = [];
if (sendDefault) payloads.push({ ...base, idempotency_key: defaultKey(romeDate), filters: [{ field: 'tag', key: 'vu', relation: 'not_exists' }] });
if (HOURLY || H === 9) payloads.push({ ...base, idempotency_key: cohortKey(romeDate, U), filters: [{ field: 'tag', key: 'vu', relation: '=', value: String(U) }] });
if (process.env.DRY) { console.log(JSON.stringify(payloads, null, 1)); process.exit(0); }
let bad = 0;
for (const p of payloads) {
  const isDefault = p.idempotency_key === defaultKey(romeDate);
  const cohort = isDefault ? 'default-rome' : `custom-vu-${U}`;
  // A postponed request must not start outside the approved window, even within a slow job.
  if (isDefault && Date.now() - now.getTime() >= (10 * 60 + 30 - romeMinute) * 60_000 - now.getUTCSeconds() * 1_000 - now.getUTCMilliseconds()) {
    console.log(`${romeDate} ${cohort}: skipped at the 10:30 Rome cutoff`);
    continue;
  }
  try {
    const res = await fetch('https://api.onesignal.com/notifications?c=push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + process.env.ONESIGNAL_REST_API_KEY }, body: JSON.stringify(p), ...(isDefault ? { signal: AbortSignal.timeout(15_000) } : {}) });
    const out = await res.text();
    console.log(`${romeDate} ${cohort}:`, res.status, out);
    if (!res.ok) bad = 1;
  } catch (err) {
    console.error(`${romeDate} ${cohort}: request failed (${err.name})`);
    bad = 1;
  }
}
if (bad) process.exit(1);

