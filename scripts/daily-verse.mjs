// Sends the daily verse through OneSignal at 9:00 Italy time. Use DRY=1 to print only.
import fs from 'node:fs';
const APP_ID = 'd4afa55f-eb6b-4ffc-8b70-f685c132edf9';
const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hour12: false }).formatToParts(new Date());
const g = k => +parts.find(p => p.type === k).value;
const [Y, M, D, H] = [g('year'), g('month'), g('day'), g('hour') % 24];
const HOURLY = !!process.env.HOURLY; // hourly mode: also sends to users who chose their own hour (tag vu = UTC hour)
if (H !== 9 && !HOURLY && !process.env.FORCE) { console.log('Rome hour is', H, '- not 9, skipping'); process.exit(0); }
const n = Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(Y, 0, 0)) / 864e5);
const app = fs.readFileSync('app.js', 'utf8');
const VODL = JSON.parse(app.match(/const VODL=(\[.*?\]);/)[1].replace(/'/g, '"'));
const bible = JSON.parse(fs.readFileSync('38-bible.json', 'utf8'));
let r = VODL[n % VODL.length], v2 = r[2], ov = '', rf = '';
try { const S = JSON.parse(fs.readFileSync('vodsched.json', 'utf8')); const k = `${Y}-${String(M).padStart(2, '0')}-${String(D).padStart(2, '0')}`; if (S[k]) { r = [S[k][0], S[k][1], S[k][2]]; v2 = S[k][3]; ov = S[k][5]; rf = S[k][6]; } } catch {}
const b = bible.books.find(x => x.n === r[0]);
let text = ov || ''; if (!ov) for (let i = r[2]; i <= v2; i++) text += (text ? ' ' : '') + b.ch[r[1] - 1][i - 1];
const ar = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const body = `${text}\n${rf || (r[0] + ' ' + ar(r[1]) + ': ' + ar(r[2]) + (v2 > r[2] ? '-' + ar(v2) : ''))}`;
const base = { app_id: APP_ID, target_channel: 'push', headings: { en: 'آية اليوم', ar: 'آية اليوم' }, contents: { en: body, ar: body }, url: 'https://yanbu-alrajaa.github.io/#/vod' };
const U = new Date().getUTCHours();
// Default 9:00 Rome goes to everyone without a chosen hour; chosen-hour users get it when vu equals the current UTC hour.
const payloads = [];
if (H === 9 || process.env.FORCE) payloads.push({ ...base, filters: [{ field: 'tag', key: 'vu', relation: 'not_exists' }] });
if (HOURLY || H === 9) payloads.push({ ...base, filters: [{ field: 'tag', key: 'vu', relation: '=', value: String(U) }] });
const payload = payloads[0] || {};
if (process.env.DRY) { console.log(JSON.stringify(payloads, null, 1)); process.exit(0); }
let bad = 0;
for (const p of payloads) {
  const res = await fetch('https://api.onesignal.com/notifications?c=push', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Key ' + process.env.ONESIGNAL_REST_API_KEY }, body: JSON.stringify(p) });
  const out = await res.text(); console.log(res.status, out);
  if (!res.ok) bad = 1;
}
if (bad) process.exit(1);
