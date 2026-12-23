// מסך "שליחה לקבוצה": מייל לכל הנרשמות עם קבצים, ושליחה בוואטסאפ.
// המיילים יוצאים מהגוגל של אתי דרך tools/rishum-google/Code.gs (פעולת mail). הכתובות עצמן נקראות שם מהגיליון.
(function () {
  'use strict';
  const { view, helpers: h } = window.LazyApp;
  const { esc, icon } = h;
  const MAX = 12 * 1024 * 1024;
  const INVITE = { 'ws-netanya-2026-12': '/rishum/invite-2026-12-27.png' };
  const VENUE = { 'ws-netanya-2026-12': '"לב לאחים", רחוב ברקת 2, קומה שנייה, נתניה' };
  const KEY = 'rishum-send';
  const SIGN = 'אתי טולדו\nתחנת כח לאמהות\nhttps://etitoledo.co.il';
  const newId = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const S = { ws: '', subject: '', body: '', files: [], off: {}, copy: true, tab: 'mail', confirm: false, busy: '', note: '', bad: false, mid: newId(), waDone: {}, direct: null };

  const ws = () => (h.rows.workshops || []).find(w => w.id === S.ws);
  const people = () => { const c = h.table('workshops').capacity; return (h.rows[c.table] || []).filter(p => p[c.via] === S.ws && !(c.skip || []).includes(p.status)); };
  const okMail = p => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(String(p.email || '').trim());
  const first = n => String(n || '').trim().split(/[\s(]/)[0];
  const intl = s => { let d = String(s || '').replace(/\D/g, ''); if (d.startsWith('972')) return d; if (d.startsWith('0')) d = d.slice(1); return '972' + d; };
  const wa = (phone, text) => `https://wa.me/${phone ? intl(phone) : ''}?text=${encodeURIComponent(text)}`;
  const groupLink = () => (/^https:\/\/chat\.whatsapp\.com\/\S+$/.test((ws() || {}).wa_group || '') ? ws().wa_group : '');
  const chosen = () => { const seen = {}; return people().filter(p => okMail(p) && !S.off[p.id]).filter(p => { const m = p.email.trim().toLowerCase(); return seen[m] ? false : (seen[m] = true); }); };
  const kb = n => (n > 1048576 ? (n / 1048576).toFixed(1) + ' מ"ב' : Math.max(1, Math.round(n / 1024)) + ' ק"ב');
  const size = () => S.files.reduce((n, f) => n + f.size, 0);
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ ws: S.ws, subject: S.subject, body: S.body })); } catch { /* ריק */ } };
  const changed = () => { S.confirm = false; S.mid = newId(); S.note = ''; };

  function hebDate(d) {
    const parts = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' }).formatToParts(d);
    const get = t => (parts.find(x => x.type === t) || {}).value || '';
    const n = parseInt(get('day'), 10), u = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    const l = n === 15 ? 'טו' : n === 16 ? 'טז' : ['', 'י', 'כ', 'ל'][Math.floor(n / 10)] + u[n % 10];
    return `${l.length > 1 ? l.slice(0, -1) + '"' + l.slice(-1) : l + "'"} ב${get('month')}`;
  }
  function when(w) {
    if (!w.start) return '';
    const d = new Date(w.start);
    return `📅 ${d.toLocaleDateString('he-IL', { weekday: 'long', timeZone: 'Asia/Jerusalem' })}, ${hebDate(d)}, ${d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Jerusalem' })}\n🕗 ${d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' })} – התכנסות`;
  }
  const TEMPLATES = [
    { id: 'welcome', label: 'ברוכות הבאות והזמנה', invite: true, make: w => ['ברוכות הבאות! מתרגשת לפגוש אתכן', `אמהות יקרות, ברוכות הבאות! 🎉\n\nאנחנו יוצאות לדרך, ואני כבר מתרגשת לפגוש כל אחת מכן 💗\n\nבחרת לפנות זמן לעצמך ולבית שלך, וזה כבר צעד גדול.\nנכיר, נדבר על מה שקורה באמת בבית, וכל אחת תגלה את נקודת הכח שלה כאמא.\n\nהמפגש הראשון שלנו:\n${when(w)}\n${w.id === 'ws-netanya-2026-12' ? '☕ כיבוד חלבי\n' : ''}📍 ${VENUE[w.id] || w.place || '[להשלים מקום]'}\n\nמחכה לכן,\n${SIGN}`] },
    { id: 'summary', label: 'סיכום אחרי מפגש', make: () => ['הסיכום מהמפגש שלנו', `אמהות יקרות,\n\nתודה על המפגש, ועל כל מה שהבאתן אליו.\n\nמה היה לנו:\n[להשלים: הנקודות המרכזיות]\n\nמשימה קטנה לבית:\n[להשלים: שיעורי הבית]\n\nמחכה לכן במפגש הבא,\n${SIGN}`] },
    { id: 'remind', label: 'תזכורת למפגש', make: w => ['תזכורת: נפגשות מחר', `אמהות יקרות,\n\nתזכורת קטנה: מחר בערב אנחנו נפגשות 💗\n📍 ${VENUE[w.id] || w.place || '[להשלים מקום]'}\n\nמחכה לכן,\n${SIGN}`] },
    { id: 'group', label: 'הצטרפות לקבוצת הוואטסאפ', needLink: true, make: () => ['הקישור לקבוצת הוואטסאפ שלנו', `היי, כאן אתי טולדו.\nפתחתי לנו קבוצת וואטסאפ סגורה לסדנה, עם עדכונים, תכנים וסיכומים.\n\nלהצטרפות:\n${groupLink()}\n\nמחכה לכן,\n${SIGN}`] },
    { id: 'blank', label: 'הודעה חדשה', make: () => ['', ''] }
  ];

  // האם השליחה הישירה כבר הופעלה בחשבון הגוגל. בקשה ריקה: לא שולחת כלום, רק בודקת אם הפעולה מוכרת
  let probing = false;
  function probe() {
    if (probing || S.direct) return;
    probing = true;
    h.call('mail', {}).catch(e => { if (e.code === 'bad') S.direct = false; else if (e.code === 'empty') S.direct = true; }).finally(() => { probing = false; if (box() && !box().contains(document.activeElement)) draw(); });
  }
  // עד שהיא מופעלת: פותחים מייל מוכן בג'ימייל, עם כל הכתובות בעותק נסתר
  function gmail() {
    const inv = S.files.find(f => f.invite);
    const text = S.body + (inv ? `\n\nההזמנה שלנו:\n${new URL(INVITE[S.ws], location.href.split(/[?#]/)[0]).href}` : '');
    const to = chosen().map(p => p.email.trim()).join(','), e = encodeURIComponent;
    const make = b => matchMedia('(pointer: coarse)').matches ? `mailto:?bcc=${e(to)}&subject=${e(S.subject)}&body=${e(b.replace(/\n/g, '\r\n'))}` : `https://mail.google.com/mail/?view=cm&fs=1&bcc=${e(to)}&su=${e(S.subject)}&body=${e(b)}`;
    const full = make(text), long = full.length > 7500;
    return { url: long ? make('') : full, long, text };
  }

  async function addInvite() {
    const src = INVITE[S.ws];
    if (!src || S.files.some(f => f.invite)) return;
    try {
      const res = await fetch(src); if (!res.ok) throw 0;
      const b = await res.blob();
      const f = new File([b], 'הזמנה.png', { type: 'image/png' }); f.invite = true;
      S.files.unshift(f);
    } catch { S.note = 'תמונת ההזמנה לא נטענה. אפשר לצרף אותה ידנית.'; S.bad = true; }
  }

  // ---------- תצוגה ----------
  function html() {
    const w = ws(), all = people(), can = all.filter(okMail), no = all.filter(p => !okMail(p)), to = chosen();
    const link = groupLink();
    const tab = (id, label, ic) => `<button type="button" class="btn ${S.tab === id ? 'btn--primary' : 'btn--ghost'}" aria-pressed="${S.tab === id}" data-act="tab" data-id="${id}">${icon(ic)}${label}</button>`;
    return `
      <section class="card set"><h3>1. מה שולחים</h3>
        <div class="send__chips">${TEMPLATES.map(t => `<button type="button" class="btn btn--ghost btn--sm" data-act="tpl" data-id="${t.id}">${t.label}</button>`).join('')}</div>
        <div class="f"><label for="s-subject">נושא המייל</label><input id="s-subject" data-in="subject" maxlength="200" value="${esc(S.subject)}"></div>
        <div class="f"><label for="s-body">ההודעה</label><textarea id="s-body" data-in="body" rows="12" maxlength="15000">${esc(S.body)}</textarea></div>
        <div class="f"><span>קבצים ותמונות</span>
          ${S.files.map((f, i) => `<div class="group__p"><span><b>${esc(f.name)}</b><small>${f.invite ? 'תופיע בתוך המייל · ' : ''}${kb(f.size)}</small></span><button type="button" class="btn btn--ghost btn--sm" data-act="rmfile" data-id="${i}" aria-label="הסרת ${esc(f.name)}">${icon('trash')}הסרה</button></div>`).join('')}
          <div class="send__chips"><label class="btn btn--ghost btn--sm send__file">${icon('plus')}הוספת קבצים<input type="file" multiple data-in="files" aria-label="הוספת קבצים"></label>${INVITE[S.ws] && !S.files.some(f => f.invite) ? `<button type="button" class="btn btn--ghost btn--sm" data-act="invite">${icon('star')}הוספת ההזמנה</button>` : ''}</div>
          <small class="muted">עד 12 מ"ב ביחד. סרטון כדאי לשלוח כקישור.</small></div>
      </section>
      <div class="btn-row">${tab('mail', 'במייל', 'mail')}${tab('wa', 'בוואטסאפ', 'chat')}</div>
      ${S.tab === 'mail' ? `<section class="card set"><h3>2. למי שולחים מייל</h3>
        ${can.length ? `<div class="group__people send__plain">${can.map(p => `<label class="group__p send__pick"><span><b>${esc(p.name)}</b><small class="ltr">${esc(p.email)}</small></span><input type="checkbox" data-in="pick" data-id="${esc(p.id)}" ${S.off[p.id] ? '' : 'checked'}></label>`).join('')}</div>` : '<p class="muted">עוד אין נרשמות עם כתובת מייל.</p>'}
        ${S.direct === false ? '' : `<p class="muted">כל אחת מקבלת מייל נפרד, ולא רואה את האחרות. התשובות מגיעות לג'ימייל שלך.</p>
        <label class="group__p send__pick"><span><b>עותק גם אליי</b></span><input type="checkbox" data-in="copy" ${S.copy ? 'checked' : ''}></label>`}
        ${S.direct === false ? `<button type="button" class="btn btn--primary" data-act="gmail" ${to.length ? '' : 'disabled'}>${icon('mail')}פתיחת המייל ל-${to.length} בג'ימייל</button>
          <p class="muted">נפתח מייל מוכן עם הנוסח ועם כל הכתובות בעותק נסתר. שם לוחצים "שליחה".${S.files.some(f => f.invite) ? ' ההזמנה מצטרפת כקישור.' : ''}${S.files.some(f => !f.invite) ? ' <b>את הקבצים מצרפים שם, בסיכה.</b>' : ''}</p>`
        : S.confirm ? `<div class="demo-note"><b>לשלוח עכשיו ל-${to.length} נשים?</b><br>נושא: ${esc(S.subject)}${S.files.length ? `<br>קבצים: ${S.files.length}` : ''}</div>
          <div class="btn-row"><button type="button" class="btn btn--primary" data-act="send" ${S.busy ? 'disabled' : ''}>${icon('check')}${S.busy === 'send' ? 'שולחת, רגע...' : 'כן, לשלוח'}</button><button type="button" class="btn btn--ghost" data-act="cancel" ${S.busy ? 'disabled' : ''}>עוד לא</button></div>`
        : `<div class="btn-row"><button type="button" class="btn btn--primary" data-act="ask" ${S.busy || !to.length ? 'disabled' : ''}>${icon('mail')}שליחה ל-${to.length}</button><button type="button" class="btn btn--ghost" data-act="test" ${S.busy ? 'disabled' : ''}>${S.busy === 'test' ? 'שולחת...' : 'בדיקה, רק אליי'}</button></div>`}
        <p class="${S.bad ? 'send__err' : 'muted'}" role="status">${esc(S.note)}</p>
      </section>
      ${no.length ? `<section class="card set"><h3>חסר מייל (${no.length})</h3><p class="muted">הכפתור פותח וואטסאפ עם בקשה מוכנה לכתובת. כשהיא עונה, לוחצים על השם ומוסיפים את המייל.</p>
        <div class="group__people send__plain">${no.map(p => `<div class="group__p"><a href="#/t/signups/${esc(p.id)}/edit"><b>${esc(p.name)}</b></a>${p.phone ? `<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="${esc(wa(p.phone, `היי ${first(p.name)}, כאן אתי טולדו. אשמח לכתובת המייל שלך, כדי לשלוח לך את הסיכומים והתכנים של הסדנה 💗`))}">${icon('chat')}בקשת מייל</a>` : '<small class="muted">אין טלפון</small>'}</div>`).join('')}</div></section>` : ''}
      ${(w.mail_log || []).length ? `<section class="card set"><h3>מה כבר נשלח</h3>${[...w.mail_log].reverse().map(l => `<div class="group__p"><span><b>${esc(l.s)}</b><small>${esc(new Date(l.t).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }))} · נשלח ל-${+l.n || 0}${l.f ? ` · ${+l.f} קבצים` : ''}</small></span></div>`).join('')}</section>` : ''}`
      : `<section class="card set"><h3>2. לקבוצת הוואטסאפ</h3>
        <button type="button" class="btn btn--primary" data-act="share">${icon('chat')}שליחה לקבוצה${S.files.length ? ' עם הקבצים' : ''}</button>
        <p class="muted">וואטסאפ נפתח, בוחרים את הקבוצה ולוחצים שליחה. ההודעה גם מועתקת, ואם היא לא הופיעה מדביקים אותה.</p>
        ${S.files.length ? `<div class="send__chips">${S.files.map((f, i) => `<button type="button" class="btn btn--ghost btn--sm" data-act="dl" data-id="${i}">${icon('download')}${esc(f.name)}</button>`).join('')}</div>` : ''}
        <p class="${S.bad ? 'send__err' : 'muted'}" role="status">${esc(S.note)}</p>
        <div class="f"><label for="s-link">קישור ההזמנה לקבוצה${link ? ' (שמור)' : ''}</label><input id="s-link" dir="ltr" placeholder="https://chat.whatsapp.com/..." value="${esc(w.wa_group || '')}"></div>
        <button type="button" class="btn btn--ghost" data-act="link" ${S.busy ? 'disabled' : ''}>${icon('check')}שמירת הקישור</button>
        ${link ? '' : '<p class="muted">את הקבוצה פותחים פעם אחת בוואטסאפ, ומדביקים כאן את קישור ההזמנה שלה.</p>'}
      </section>
      <section class="card set"><h3>לכל אחת בפרטי</h3><p class="muted">כל כפתור פותח צ'אט איתה, וההודעה כבר כתובה. קבצים לא מצטרפים בדרך הזו.</p>
        <div class="group__people send__plain">${all.map(p => `<div class="group__p"><span><b>${esc(p.name)}</b><small class="ltr">${esc(p.phone || '')}</small></span>${p.phone ? `<a class="btn btn--ghost btn--sm" data-act="wa1" data-id="${esc(p.id)}" target="_blank" rel="noopener" href="${esc(wa(p.phone, S.body))}">${icon(S.waDone[p.id] ? 'check' : 'chat')}${S.waDone[p.id] ? 'נפתח' : 'פתיחה'}</a>` : '<small class="muted">אין טלפון</small>'}</div>`).join('')}</div></section>`}`;
  }
  const box = () => document.getElementById('send-root');
  const draw = () => { const b = box(); if (b) b.innerHTML = html(); };
  const say = (t, bad) => { S.note = t; S.bad = Boolean(bad); draw(); };

  view('send', params => {
    const list = h.rows.workshops || [];
    const id = params.get('w') || S.ws || (list[0] || {}).id || '';
    if (!list.some(w => w.id === id)) return h.top('שליחה לקבוצה', '', '#/') + '<section class="card set"><p class="muted">קודם מוסיפים סדנה.</p></section>';
    if (S.ws !== id) {
      Object.assign(S, { ws: id, subject: '', body: '', files: [], off: {}, waDone: {} }); changed();
      try { const k = JSON.parse(sessionStorage.getItem(KEY)); if (k && k.ws === id) Object.assign(S, { subject: k.subject, body: k.body }); } catch { /* ריק */ }
    }
    S.confirm = false; setTimeout(probe, 0);
    return `${h.top('שליחה לקבוצה', ws().name, `#/t/workshops/${esc(id)}`)}<div id="send-root">${html()}</div>`;
  });

  // ---------- שליחה ----------
  function problem() {
    if (!S.subject.trim()) return 'חסר נושא למייל.';
    if (!S.body.trim()) return 'ההודעה ריקה.';
    if (/\[להשלים/.test(S.subject + S.body)) return 'נשאר בהודעה מקום שמסומן "להשלים". ממלאים או מוחקים אותו ואז שולחים.';
    if (size() > MAX) return 'הקבצים גדולים מדי. אפשר עד 12 מ"ב ביחד.';
    return '';
  }
  const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f); });
  async function send(test) {
    const bad = problem();
    if (bad) { S.confirm = false; say(bad, true); return; }
    if (S.busy) return;
    S.busy = test ? 'test' : 'send'; S.note = ''; draw();
    try {
      const files = await Promise.all(S.files.map(async f => ({ name: f.name, type: f.type || 'application/octet-stream', data: await b64(f), inline: Boolean(f.invite) })));
      const r = await h.call('mail', { workshop: S.ws, mid: test ? newId() : S.mid, test: Boolean(test), ids: test ? [] : chosen().map(p => p.id), copy: S.copy, subject: S.subject.trim(), body: S.body.trim(), files });
      S.busy = ''; S.confirm = false;
      if (test) { say('נשלח אלייך מייל בדיקה. כדאי לפתוח אותו ולראות שהכל טוב.'); return; }
      if (r.failed && r.failed.length) { say(`נשלח ל-${r.sent}. לא נשלח אל: ${r.failed.join(', ')}. כדאי לבדוק את הכתובת ולשלוח שוב. מי שכבר קיבלה לא תקבל פעמיים.`, true); return; }
      S.mid = newId();
      S.note = `נשלח ל-${r.sent} נשים.`; S.bad = false;
      try { await h.reload(); } catch { /* הרשימה תתעדכן בסנכרון הבא */ }
      draw();
    } catch (e) {
      S.busy = ''; S.confirm = false;
      say(e.code === 'bad' ? 'שליחת המיילים עוד לא הופעלה בחשבון הגוגל.' : e.code ? e.message : 'החיבור נקטע, ולא בטוח שהכל נשלח. אפשר ללחוץ שוב: מי שכבר קיבלה לא תקבל פעמיים.', true);
    }
  }
  function download(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function share() {
    if (/\[להשלים/.test(S.body)) { say('נשאר בהודעה מקום שמסומן "להשלים". ממלאים או מוחקים אותו ואז שולחים.', true); return; }
    if (!S.body.trim() && !S.files.length) { say('קודם בוחרים נוסח או כותבים הודעה.', true); return; }
    if (S.body && navigator.clipboard) navigator.clipboard.writeText(S.body).catch(() => {});
    const data = { ...(S.body ? { text: S.body } : {}), ...(S.files.length ? { files: S.files } : {}) };
    // בפלאפון: חלון השיתוף, עם הקבצים. במחשב: וואטסאפ עם הטקסט, והקבצים בהורדה
    if (navigator.share && matchMedia('(pointer: coarse)').matches && (!S.files.length || (navigator.canShare && navigator.canShare(data)))) {
      navigator.share(data).then(() => say('ההודעה עברה לוואטסאפ.'), e => { if (e.name !== 'AbortError') say('השיתוף לא נפתח. ההודעה הועתקה, ואפשר להדביק אותה בקבוצה.', true); });
      return;
    }
    window.open(wa('', S.body), '_blank', 'noopener');
    say(S.files.length ? 'וואטסאפ נפתח עם ההודעה. את הקבצים מורידים בכפתורים למטה וגוררים לקבוצה. מהפלאפון הם מצטרפים לבד.' : 'וואטסאפ נפתח עם ההודעה.');
  }

  document.addEventListener('input', e => {
    if (!box() || !box().contains(e.target)) return;
    const k = e.target.dataset.in;
    if (k === 'subject' || k === 'body') { S[k] = e.target.value; const c = S.confirm; changed(); keep(); if (c) { const id = e.target.id, at = e.target.selectionStart; draw(); const n = document.getElementById(id); n.focus(); n.setSelectionRange(at, at); } }
  });
  document.addEventListener('change', e => {
    if (!box() || !box().contains(e.target)) return;
    const t = e.target, k = t.dataset.in;
    if (k === 'body') { draw(); return; } // מעדכן את הקישורים האישיים
    if (k === 'pick') { if (t.checked) delete S.off[t.dataset.id]; else S.off[t.dataset.id] = 1; changed(); draw(); }
    if (k === 'copy') S.copy = t.checked;
    if (k === 'files') {
      const add = [...t.files]; changed();
      if (size() + add.reduce((n, f) => n + f.size, 0) > MAX) { say('הקבצים גדולים מדי. אפשר עד 12 מ"ב ביחד.', true); return; }
      if (S.files.length + add.length > 10) { say('אפשר עד 10 קבצים.', true); return; }
      S.files.push(...add); draw();
    }
  });
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]');
    if (!el || !box() || !box().contains(el)) return;
    const { act, id } = el.dataset;
    if (act === 'tab') { S.tab = id; S.note = ''; S.confirm = false; draw(); }
    if (act === 'tpl') {
      const t = TEMPLATES.find(x => x.id === id);
      if (t.needLink && !groupLink()) { S.tab = 'wa'; say('קודם מדביקים כאן למטה את קישור ההזמנה לקבוצה ושומרים.', true); return; }
      if (S.body.trim() && !TEMPLATES.some(x => x.make(ws())[1] === S.body) && !window.confirm('להחליף את ההודעה שכתבת?')) return;
      [S.subject, S.body] = t.make(ws()); changed(); keep();
      if (t.invite) await addInvite(); else S.files = S.files.filter(f => !f.invite);
      draw();
    }
    if (act === 'invite') { changed(); await addInvite(); draw(); }
    if (act === 'rmfile') { S.files.splice(+id, 1); changed(); draw(); }
    if (act === 'ask') { const bad = problem(); if (bad) say(bad, true); else { S.confirm = true; S.note = ''; draw(); } }
    if (act === 'cancel') { S.confirm = false; draw(); }
    if (act === 'send') send(false);
    if (act === 'test') send(true);
    if (act === 'gmail') {
      const bad = problem(); if (bad) { say(bad, true); return; }
      const g = gmail();
      if (g.long && navigator.clipboard) navigator.clipboard.writeText(g.text).catch(() => {});
      if (g.url.startsWith('mailto:')) location.href = g.url; else window.open(g.url, '_blank', 'noopener');
      say(g.long ? 'ההודעה ארוכה, אז היא הועתקה. מדביקים אותה בתוך המייל שנפתח.' : 'המייל נפתח. נשאר ללחוץ שם "שליחה".');
    }
    if (act === 'share') share();
    if (act === 'dl') download(S.files[+id]);
    if (act === 'wa1') { S.waDone[id] = 1; setTimeout(draw, 300); }
    if (act === 'link') {
      const v = document.getElementById('s-link').value.trim();
      if (v && !/^https:\/\/chat\.whatsapp\.com\/\S+$/.test(v)) { say('הקישור צריך להתחיל ב-https://chat.whatsapp.com/', true); return; }
      S.busy = 'link'; draw();
      try { await h.save('workshops', { ...ws(), wa_group: v }); S.busy = ''; say('הקישור נשמר. עכשיו אפשר לבחור למעלה "הצטרפות לקבוצת הוואטסאפ".'); } catch (err) { S.busy = ''; say(err.message, true); }
    }
  });
})();
