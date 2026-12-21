// מילוי חכם בלי קלוד: הקלטה של הדפדפן, והבנת הטקסט לפי כללים פשוטים בעברית.
(function () {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

  function findDate(text) {
    const d = new Date(); d.setHours(12, 0, 0, 0);
    let m;
    if (/מחרתיים/.test(text)) { d.setDate(d.getDate() + 2); return iso(d); }
    if (/(^|[\s,.])(ל|מ)?מחר(?=$|[\s,.])/.test(text)) { d.setDate(d.getDate() + 1); return iso(d); }
    if ((m = text.match(/(?:^|[^\d.\/-])(\d{1,2})[.\/](\d{1,2})(?:[.\/](\d{2,4}))?(?![\d.\/-])/)) && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12) {
      const y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : d.getFullYear();
      const x = new Date(y, +m[2] - 1, +m[1], 12);
      if (!m[3] && x < new Date(Date.now() - 864e5)) x.setFullYear(y + 1);
      return iso(x);
    }
    if ((m = text.match(/(?:ביום|יום|עד|ב)\s*(ראשון|שני|שלישי|רביעי|חמישי|שישי|שבת)(?=$|[\s,.])/))) {
      d.setDate(d.getDate() + ((DAYS.indexOf(m[1]) - d.getDay() + 7) % 7 || 7)); return iso(d);
    }
    if (/(^|[\s,.])היום(?=$|[\s,.])/.test(text)) return iso(d);
    return '';
  }

  // rows: { leads, signups, workshops }
  function parse(raw, rows) {
    const text = String(raw || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim();
    const phoneRe = /(?:\+?972[\s-]?|0)(?:\d[\s-]?){8,9}(?!\d)/;
    const pm = text.match(phoneRe);
    let phone = pm ? pm[0].replace(/\D/g, '') : '';
    if (phone.startsWith('972')) phone = '0' + phone.slice(3);
    const rest = pm ? text.replace(pm[0], ' , ') : text;

    const all = ['signups', 'leads'].flatMap(t => (rows[t] || []).map(r => ({ t, r })));
    const norm = p => String(p || '').replace(/\D/g, '').replace(/^972/, '0');
    const has = n => n && n.trim().includes(' ') && (' ' + rest.replace(/[,.:]/g, ' ') + ' ').includes(' ' + n.trim() + ' ');
    const hit = (phone && all.find(x => norm(x.r.phone) === phone)) || all.find(x => has(x.r.name));

    const negPaid = /לא שילמה|עוד לא שילמה|טרם שילמה/.test(text);
    const paid = !negPaid && /שילמה|שולם/.test(text);
    const signed = !/לא נרשמה/.test(text) && /נרשמה|הרשמה של/.test(text);
    const table = hit ? hit.t : (paid || negPaid || signed ? 'signups' : 'leads');
    const f = {};
    if (phone && !hit) f.phone = phone;

    if (!hit) {
      let name = '';
      const said = rest.match(/(?:^|[\s,.])(?:קוראים לה|שמה|השם שלה|שמי|קוראים לי|מתעניינת חדשה|נרשמת חדשה|תוסיפי את|להוסיף את)[\s:,-]+([א-ת'"׳״-]+(?: [א-ת'"׳״-]+)?)/);
      if (said) name = said[1];
      else {
        const first = rest.split(/[,.:;!?]/).map(s => s.trim()).find(Boolean) || '';
        name = first.split(' ').slice(0, 4).join(' ');
      }
      const stop = /^(מתעניינת|מתעניין|נרשמה|שילמה|לחזור|רוצה|טלפון|בסדנה|לסדנה|הגיעה|דרך|מ?המלצה|אמרה|ביקשה|היא|מספר|של|על|עוד|לא|היי|שלום|אשמח|אני)$/;
      name = name.replace(/^(?:(?:נרשמה|מתעניינת|היי|שלום)\s+)+/, '');
      const w = []; for (const x of name.split(' ')) { if (stop.test(x) || !/^[א-ת'"׳״-]+$/.test(x)) break; w.push(x); }
      if (w.length) f.name = w.join(' ');
    }

    const open = (rows.workshops || []).filter(w => !/הסתיימה|בוטלה/.test(w.status || ''));
    const words = w => `${w.name} ${w.place || ''}`.split(/[^א-ת]+/).filter(x => x.length > 3);
    const ws = open.find(w => words(w).some(x => rest.includes(x)));
    if (ws) f.workshop = ws.id; else if (!hit && table === 'signups' && open.length === 1) f.workshop = open[0].id;

    const date = findDate(rest);
    if (table === 'leads') {
      if (date) f.followup = date;
      if (/לא רלוונטי|לא מעוניינת/.test(text)) f.status = 'לא רלוונטי';
      else if (hit && (signed || paid)) f.status = 'נרשמה';
      else if (/חושבת|מתלבטת/.test(text)) f.status = 'דיברנו, חושבת';
      else if (/לחזור אליה|להתקשר אליה/.test(text)) f.status = 'לחזור אליה';
      const src = [[/קהילה|קהילת/, 'קהילת הוואטסאפ'], [/וואטסאפ|ווטסאפ|ווצאפ|סטטוס/, 'וואטסאפ'], [/פייסבוק/, 'פייסבוק'], [/אינסטגרם/, 'אינסטגרם'], [/המלצה|המליצה/, 'המלצה'], [/הרצאה/, 'הרצאה'], [/באתר|מהאתר|האתר/, 'האתר']].find(([re]) => re.test(text));
      if (src) f.source = src[1];
    } else {
      if (/ביטלה/.test(text)) f.status = 'ביטלה';
      else if (paid) f.status = /חלק|מקדמה|להשלים|היתר|השאר/.test(text) ? 'שילמה חלק' : 'שילמה';
      else if (negPaid || !hit) f.status = 'נרשמה, לא שילמה';
      if (paid) {
        const money = rest.match(/(\d[\d,]*)\s*(?:₪|ש"ח|ש״ח|שח|שקל)/) || rest.match(/שילמה\s+(\d[\d,]*)/);
        if (money) f.paid = Number(money[1].replace(/,/g, ''));
        const how = [[/פייבוקס/, 'פייבוקס'], [/ביט(?![א-ת])/, 'ביט'], [/העברה/, 'העברה בנקאית'], [/מזומן/, 'מזומן'], [/אשראי/, 'אשראי']].find(([re]) => re.test(text));
        if (how) f.method = how[1];
      }
      if (!hit) f.signed_on = iso(new Date());
      const mail = text.match(/[^\s,<>]+@[^\s,<>]+\.[A-Za-z]{2,}/); if (mail) f.email = mail[0];
    }
    // שום דבר לא הולך לאיבוד: מה שנאמר נשמר בהערות
    f.notes = hit && hit.r.notes ? `${hit.r.notes}\n${text}` : text;
    return { table, id: hit ? hit.r.id : '', fields: f, summary: hit ? `מצאתי את ${hit.r.name}` : 'מילאתי את הפרטים' };
  }

  // הקלטה דרך הדפדפן
  function dictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const cb = { final() {}, partial() {}, state() {} };
    let rec = null;
    return {
      onFinal(f) { cb.final = f; }, onPartial(f) { cb.partial = f; }, onState(f) { cb.state = f; },
      active: () => Boolean(rec),
      async start() {
        if (rec) return;
        const r = rec = new SR(); let reason = 'stopped', interim = '';
        r.lang = 'he-IL'; r.interimResults = true; r.continuous = false;
        r.onresult = e => {
          interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const s = e.results[i][0].transcript;
            if (e.results[i].isFinal) cb.final({ text: ' ' + s.trim() }); else interim += s;
          }
          cb.partial({ text: interim });
        };
        r.onerror = e => { reason = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'not_granted' : e.error === 'aborted' || e.error === 'no-speech' ? 'stopped' : 'error'; };
        r.onend = () => { if (interim) cb.final({ text: ' ' + interim.trim() }); rec = null; cb.partial({ text: '' }); cb.state({ state: 'idle', reason }); };
        try { r.start(); cb.state({ state: 'listening' }); } catch (err) { rec = null; throw err; }
      },
      async stop() { if (rec) { const r = rec; await new Promise(res => { const end = r.onend; r.onend = () => { end(); res(); }; r.stop(); setTimeout(res, 1500); }); } }
    };
  }
  window.SMART = { parse, dictation };
})();
