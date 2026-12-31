// New Year Challenge: the whole New Testament in 30 days, as its own reading track.
// It sits beside the yearly plan: ticking chapters here never changes the plan or the streak.
// state.nt30 = null (not joined) | { start: 'YYYY-MM-DD', read: { 'book.chapter': date }, finished: date | null }
import { state, save } from './store.js';
import { META, today, addDays, diffDays, fmtDate, label, bookName } from './plan.js';

export const DAYS = 30;
const OPEN_UNTIL = '2027-01-31'; // the invite shows on Today until then; Settings can start it any time
const NEW_YEAR = '2027-01-01';
let d = { app: null, toast: () => {}, icon: () => '', esc: (s) => s, modal: () => {}, confetti: () => {}, haptic: () => {}, route: () => {} };
export function init(deps) { d = { ...d, ...deps }; }

// ---- the 30 days, split by verse count at chapter breaks ----
let plan = null;
function days() {
  if (plan || !META) return plan || [];
  const chs = [];
  META.books.forEach((bk, b) => { if (bk.track === 'NT') bk.verses.forEach((v, i) => chs.push({ b, c: i + 1, v })); });
  const total = chs.reduce((a, x) => a + x.v, 0);
  plan = []; let i = 0, run = 0;
  for (let day = 1; day <= DAYS; day++) {
    const target = (total * day) / DAYS, list = [];
    while (i < chs.length) {
      const x = chs[i], left = chs.length - i, daysLeft = DAYS - day;
      if (list.length && left <= daysLeft) break; // keep at least one chapter for each day left
      const after = run + x.v;
      if (list.length && day < DAYS && Math.abs(after - target) > Math.abs(run - target)) break;
      list.push(x); run = after; i++;
    }
    plan.push(list);
  }
  return plan;
}
export const chaptersFor = (day) => days()[day - 1] || [];
const key = (x) => `${x.b}.${x.c}`;
const rangeOf = (list) => [[list[0].b, list[0].c, 1], [list.at(-1).b, list.at(-1).c, list.at(-1).v]];
export const labelFor = (day) => { const l = chaptersFor(day); return l.length ? label(rangeOf(l)) : ''; };
const totalChapters = () => days().reduce((a, l) => a + l.length, 0);

// ---- state ----
const C = () => state.nt30;
export const joined = () => !!C()?.start;
const isRead = (x) => !!C()?.read?.[key(x)];
const readCount = () => days().reduce((a, l) => a + l.filter(isRead).length, 0);
const dayDone = (day) => chaptersFor(day).every(isRead);
const dateOf = (day) => addDays(C().start, day - 1);
export function currentDay() { if (!joined()) return 0; return Math.max(0, Math.min(DAYS, diffDays(C().start, today()) + 1)); }
const firstOpenDay = () => { for (let i = 1; i <= DAYS; i++) if (!dayDone(i)) return i; return DAYS; };
const behind = () => { const n = currentDay(); let b = 0; for (let i = 1; i < n; i++) if (!dayDone(i)) b++; return b; };
export const isChallengeChapter = (b, c) => joined() && !C().finished && days().some((l) => l.some((x) => x.b === b && x.c === c));

function join() {
  state.nt30 = { start: today() < NEW_YEAR ? NEW_YEAR : today(), read: {}, finished: null };
  save(); d.haptic('success');
}
function leave() { state.nt30 = null; state.nt30Dismissed = true; save(); }
function setRead(list, on) {
  const c = C(); c.read ||= {};
  for (const x of list) { if (on) c.read[key(x)] ||= today(); else delete c.read[key(x)]; }
  const was = !!c.finished;
  c.finished = readCount() === totalChapters() ? (c.finished || today()) : null;
  save();
  if (on) d.haptic();
  if (c.finished && !was) setTimeout(finishedModal, 350);
}

// ---- Today card ----
export function todayCard() {
  const { esc, icon } = d;
  if (!META) return '';
  if (!joined()) {
    if (state.nt30Dismissed || today() > OPEN_UNTIL) return '';
    return `<section class="nt30 invite rise">
      <button class="icon-btn nt30-x" data-nt30="dismiss" aria-label="Hide the New Year Challenge">${icon('close')}</button>
      <div class="eyebrow">New Year Challenge</div>
      <div class="h2">Read the whole New Testament in 30 days</div>
      <p class="muted">About 9 chapters a day, from Matthew to Revelation, alongside your yearly plan. Starts ${today() < NEW_YEAR ? 'January 1' : 'today'}.</p>
      <button class="btn primary" data-nt30="join">${icon('flame')} Join the challenge</button>
    </section>`;
  }
  const c = C(), n = currentDay();
  if (c.finished) {
    if (diffDays(c.finished, today()) > 7) return '';
    return `<a class="nt30 done rise" href="#/challenge"><div class="eyebrow">New Year Challenge</div><div class="h2">You read the whole New Testament 🎉</div><p class="muted">Finished ${esc(fmtDate(c.finished, { month: 'long', day: 'numeric' }))}.</p></a>`;
  }
  const day = n < 1 ? 1 : firstOpenDay() < n ? firstOpenDay() : n;
  const list = chaptersFor(day), got = list.filter(isRead).length, pct = Math.round((readCount() / totalChapters()) * 100);
  const late = behind();
  return `<a class="nt30 rise" href="#/challenge">
    <div class="nt30-row"><div class="eyebrow">New Year Challenge${n < 1 ? ` · starts ${esc(fmtDate(c.start, { month: 'short', day: 'numeric' }))}` : ` · Day ${n} of ${DAYS}`}</div><span class="nt30-pct">${pct}%</span></div>
    <div class="h2">${esc(labelFor(day))}</div>
    <p class="muted">${day < n ? `Day ${day} · catching up${late > 1 ? ` (${late} days behind)` : ''}` : `Day ${day}`} · ${got} of ${list.length} chapters read</p>
    <div class="nt30-bar"><i style="width:${pct}%"></i></div>
  </a>`;
}

// ---- challenge page (#/challenge, #/challenge/<day>) ----
export function render(dayArg) {
  const { esc, icon, app } = d;
  if (!joined()) {
    app.innerHTML = `<header class="top rise"><div><a class="eyebrow" href="#/today">← Today</a><h1 class="h1">New Year Challenge</h1></div></header>
      <section class="nt30 invite rise"><div class="h2">Read the whole New Testament in 30 days</div>
      <p class="muted">${totalChapters()} chapters, about 9 a day, balanced by length. Read at your own pace; it never changes your yearly plan or streak.</p>
      <button class="btn primary" data-nt30="join">${icon('flame')} Join the challenge</button></section>`;
    return;
  }
  const c = C(), n = currentDay();
  const day = Math.min(DAYS, Math.max(1, +dayArg || (n < 1 ? 1 : Math.min(firstOpenDay(), n))));
  const list = chaptersFor(day), all = list.every(isRead);
  const read = readCount(), total = totalChapters(), pct = Math.round((read / total) * 100);
  const late = behind();
  app.innerHTML = `
    <header class="top rise"><div>
      <a class="eyebrow" href="#/today">← Today</a>
      <h1 class="h1">New Testament in 30 days</h1>
      <p class="muted" style="margin:6px 0 0">${c.finished ? `Finished ${esc(fmtDate(c.finished))} 🎉` : n < 1 ? `Starts ${esc(fmtDate(c.start))}. You can read ahead.` : `Day ${n} of ${DAYS}${late ? ` · ${late} day${late > 1 ? 's' : ''} to catch up` : ' · on track'}`}</p>
    </div></header>
    <div class="nt30-sum rise"><div><b>${read}</b> of ${total} chapters</div><div><b>${pct}%</b> of the New Testament</div></div>
    <div class="nt30-bar big rise"><i style="width:${pct}%"></i></div>

    <div class="nt30-dayhead rise">
      ${day > 1 ? `<a class="icon-btn" href="#/challenge/${day - 1}" aria-label="Day ${day - 1}">${icon('back')}</a>` : '<span class="icon-btn" style="visibility:hidden"></span>'}
      <div><div class="eyebrow">Day ${day} · ${esc(fmtDate(dateOf(day), { weekday: 'short', month: 'short', day: 'numeric' }))}</div><div class="h2">${esc(labelFor(day))}</div></div>
      ${day < DAYS ? `<a class="icon-btn" href="#/challenge/${day + 1}" aria-label="Day ${day + 1}">${icon('arrow')}</a>` : '<span class="icon-btn" style="visibility:hidden"></span>'}
    </div>
    <div class="readings">
      ${list.map((x, i) => `
        <a class="rcard t-nt ${isRead(x) ? 'done' : ''} rise" style="animation-delay:${i * 40}ms" href="#/bible/${x.b}/${x.c}" data-nt30-open>
          <div class="body"><div class="ref">${esc(bookName(x.b))} ${x.c}</div><div class="meta">${x.v} verses · ${Math.max(1, Math.round((x.v * 25) / 200))} min</div></div>
          <button class="check" data-nt30="tick" data-k="${key(x)}" aria-label="Mark ${esc(bookName(x.b))} ${x.c} as read">${icon('check')}</button>
        </a>`).join('')}
    </div>
    <button class="btn ${all ? '' : 'primary'} block" style="margin-top:14px" data-nt30="${all ? 'unday' : 'day'}" data-day="${day}">${all ? `Day ${day} is read ✓` : `${icon('check')} Mark all of Day ${day} as read`}</button>

    <h2 class="h2" style="margin:28px 0 10px">All 30 days</h2>
    <div class="nt30-days">
      ${days().map((l, i) => { const dn = i + 1, done = dayDone(dn); return `<a class="nt30-d ${done ? 'done' : ''} ${dn === day ? 'on' : ''} ${dn === n ? 'today' : ''}" href="#/challenge/${dn}"><span class="n">${done ? icon('check') : dn}</span><span class="l">${esc(labelFor(dn))}</span><span class="dt">${esc(fmtDate(dateOf(dn), { month: 'short', day: 'numeric' }))}</span></a>`; }).join('')}
    </div>
    <p class="help" style="text-align:center;margin-top:22px">Reading here doesn’t change your yearly plan or streak.<br><button class="link-btn" data-nt30="leave">Leave the challenge</button></p>`;
}

// ---- in the Bible reader: tick the chapter for the challenge ----
export function readerFoot(b, c) {
  if (!isChallengeChapter(b, c)) return '';
  const x = { b, c }, on = isRead(x);
  return `<div class="nt30-foot"><button class="btn ${on ? '' : 'primary'} block" data-nt30="reader" data-k="${b}.${c}">${on ? `${d.icon('check')} Read for the New Year Challenge` : `${d.icon('check')} Mark read · New Year Challenge`}</button>
    <a class="link-btn" href="#/challenge">Back to the challenge</a></div>`;
}
export const fromChallenge = () => sessionStorage.getItem('lamp.nt30') === '1';

function finishedModal() {
  const { modal, confetti, esc } = d;
  confetti(1.6); d.haptic('success');
  const c = C(); const took = diffDays(c.start, c.finished) + 1;
  modal(`<div style="font-size:52px">🎉</div>
    <div class="h1">You read the whole New Testament!</div>
    <p class="muted">All ${totalChapters()} chapters, Matthew to Revelation${took > 0 ? `, in ${took} day${took > 1 ? 's' : ''}` : ''}.</p>
    <p class="verse-quote" style="color:var(--text)">“Heaven and earth will pass away, but my words will never pass away.”</p>
    <div class="verse-ref" style="margin-bottom:18px">Matthew 24:35</div>
    <button class="btn primary block" data-nt30="share" style="margin-bottom:8px">Share the good news</button>
    <button class="btn block" data-close>Amen</button>`);
}

document.addEventListener('click', async (e) => {
  const open = e.target.closest('[data-nt30-open]');
  const el = e.target.closest('[data-nt30]');
  if (open && !el) { sessionStorage.setItem('lamp.nt30', '1'); return; }
  if (!el) return;
  e.preventDefault(); e.stopPropagation();
  const a = el.dataset.nt30;
  const byKey = (k) => { const [b, c] = k.split('.').map(Number); return { b, c }; };
  if (a === 'join') { join(); d.toast(today() < NEW_YEAR ? 'You’re in! Day 1 starts January 1.' : 'You’re in! Day 1 starts today.'); return d.route(); }
  if (a === 'dismiss') { state.nt30Dismissed = true; save(); return d.route(); }
  if (a === 'leave') {
    d.modal(`<div class="h2">Leave the New Year Challenge?</div><p class="muted">Your ticks for the challenge will be cleared. Your yearly plan stays as it is.</p>
      <button class="btn primary block" data-nt30="leave-yes" style="margin-bottom:8px">Leave</button><button class="btn block" data-close>Stay</button>`);
    return;
  }
  if (a === 'leave-yes') { el.closest('.overlay')?.remove(); leave(); location.hash = '#/today'; return; }
  if (a === 'tick' || a === 'reader') {
    const x = byKey(el.dataset.k); const on = !isRead(x);
    setRead([x], on);
    el.closest('.rcard')?.classList.toggle('done', on);
    return setTimeout(() => d.route(), on ? 300 : 0);
  }
  if (a === 'day' || a === 'unday') { setRead(chaptersFor(+el.dataset.day), a === 'day'); return d.route(); }
  if (a === 'share') {
    const text = 'I just read the whole New Testament in 30 days with Lamp: Bible in a Year! 📖🔥 Join me: https://play.google.com/store/apps/details?id=com.lykadoodles.lamp';
    const Sh = window.Capacitor?.Plugins?.Share;
    try { if (Sh) await Sh.share({ title: 'New Testament in 30 days', text, dialogTitle: 'Share' }); else if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); d.toast('Copied. Paste it anywhere to share.'); } } catch {}
  }
});
