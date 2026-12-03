'use strict';
/* Teachers' Gate web — v2.0.0. Same screens, services and rules as the Android app.
   Speed: the data of the last visit is kept on the phone and shown at once; fresh data loads in the background. */

// ============================================================ settings
const API_URL = 'https://script.google.com/macros/s/AKfycbw0oU6NGphnjOowb1XWzdHcpESgh0eG78vFlKOhG_iNHF6_5S9mg7QHAPW3OmQiD242tQ/exec';
const VERSION = '2.2.1';
const API_VERSION = '2.2.1';   // must equal API_VERSION in backend/Code.gs; otherwise the server was not redeployed
let serverOutdated = false;
const CENTERS = {
  ouahsnan: { nameAr: 'مركز واحسنان للتكوين و الدعم المدرسي', logo: 'img/logo_ouahsnan.png' },
  green: { nameAr: 'جرين سكول', logo: 'img/logo_green_school.png' },
};
const DESTS = [
  { id: 'home', title: 'الرئيسية', sub: 'لوحة التحكم', icon: 'home', section: '' },
  { id: 'attendance', title: 'حصة اليوم', sub: 'الحضور والغياب والنقاط', icon: 'how_to_reg', section: 'الحصص' },
  { id: 'archive', title: 'الأرشيف', sub: 'كل الحصص المسجلة', icon: 'inventory_2', section: 'الحصص' },
  { id: 'timetable', title: 'استعمال الزمن', sub: 'جدولك في كل المراكز', icon: 'calendar_month', section: 'الحصص' },
  { id: 'notes', title: 'ملاحظاتي', sub: 'ملاحظات حول التلاميذ', icon: 'sticky_note_2', section: 'الملاحظات' },
  { id: 'allnotes', title: 'ملاحظات الأساتذة', sub: 'كل ملاحظات تلاميذك', icon: 'forum', section: 'الملاحظات' },
  { id: 'qr', title: 'تسجيل الحضور', sub: 'الدخول والخروج بـ QR', icon: 'qr_code_scanner', section: 'الإدارة' },
  { id: 'requests', title: 'طلب حصة', sub: 'إضافة أو تأجيل حصة', icon: 'event_repeat', section: 'الإدارة' },
  { id: 'complaints', title: 'الشكايات', sub: 'راسل الإدارة', icon: 'campaign', section: 'الإدارة' },
  { id: 'track', title: 'متابعة طلباتي', sub: 'حالة طلباتك وردود الإدارة', icon: 'timeline', section: 'الإدارة' },
  { id: 'library', title: 'طباعة الدروس', sub: 'عدد النسخ للإدارة', icon: 'print', section: 'الإدارة' },
  { id: 'notifications', title: 'الإشعارات', sub: 'رسائل الإدارة', icon: 'notifications', section: 'الإدارة' },
  { id: 'stats', title: 'إحصائياتي', sub: 'أرقام نشاطك', icon: 'bar_chart', section: 'الأداء' },
  { id: 'howto', title: 'كيف تستعمل التطبيق', sub: 'دليل مبسط خطوة بخطوة', icon: 'menu_book', section: 'عام' },
  { id: 'settings', title: 'الإعدادات', sub: 'المظهر وتحديث البيانات', icon: 'settings', section: 'عام' },
];
const DEST = Object.fromEntries(DESTS.map(d => [d.id, d]));
const SECTION_ORDER = ['الحصص', 'الملاحظات', 'الإدارة', 'الأداء', 'عام'];
const TILE_HIDDEN = ['home', 'notifications', 'qr'];
const NAV = [
  { id: 'home', label: 'الرئيسية', icon: 'home' },
  { id: 'attendance', label: 'الحصة', icon: 'how_to_reg' },
  { id: 'timetable', label: 'الجدول', icon: 'calendar_month' },
  { id: 'archive', label: 'الأرشيف', icon: 'inventory_2' },
  { id: 'menu', label: 'المزيد', icon: 'menu' },
];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر'];
const DAYS_AR = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
// the points and the keypad numbers 1..20 are only for these levels
const POINT_LEVELS = ['الأولى إعدادي', 'الثانية إعدادي', 'الثالثة إعدادي', 'دورة اللغات'];
const HOWTO = [
  { t: 'تسجيل الدخول', i: 'login', s: ['اكتب اسم المستخدم وكلمة المرور.', 'اختر المركز الذي تعمل فيه.', 'تبقى مسجلاً حتى تضغط «تسجيل الخروج».'] },
  { t: 'الصفحة الرئيسية', i: 'home', s: ['بطاقة «حضورك اليوم» وزر QR في الأعلى.', '«حصص اليوم» لهذا المركز فقط. اضغط الحصة لتسجيل حضور تلاميذها.', 'الخدمات في الأسفل.'] },
  { t: 'تسجيل الحضور', i: 'how_to_reg', s: ['اختر المستوى والمادة، ثم المجموعة إن لزم. كل مجموعة لها بداية ونوع ووقت خروج.', 'القائمة: اكتب الرموز أو اضغط الأزرار. لوحة الرموز: اضغط الرمز ثم «التالي».', 'الرموز: P حاضر، A غائب، L متأخر (L(4) أو L12(4))، H واجب، S أُخرج، M مريض، - غير معني، X بدون بيانات.', 'احفظ الحصة. كل مجموعة تُرسل كأنها حصة مستقلة.'] },
  { t: 'تنبيه الإدارة', i: 'warning', s: ['تظهر ملاحظة إذا تكرر عند تلميذ الغياب أو التأخر أكثر من 3 مرات في الشهر، أو أُخرج من حصة ولم يدخل بعدها.', 'أرسله إلى الإدارة في أقرب وقت ليبرّر.'] },
  { t: 'الأرشيف (للاطلاع فقط)', i: 'inventory_2', s: ['لا يمكن تعديل أي حصة من الأرشيف.', 'الفلاتر: الحصص، الشهر، التلاميذ والمجموعات.'] },
  { t: 'استعمال الزمن', i: 'calendar_month', s: ['جدول الأسبوع لكل المراكز. الحصة المسجّلة تظهر بعلامة ✓.'] },
  { t: 'الملاحظات', i: 'sticky_note_2', s: ['«ملاحظاتي»: اكتب ملاحظة لكل تلميذ (30 كلمة كحد أقصى).', '«ملاحظات الأساتذة»: اقرأ كل الملاحظات، وعدّل ملاحظاتك أنت فقط.'] },
  { t: 'QR والطلبات', i: 'qr_code_scanner', s: ['تسجيل الدخول والخروج بالرمز الموجود عند المدخل.', 'طلب حصة، والشكايات، ومتابعة كل طلباتك وردود الإدارة.', 'طباعة الدروس: اختر نوع الورق والحجم والعدد والمستوى ثم أرسل التقرير.'] },
  { t: 'الإحصائيات والإشعارات', i: 'bar_chart', s: ['الإحصائيات تخص المركز الذي تعمل فيه.', 'الإشعارات: رسائل الإدارة. أجب عليها أو أكّد استلامها.'] },
];

// ============================================================ helpers
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').replace(/[ً-ٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().trim();
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full: keep working */ } };
const ico = (name, cls) => '<span class="material-icons-round' + (cls ? ' ' + cls : '') + '">' + name + '</span>';
const wc = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const timeOk = v => /^\d{1,2}:\d{2}$/.test(v || '');
const monthLabel = key => { const p = key.split('-'); return MONTHS[+p[1] - 1] + ' ' + p[0]; };
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const unique = a => [...new Set(a)];
const isMiddle = level => POINT_LEVELS.some(p => norm(p) === norm(level));
function toast(text) {
  const t = $('#toast');
  t.textContent = text; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
}
/** Same grammar as util/GradeCode.kt in the Android app and normalizeCode in backend/Code.gs. */
function validCode(c) {
  const s = (c || '').toUpperCase().replace(/\s/g, '');
  if (s === '' || s === '-' || s === 'A' || s === 'P' || s === 'X') return true;
  if (/^\d{1,2}([.,]\d{1,2})?$/.test(s)) return parseFloat(s.replace(',', '.')) <= 20;
  const m = /^([HSML]+)(P|\d{1,2})?(?:\((\d{1,3})\))?$/.exec(s);
  if (!m) return false;
  const flags = m[1];
  if (new Set(flags.split('')).size !== flags.length) return false;
  if (m[2] && m[2] !== 'P' && parseInt(m[2], 10) > 20) return false;
  if ((flags.indexOf('L') >= 0) !== !!m[3]) return false;          // minutes: required with L, nowhere else
  if (m[3] && (parseInt(m[3], 10) < 1 || parseInt(m[3], 10) > 180)) return false;
  return true;
}
function describe(code) {
  const c = (code || '').toUpperCase();
  if (!c || c === '-') return '';
  if (c === 'X') return 'بدون بيانات';
  if (c === 'A') return 'غائب';
  if (c === 'P') return 'حاضر (P)';
  if (/^[\d.,]+$/.test(c)) return 'نقطة ' + c;
  const p = [];
  if (c.includes('L')) p.push('متأخر');
  if (c.includes('S')) p.push('أُخرج من الحصة');
  if (c.includes('M')) p.push('غادر مريضاً');
  if (c.includes('H')) p.push('بدون واجب');
  return p.join(' + ');
}
function categoryOf(code) {
  const v = (code || '').toUpperCase();
  if (!v || v === '-' || v === 'X') return 'none';
  if (v === 'A') return 'absent';
  if (v.includes('L')) return 'late';
  if (/[HSM]/.test(v)) return 'other';
  return 'present';
}
function chipFor(code) {
  const v = (code || '').toUpperCase();
  let cls = 'ok';
  if (!v || v === '-' || v === 'X') cls = 'none';
  else if (v === 'A') cls = 'abs';
  else if (v.includes('L')) cls = 'late';
  else if (/[HSM]/.test(v)) cls = 'oth';
  return '<span class="gc ' + cls + '">' + esc(v || 'X') + '</span>';
}
const skel = () => '<div class="skeleton"></div>';
const card = (icoName, title, body, tint) =>
  '<section class="card"><header class="card-head"><div class="iconTile ' + (tint || 'a') + '">' + ico(icoName) + '</div><b class="grow">' + title + '</b></header>' + body + '</section>';
const banner = (icoName, title, sub) =>
  '<div class="banner"><span class="deco1"></span><span class="deco2"></span><div class="row"><div class="ic">' + ico(icoName) + '</div>' +
  '<div class="txt"><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>' +
  '<div class="wm"><img src="' + CENTERS[S.center].logo + '" alt=""></div></div>';
const assignmentsOf = () => (S.data['as:' + S.center] || { assignments: [] }).assignments || [];
const levelsOf = () => unique(assignmentsOf().map(x => x.level));

// ============================================================ API
async function api(action, body) {
  if (API_URL.indexOf('PASTE') === 0) throw new Error('لم يتم ضبط رابط الخادم في الملف js/app.js (API_URL).');
  const payload = Object.assign({ action: action }, body || {});
  if (action !== 'login' && S.session) { payload.username = S.session.username; payload.token = S.session.token; }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30000);
  try {
    const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctl.signal });
    const data = await res.json();
    if (data.apiVersion !== undefined && data.apiVersion !== API_VERSION && !serverOutdated) {
      serverOutdated = true;
      paint();
    }
    if (data.error) {
      if (/انتهت الجلسة/.test(data.error)) logout(true);
      throw new Error(data.error);
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('الاتصال بطيء جداً. حاول مرة أخرى.');
    if (e instanceof TypeError) throw new Error('لا يوجد اتصال بالإنترنت. تُعرض آخر بيانات محفوظة.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Stale-while-revalidate: the saved copy is returned at once when it exists, and refreshed in the background. */
async function swr(key, fetcher, maxAgeMs) {
  const k = 'tg.c.' + key;
  const saved = load(k);
  if (saved && saved.v !== undefined) S.data[key] = saved.v;
  const fresh = saved && Date.now() - saved.at < maxAgeMs;
  if (fresh) return saved.v;
  const p = fetcher().then(v => { S.data[key] = v; save(k, { at: Date.now(), v: v }); return v; });
  if (saved) {
    p.then(() => refreshSoon()).catch(() => { /* offline: keep the saved copy */ });
    return saved.v;
  }
  return p;
}

/** Repaints after a background refresh, but never while the teacher is typing in a field. */
function refreshSoon() {
  const a = document.activeElement;
  if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT')) { S.pending = true; return; }
  paint();
}

/** Loads what a screen needs; returns at once when the saved copy is recent. */
async function ensure(dest) {
  const c = S.center;
  const jobs = [];
  if (['home', 'attendance', 'timetable'].includes(dest)) jobs.push(swr('tt', () => api('timetable'), 120000));
  if (['home', 'attendance', 'archive', 'notes', 'allnotes'].includes(dest)) jobs.push(swr('as:' + c, () => api('assignments', { center: c }), 900000));
  if (dest === 'home' || dest === 'qr') jobs.push(swr('qr:' + c, () => api('qrToday', { center: c }), dest === 'qr' ? 0 : 60000));
  if (dest === 'library') jobs.push(swr('lib:' + c, () => api('libraryOptions', { center: c }), 86400000));
  if (dest === 'stats') jobs.push(swr('stats:' + c, () => api('stats', { center: c }), 300000));
  if (dest === 'notifications') jobs.push(swr('ads:' + c, () => api('ads', { center: c }), 60000));
  if (dest === 'track') jobs.push(swr('track:' + c, () => api('track', { center: c }), 60000));
  await Promise.all(jobs);
}

/** After the login: keep the lists of today on the phone (students of every subject), in the background. */
async function prefetchAll() {
  try {
    await ensure('attendance');
    for (const x of assignmentsOf().slice(0, 10)) {
      const key = 'st:' + S.center + ':' + x.level + ':' + x.subject + ':' + todayKey();
      if (load('tg.c.' + key)) continue;
      const r = await api('students', { center: S.center, level: x.level, subject: x.subject });
      save('tg.c.' + key, { at: Date.now(), v: r });
    }
  } catch (e) { /* best effort */ }
}

// ============================================================ state
const freshAtt = () => ({
  assignment: null, selected: null, students: [], flags: {}, groups: [], done: [], today: { details: {}, exits: {} },
  entries: {}, codes: {}, keypad: false, kIdx: 0, busy: false, flagList: null, flagKey: null, draftKey: null,
  lateOpen: false, lateMinutes: '', loading: false, catOpen: null,
});
const S = {
  session: load('tg.session'),
  center: load('tg.center'),
  dest: 'home',
  drawer: false,
  pending: false,
  data: {},
  form: {},
  ans: {},
  att: freshAtt(),
  arch: { level: null, data: null, mode: 'all', month: '', group: '', q: '' },
  notes: { newKey: null, newLevel: null, newSubject: null, newData: null, draft: {} },
  all: { level: null, data: null, mode: 'all', edit: null, draft: {} },
  cam: null, camTimer: null,
  theme: localStorage.getItem('tg.theme') || 'system',
};

// ============================================================ shell
function paint() {
  const app = $('#app');
  S.pending = false;
  if (!S.session) { document.body.dataset.center = ''; app.innerHTML = loginView(); return; }
  if (!S.center) { document.body.dataset.center = ''; app.innerHTML = pickView(); return; }
  document.body.dataset.center = S.center;
  const d = DEST[S.dest] || DEST.home;
  app.innerHTML = topbarHtml(d) + '<main class="content">' + serverNotice() + contentOf(S.dest) + '</main>' + bottomNavHtml(d) + drawerHtml() + flagOverlay() + lateOverlay() + catOverlay();
}

function topbarHtml(d) {
  const multi = S.session.teacher.centers.length > 1;
  return '<header class="topbar">' +
    '<button class="ib" data-act="drawer" aria-label="القائمة">' + ico('menu') + '</button>' +
    '<div class="logo-badge"><img src="' + CENTERS[S.center].logo + '" alt=""></div>' +
    '<div class="titles"><b>' + esc(d.title) + '</b><span>' + esc(CENTERS[S.center].nameAr) + '</span></div>' +
    '<button class="ib" data-act="refresh" aria-label="تحديث">' + ico('refresh') + '</button>' +
    '<button class="ib" data-act="go" data-d="notifications" aria-label="الإشعارات">' + ico('notifications') + '</button>' +
    (multi ? '<button class="ib" data-act="swap" aria-label="تبديل المركز">' + ico('swap_horiz') + '</button>' : '') +
    '</header>';
}

function bottomNavHtml(d) {
  return '<nav class="bottomnav">' + NAV.map(n => {
    const on = n.id === 'menu' ? S.drawer : d.id === n.id;
    return '<button class="' + (on ? 'on' : '') + '" data-act="' + (n.id === 'menu' ? 'drawer' : 'go') + '" data-d="' + n.id + '">' +
      '<span class="pill-ic">' + ico(n.icon) + '</span>' + esc(n.label) + '</button>';
  }).join('') + '</nav>';
}

function drawerHtml() {
  const t = S.session.teacher;
  const multi = t.centers.length > 1;
  let items = '<button class="ditem ' + (S.dest === 'home' ? 'on' : '') + '" data-act="go" data-d="home">' + ico(DEST.home.icon) + esc(DEST.home.title) + '</button>';
  SECTION_ORDER.forEach(sec => {
    const list = DESTS.filter(x => x.section === sec);
    if (!list.length) return;
    items += '<div class="drawer-sec">' + esc(sec) + '</div>' + list.map(x =>
      '<button class="ditem ' + (S.dest === x.id ? 'on' : '') + '" data-act="go" data-d="' + x.id + '">' + ico(x.icon) + esc(x.title) + '</button>').join('');
  });
  return '<div class="scrim ' + (S.drawer ? 'open' : '') + '" data-act="closeDrawer"></div>' +
    '<aside class="drawer ' + (S.drawer ? 'open' : '') + '">' +
    '<div class="drawer-head"><div class="logo-badge"><img src="' + CENTERS[S.center].logo + '" alt=""></div>' +
    '<b>' + esc(t.arabicName || t.name) + '</b><span>' + esc(CENTERS[S.center].nameAr) + '</span>' +
    '<div class="chip-version"><span>الإصدار ' + VERSION + '</span><span class="new">جديد ✦</span></div></div>' +
    '<div class="drawer-body">' + items + '</div>' +
    '<div class="drawer-foot">' +
    (multi ? '<button class="ditem" data-act="swap">' + ico('swap_horiz') + 'تبديل المركز</button>' : '') +
    '<button class="ditem danger" data-act="logout">' + ico('logout') + 'تسجيل الخروج</button></div></aside>';
}

const CAT_TITLE = { present: 'الحاضرون', absent: 'الغائبون', late: 'المتأخرون', other: 'حالات أخرى (H / S / M)', none: 'بدون بيانات (X / فارغ / -)' };
/** Tapping a box of the summary lists its students with their codes (the APK does the same). */
function catOverlay() {
  const cat = S.att.catOpen;
  if (!cat || S.dest !== 'attendance') return '';
  const list = attOrder().filter(s => categoryOf(S.att.codes[s.row]) === cat);
  const rows = list.length
    ? list.map(s => '<div class="row note-line"><div class="grow"><b>' + esc(s.name) + '</b></div><span class="pill soft">' + esc(S.att.codes[s.row] || 'X') + '</span></div>').join('')
    : '<div class="muted">لا يوجد تلاميذ في هذه الخانة.</div>';
  // a tap inside the white box does nothing; only the dark background or the close button closes it (see actions.catClose)
  return '<div class="overlay" data-act="catClose"><div class="sheet">' +
    '<div class="row" style="margin-bottom:10px"><b class="grow" style="font-size:17px">' + esc(CAT_TITLE[cat] || '') + '</b><span class="pill">' + list.length + '</span></div>' +
    rows + '<button class="btn alt" data-act="catClose" style="margin-top:12px">إغلاق</button></div></div>';
}

function flagOverlay() {
  if (S.dest !== 'attendance' || !S.att.flagList) return '';
  return '<div class="overlay" data-act="closeFlags"><div class="sheet">' +
    '<div class="row" style="margin-bottom:8px">' + ico('warning', 'err') + '<b class="grow" style="font-size:17px">ملاحظة: تلاميذ يجب إرسالهم إلى الإدارة</b></div>' +
    '<div class="muted" style="margin-bottom:10px">أرسل هؤلاء التلاميذ إلى الإدارة في أقرب وقت لتبرير وضعيتهم، قبل تسجيل غياب اليوم. (احتساب شهر ' + esc(monthLabel(todayKey().slice(0, 7))) + ')</div>' +
    S.att.flagList.map(f => '<div class="flag-line"><b>' + esc(f.name) + '</b><div class="flagtxt">' + esc(f.reasons.join(' • ')) + '</div></div>').join('') +
    '<button class="btn" style="margin-top:8px" data-act="closeFlags">فهمت</button></div></div>';
}

function lateOverlay() {
  if (!S.att.lateOpen) return '';
  // the overlay closes only when the dark background itself is tapped (see actions.lateCancel)
  return '<div class="overlay" data-act="lateCancel"><div class="sheet">' +
    '<div class="row" style="margin-bottom:10px">' + ico('timer', 'warn') + '<b class="grow" style="font-size:17px">كم دقيقة تأخّر التلميذ؟</b></div>' +
    '<div class="field"><label>الدقائق</label><input class="input" type="number" inputmode="numeric" min="1" max="180" data-late value="' + esc(S.att.lateMinutes) + '" placeholder="مثلاً 4"></div>' +
    '<div class="chips" style="margin-top:10px">' + ['5', '10', '15', '20', '30'].map(m => '<button class="chip ' + (S.att.lateMinutes === m ? 'on' : '') + '" data-act="lateQuick" data-m="' + m + '">' + m + '</button>').join('') + '</div>' +
    '<div class="hint" style="margin-top:10px">الرمز: L(' + esc(S.att.lateMinutes || 'الدقائق') + ') — وإذا كان للتلميذ نقطة تُكتب قبل الدقائق: L12(4)</div>' +
    '<div class="row" style="margin-top:14px"><button class="btn alt" data-act="lateCancel">إلغاء</button><button class="btn" data-act="lateOk">تأكيد</button></div></div></div>';
}

function contentOf(dest) {
  const views = {
    home: viewHome, attendance: viewAttendance, archive: viewArchive, timetable: viewTimetable,
    notes: viewNotes, allnotes: viewAllNotes, qr: viewQr, requests: viewRequests, complaints: viewComplaints,
    track: viewTrack, library: viewLibrary, notifications: viewNotifications, stats: viewStats,
    howto: viewHowTo, settings: viewSettings,
  };
  return (views[dest] || viewHome)();
}

// ============================================================ login and centre choice
function loginView() {
  return '<div class="login"><div class="brand">' +
    '<div class="brand-logos"><div class="logo-badge big"><img src="img/logo_ouahsnan.png" alt=""></div>' +
    '<div class="logo-badge big"><img src="img/logo_green_school.png" alt=""></div></div>' +
    '<b>Teachers\' Gate</b><span>بوابة الأساتذة</span></div>' +
    '<form data-form="login" class="login-card"><div class="field"><label>اسم المستخدم</label><input class="input" id="lu" autocapitalize="none" autocomplete="username" required></div>' +
    '<div class="field"><label>كلمة المرور</label><input class="input" id="lp" type="password" autocomplete="current-password" required></div>' +
    '<button class="btn" type="submit" id="lbtn">تسجيل الدخول</button></form></div>';
}
function pickView() {
  const t = S.session.teacher;
  return '<header class="topbar"><div class="titles" style="margin-inline-start:12px"><b>اختر المركز</b><span>' + esc(t.arabicName || t.name) + '</span></div>' +
    '<button class="ib" data-act="logout" aria-label="تسجيل الخروج">' + ico('logout') + '</button></header>' +
    '<div class="pick">' + t.centers.map(c =>
      '<button data-act="setCenter" data-c="' + c + '"><div class="logo-badge"><img src="' + CENTERS[c].logo + '" alt=""></div><div><b>' + esc(CENTERS[c].nameAr) + '</b></div></button>').join('') + '</div>';
}

// ============================================================ home
function clockCard(t) {
  return '<section class="card"><header class="card-head">' + ico('qr_code_scanner', 'pr') + '<b class="grow">حضورك اليوم</b>' +
    '<button class="btn small-btn" data-act="go" data-d="qr">' + ico('qr_code_scanner') + 'QR</button></header>' +
    (t ? '<div class="clock"><div class="cell"><span class="muted">الدخول</span><b>' + esc(t.clockIn || '—') + '</b></div>' +
      '<div class="cell"><span class="muted">الخروج</span><b>' + esc(t.clockOut || '—') + '</b></div></div>' : skel()) + '</section>';
}
function lessonCard(l, idx) {
  return '<button class="lesson ' + (l.recorded ? 'done' : '') + '" data-act="openTT" data-i="' + idx + '">' +
    '<span class="time">' + esc(l.start) + (l.end ? ' – ' + esc(l.end) : '') + (l.recorded ? '  ✓' : '') + '</span>' +
    '<span class="sub">' + esc(l.subject) + '</span>' +
    '<span class="meta">' + esc(l.level) + (l.group ? ' • ' + esc(l.group) : '') + ' • ' + esc(CENTERS[l.center].nameAr) + '</span>' +
    '<span class="act">' + ico(l.recorded ? 'check_circle' : 'arrow_back') + (l.recorded ? 'مسجّلة — تعديل الحضور' : 'تسجيل الحضور') + '</span></button>';
}
function viewHome() {
  const c = S.center;
  const tt = S.data.tt;
  let h = clockCard(S.data['qr:' + c]);
  h += '<div class="sect">حصص اليوم</div>';
  if (!tt) h += skel();
  else {
    const today = todayKey();
    const all = tt.lessons.filter(l => l.date === today);
    const here = all.filter(l => l.center === c);
    const other = all.filter(l => l.center !== c);
    if (!here.length) {
      h += '<div class="card"><div class="row"><div class="iconTile" style="background:var(--surface-variant);color:var(--muted)">' + ico('event_busy') + '</div>' +
        '<div class="grow"><b>اليوم لا توجد لك حصص في هذا المركز.</b><div class="small" style="margin-top:3px">' +
        (other.length ? 'لديك حصص اليوم في ' + esc(CENTERS[other[0].center].nameAr) + '. انتقل إلى ذلك المركز.' : 'اليوم يوم راحة.') + '</div></div></div></div>';
    } else {
      h += '<div class="small">اضغط على الحصة لتسجيل حضور تلاميذها</div><div class="hscroll">' +
        here.map(l => lessonCard(l, tt.lessons.indexOf(l))).join('') + '</div>';
    }
  }
  h += '<div class="sect">الخدمات</div><div class="tiles2">' + DESTS.filter(d => !TILE_HIDDEN.includes(d.id)).map((d, i) =>
    '<button class="tile" data-act="go" data-d="' + d.id + '"><div class="iconTile ' + (i % 2 ? 'b' : 'a') + '">' + ico(d.icon) + '</div>' +
    '<div><b>' + esc(d.title) + '</b><span class="s">' + esc(d.sub) + '</span></div></button>').join('') + '</div>';
  return h;
}

// ============================================================ timetable
function viewTimetable() {
  const tt = S.data.tt;
  if (!tt) return skel();
  const html = DAYS_AR.map((dn, dow) => {
    const items = tt.lessons.map((l, i) => ({ l: l, i: i })).filter(x => x.l.dow === dow)
      .sort((a, b) => (a.l.start || '').localeCompare(b.l.start || ''));
    if (!items.length) return '';
    return '<div class="sect">' + dn + '</div>' + items.map(x => lessonCard(x.l, x.i)).join('');
  }).join('');
  return html || '<div class="card muted">لا توجد حصص في جدولك هذا الأسبوع.</div>';
}

// ============================================================ attendance
/** The listed students who are in this group. A student in several groups is in each of them (as in the APK). */
function membersOf(g, list) {
  const names = new Set((g.students || []).map(n => norm(n)));
  return list.filter(s => names.has(norm(s.name)));
}

/**
 * Blocks of the send (same rules as AttendanceViewModel.blocks in the APK):
 *  - a group is selected -> its members only, even those who are also in another group;
 *  - no group selected -> one block per group in the order of the Grouping tab; a student in several groups is sent
 *    once, with the first of them; a student in no group joins the first group;
 *  - no groups for this subject -> the whole class.
 * The order of archiving decides the exit rows (see slotForLabel).
 */
function attBlocks(onlySelected) {
  const a = S.att;
  const list = a.students || [];
  if (!a.groups.length) return [{ label: 'الكل', group: null, students: list }];
  if (onlySelected && a.selected) {
    const g = a.groups.find(x => x.name === a.selected);
    return g ? [{ label: g.name, group: g, students: membersOf(g, list) }] : [];
  }
  const sets = a.groups.map(g => new Set((g.students || []).map(n => norm(n))));
  const firstOf = s => sets.findIndex(set => set.has(norm(s.name)));
  const out = [];
  a.groups.forEach((g, i) => {
    const members = list.filter(s => { const k = firstOf(s); return k === i || (k < 0 && i === 0); });
    if (members.length) out.push({ label: g.name, group: g, students: members });
  });
  return out;
}

/** One block per group with all its members: the start, type and exit of every group are prefilled from these. */
function allGroupBlocks() {
  const a = S.att;
  const list = a.students || [];
  if (!a.groups.length) return [{ label: 'الكل', group: null, students: list }];
  return a.groups.map(g => ({ label: g.name, group: g, students: membersOf(g, list) }));
}
const attOrder = () => attBlocks(true).flatMap(b => b.students);

/**
 * The exit row of a group = 4 + its slot (1 = row 5, 2 = row 6, 3 = row 7). The slot is the order of archiving:
 * a group archived today keeps its slot; a new group takes the first free slot. Same rule as the Android app.
 */
function slotForLabel(label) {
  const today = S.att.today || { details: {}, exits: {} };
  const det = today.details || {};
  const key = norm(label);
  if (det[key] && det[key].slot) return det[key].slot;
  const used = {};
  Object.keys(det).forEach(k => { if (det[k].slot) used[det[k].slot] = true; });
  for (let k = 1; k <= 3; k++) {
    if (!used[k] && !(today.exits || {})[k]) return k;
  }
  return null;
}
function predictedPill(label) {
  const slot = slotForLabel(label);
  return slot ? '<span class="pill">السطر ' + (4 + slot) + '</span>' : '<span class="pill err">لا يوجد سطر متاح</span>';
}
function serverNotice() {
  if (!serverOutdated) return '';
  return '<div class="notice err"><b>الخادم يحتاج تحديثاً.</b> انسخ backend/Code.gs من النسخة الجديدة في Apps Script ثم انشر «نسخة جديدة». حتى ذلك الحين لا تُضمن النتائج.</div>';
}
const attCurrent = () => attOrder()[S.att.kIdx] || null;
function entry(label) {
  return S.att.entries[label] || (S.att.entries[label] = { start: '', end: '', type: '', exit: '' });
}
function lessonFor(lessons, g) {
  return lessons.find(l => g && norm(l.group) === norm(g.name)) ||
    lessons.find(l => !g || !l.group) || lessons[0] || null;
}
function prefillEntries() {
  const a = S.att.assignment;
  if (!a) return;
  const today = S.att.today || { details: {}, exits: {}, codes: {} };
  // codes already written today show again; a draft typed on this device wins (applied at the end)
  Object.keys(today.codes || {}).forEach(row => { if (!S.att.codes[row]) S.att.codes[row] = today.codes[row]; });
  const lessons = S.data.tt ? S.data.tt.lessons.filter(l => l.center === S.center && l.date === todayKey() &&
    norm(l.level) === norm(a.level) && norm(l.subject) === norm(a.subject)) : [];
  allGroupBlocks().forEach(b => {
    if (S.att.entries[b.label]) return;
    const lesson = lessonFor(lessons, b.group) || {};
    const saved = today.details[norm(b.label)] || {};
    S.att.entries[b.label] = {
      start: saved.start || lesson.start || '',
      end: lesson.end || '',
      type: saved.type || lesson.type || '',
      exit: (slotForLabel(b.label) && today.exits[slotForLabel(b.label)]) || '',
    };
  });
  const d = S.att.draftKey ? load(S.att.draftKey) : null;
  if (d) {
    Object.assign(S.att.codes, d.codes || {});
    Object.keys(d.entries || {}).forEach(k => { S.att.entries[k] = Object.assign({}, S.att.entries[k] || {}, d.entries[k]); });
  }
}
function saveDraft() {
  if (S.att.draftKey) save(S.att.draftKey, { codes: S.att.codes, entries: S.att.entries });
}
const draftKeyOf = a => ['tg.draft', S.center, S.session.username, a.level, a.subject, todayKey()].join('|');

function applyStudents(r) {
  S.att.students = r.students;
  S.att.flags = r.flags;
  S.att.groups = r.groups;
  S.att.done = r.doneGroups;
  S.att.today = r.today || { details: {}, exits: {} };
  if (!S.att.flagKey && Object.keys(S.att.flags).length) {
    S.att.flagKey = 'shown';
    S.att.flagList = Object.values(S.att.flags);
  }
  prefillEntries();
}

async function selectAssign(a, lesson) {
  S.att = freshAtt();
  S.att.assignment = a;
  S.att.draftKey = draftKeyOf(a);
  const key = 'st:' + S.center + ':' + a.level + ':' + a.subject + ':' + todayKey();
  const cachedCopy = load('tg.c.' + key);
  if (cachedCopy) applyStudents(cachedCopy.v);   // shown at once
  S.att.loading = !cachedCopy;
  paint();
  try {
    const r = await api('students', { center: S.center, level: a.level, subject: a.subject });
    save('tg.c.' + key, { at: Date.now(), v: r });
    if (S.att.assignment !== a) return;           // the teacher chose another subject meanwhile
    applyStudents(r);
  } catch (e) { toast(e.message); }
  S.att.loading = false;
  if (lesson) {
    const g = S.att.groups.find(x => norm(x.name) === norm(lesson.group));
    if (g) S.att.selected = g.name;
    if (lesson.type) entry(lesson.group || 'الكل').type = lesson.type;
  }
  prefillEntries();
  paint();
}

async function reloadStudents() {
  const a = S.att.assignment;
  if (!a) return;
  const r = await api('students', { center: S.center, level: a.level, subject: a.subject });
  applyStudents(r);
  save('tg.c.st:' + S.center + ':' + a.level + ':' + a.subject + ':' + todayKey(), { at: Date.now(), v: r });
}

function attLegend() {
  return '<details class="card legend"><summary>' + ico('info') + '<b>دليل الرموز</b></summary><div class="legend-body">' +
    legendLine('P', 'var(--ok)', 'حاضر', 'P') + legendLine('A', 'var(--err)', 'غائب', 'A') +
    legendLine('L', 'var(--warn)', 'متأخر', 'L(4) بدون نقطة — L12(4) مع النقطة') + legendLine('S', 'var(--blue)', 'طُرد من الحصة', 'S أو S12') +
    legendLine('M', 'var(--blue)', 'غادر مريضاً', 'M أو M10') + legendLine('H', 'var(--secondary)', 'بدون واجب', 'H أو H11') +
    legendLine('-', 'var(--outline)', 'غير معني', '«-»') + legendLine('X', 'var(--outline)', 'بدون بيانات', 'الخانة الفارغة تُرسل «X»') +
    (isMiddle(S.att.assignment.level) ? legendLine('1–20', 'var(--blue)', 'النقطة', 'من 1 إلى 20') : '') + '</div></details>';
}
function legendLine(k, color, title, rule) {
  return '<div class="legend-line"><span class="k" style="color:' + color + ';background:color-mix(in srgb,' + color + ' 14%,transparent)">' + esc(k) + '</span>' +
    '<div class="grow"><b>' + esc(title) + '</b><div class="small">' + esc(rule) + '</div></div></div>';
}

function blocksCard(blocks) {
  const types = (S.data['as:' + S.center] || {}).lessonTypes || [];
  return card('info', 'معلومات الحصة', '<p class="hint" style="margin:-4px 0 10px">البداية والنوع والخروج لكل مجموعة. الخروج يُكتب في السطر 5 للمجموعة 1، و6 للمجموعة 2، و7 للمجموعة 3.</p>' +
    blocks.map((b, i) => {
      const e = entry(b.label);
      const list = e.type && types.indexOf(e.type) < 0 ? types.concat([e.type]) : types;
      return (i ? '<hr class="sep">' : '') +
        '<div class="row block-head"><b class="grow">' + esc(b.label) + '</b><span class="pill soft">' + b.students.length + ' تلميذ</span>' + predictedPill(b.label) + '</div>' +
        '<div class="row"><div class="grow field"><label>البداية</label><input class="input" type="time" data-entry="' + esc(b.label) + '|start" value="' + esc(e.start) + '"></div>' +
        '<div class="grow field"><label>النهاية</label><input class="input" type="time" data-entry="' + esc(b.label) + '|end" value="' + esc(e.end) + '"></div></div>' +
        '<div class="field" style="margin-top:10px"><label>وقت خروج ' + esc(b.label) + '</label><input class="input" type="time" data-entry="' + esc(b.label) + '|exit" value="' + esc(e.exit) + '"></div>' +
        '<div class="field" style="margin-top:10px"><label>نوع الحصة</label><div class="chips">' + list.map(t =>
          '<button class="chip ' + (e.type === t ? 'on' : '') + '" data-act="attType" data-l="' + esc(b.label) + '" data-t="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div></div>';
    }).join('') +
    '<p class="hint" style="margin-top:10px">إذا تُرك وقت الخروج فارغاً يُستعمل وقت نهاية الحصة.</p>');
}

function studentRow(s, index) {
  const code = S.att.codes[s.row] || '';
  const flag = S.att.flags[s.row];
  const hint = flag ? '<div class="flagtxt">⚠ للإدارة في أقرب وقت: ' + esc(flag.reasons.join(' • ')) + '</div>' : (describe(code) ? '<div class="hint">' + esc(describe(code)) + '</div>' : '');
  return '<div class="srow ' + (flag ? 'flag' : '') + '" data-row="' + s.row + '"><div class="top"><span class="idx">' + index + '</span>' +
    '<div class="grow"><b>' + esc(s.name) + '</b>' + hint + '</div>' +
    '<input class="code" data-code="' + s.row + '" value="' + esc(code) + '" autocapitalize="characters" placeholder="X"></div>' +
    '<div class="quick">' + quickButtons(s.row) + '</div></div>';
}
function quickButtons(row) {
  const code = (S.att.codes[row] || '').toUpperCase();
  return ['A', 'L', 'H', 'S', 'M', '-', 'X'].map(f => {
    const on = (f === 'A' || f === '-' || f === 'X') ? code === f : code.includes(f);
    return '<button class="qb ' + f + ' ' + (on ? 'on' : '') + '" data-act="quick" data-row="' + row + '" data-f="' + f + '">' + f + '</button>';
  }).join('');
}
function paintRow(row) {
  const el = document.querySelector('.srow[data-row="' + row + '"]');
  if (!el) return;
  el.querySelector('.quick').innerHTML = quickButtons(row);
  const code = S.att.codes[row] || '';
  const flag = S.att.flags[row];
  const slot = el.querySelector('.grow');
  const name = slot.querySelector('b') ? slot.querySelector('b').textContent : '';
  slot.innerHTML = '<b>' + esc(name) + '</b>' + (flag ? '<div class="flagtxt">⚠ للإدارة في أقرب وقت: ' + esc(flag.reasons.join(' • ')) + '</div>' : (describe(code) ? '<div class="hint">' + esc(describe(code)) + '</div>' : ''));
}

function summaryHtml() {
  const counts = { present: 0, absent: 0, late: 0, other: 0, none: 0 };
  attOrder().forEach(s => { counts[categoryOf(S.att.codes[s.row])]++; });
  return [['present', 'حاضر', 'var(--ok)'], ['absent', 'غائب', 'var(--err)'], ['late', 'متأخر', 'var(--warn)'], ['other', 'أخرى', 'var(--blue)'], ['none', 'بدون بيانات', 'var(--muted)']]
    .map(x => '<div class="stat" data-act="catOpen" data-c="' + x[0] + '" style="color:' + x[2] + '"><b>' + counts[x[0]] + '</b><span>' + x[1] + '</span></div>').join('');
}
function refreshSummary() {
  const el = document.getElementById('summary');
  if (el) el.innerHTML = summaryHtml();
}

function listPanel(blocks) {
  let idx = 0;
  return blocks.map(b => {
    const head = blocks.length > 1 ? '<div class="sect">' + esc(b.label) + '</div>' : '<div class="row"><div class="grow sect">التلاميذ (' + b.students.length + ')</div></div>';
    return head + b.students.map(s => studentRow(s, ++idx)).join('');
  }).join('');
}

// ---- keypad (one student at a time)
const FLAG_ORDER = ['H', 'L', 'S', 'M'];
function partsOf(code) {
  const c = (code || '').trim().toUpperCase();
  if (!c) return { special: '', flags: new Set(), grade: '', minutes: '' };
  if (['A', 'P', '-', 'X'].indexOf(c) >= 0) return { special: c, flags: new Set(), grade: '', minutes: '' };
  const m = /^([HLSM]*)(\d{1,2})?(?:\((\d{1,3})\))?$/.exec(c);
  if (!m) return { special: '', flags: new Set(), grade: '', minutes: '' };
  return { special: '', flags: new Set(m[1].split('')), grade: m[2] || '', minutes: m[3] || '' };
}
function codeOf(p) {
  if (p.special) return p.special;
  const flags = FLAG_ORDER.filter(f => p.flags.has(f)).join('');
  return flags + (p.grade || '') + (p.flags.has('L') && p.minutes ? '(' + p.minutes + ')' : '');
}
const curCode = () => { const s = attCurrent(); return s ? (S.att.codes[s.row] || '') : ''; };
function setCur(code) {
  const s = attCurrent();
  if (!s) return;
  S.att.codes[s.row] = code;
  saveDraft();
}
function keypadNumber(n) { const p = partsOf(curCode()); setCur(codeOf({ special: '', flags: p.flags, grade: String(n), minutes: p.minutes })); }
function keypadFlag(f) {
  const p = partsOf(curCode());
  const flags = new Set(p.special ? [] : p.flags);
  let minutes = p.special ? '' : p.minutes;
  if (flags.has(f)) { flags.delete(f); if (f === 'L') minutes = ''; } else flags.add(f);
  setCur(codeOf({ special: '', flags: flags, grade: p.special ? '' : p.grade, minutes: minutes }));
}
/** Writes L with its minutes for one row; the flags and the point already there are kept. */
function setLate(row, minutes) {
  const p = partsOf(S.att.codes[row] || '');
  const flags = new Set(p.special ? [] : p.flags);
  flags.add('L');
  S.att.codes[row] = codeOf({ special: '', flags: flags, grade: p.special ? '' : p.grade, minutes: String(minutes).replace(/\D/g, '') });
  saveDraft();
}
function keypadLate(minutes) {
  const s = attCurrent();
  if (s) setLate(s.row, minutes);
}
function keypadPanel() {
  const s = attCurrent();
  const order = attOrder();
  if (!s) return '<div class="card muted">لا يوجد تلاميذ.</div>';
  const code = curCode();
  const upper = code.toUpperCase();
  const flag = S.att.flags[s.row];
  const nums = isMiddle(S.att.assignment.level);
  const cur = (upper.match(/\d+/) || [''])[0];
  const key = (sym, label, active, color, act, extra) =>
    '<button class="kkey ' + (active ? 'on' : '') + '" style="--kc:' + color + '" data-act="' + act + '" ' + (extra || '') + '><b>' + sym + '</b><span>' + label + '</span></button>';
  return '<section class="card keypad"><div class="row kp-top"><span class="pill soft">' + (S.att.kIdx + 1) + ' / ' + order.length + '</span><span class="grow"></span>' +
    '<span class="small">' + esc(code ? (describe(code) || code) : 'بدون رمز — سيُسجَّل X') + '</span></div>' +
    '<div class="kp-name">' + esc(s.name) + '</div>' +
    (flag ? '<div class="flagtxt" style="text-align:center">⚠ للإدارة في أقرب وقت: ' + esc(flag.reasons.join(' • ')) + '</div>' : '') +
    '<div class="kp-code">' + esc(code || '—') + '</div>' +
    '<div class="kp-row">' +
    key('P', 'حاضر', upper === 'P', 'var(--ok)', 'kSym', 'data-s="P"') +
    key('A', 'غائب', upper === 'A', 'var(--err)', 'kSym', 'data-s="A"') +
    key('L', 'متأخر', upper.indexOf('L') >= 0, 'var(--warn)', 'kLate') +
    key('H', 'واجب', upper.indexOf('H') >= 0, 'var(--secondary)', 'kFlag', 'data-f="H"') + '</div>' +
    '<div class="kp-row">' +
    key('S', 'طُرد', upper.indexOf('S') >= 0, 'var(--blue)', 'kFlag', 'data-f="S"') +
    key('M', 'مريض', upper.indexOf('M') >= 0, 'var(--blue)', 'kFlag', 'data-f="M"') +
    key('-', 'غير معني', upper === '-', 'var(--outline)', 'kSym', 'data-s="-"') +
    key('X', 'بدون بيانات', upper === 'X', 'var(--outline)', 'kSym', 'data-s="X"') + '</div>' +
    (nums ? '<div class="kp-label">النقطة من 1 إلى 20</div><div class="kp-nums">' + Array.from({ length: 20 }, (_, i) => i + 1).map(n =>
      '<button class="knum ' + (cur === String(n) ? 'on' : '') + '" data-act="kNum" data-n="' + n + '">' + n + '</button>').join('') + '</div>' : '') +
    '<div class="row kp-nav"><button class="btn alt small-btn" data-act="kClear">' + ico('backspace') + 'مسح</button>' +
    '<button class="btn alt small-btn" data-act="kPrev" ' + (S.att.kIdx === 0 ? 'disabled' : '') + '>' + ico('arrow_forward') + 'السابق</button>' +
    '<button class="btn small-btn" data-act="kNext">التالي' + ico('arrow_back') + '</button></div></section>';
}

function viewAttendance() {
  const data = S.data['as:' + S.center];
  const list = assignmentsOf();
  const a = S.att.assignment;
  let h = banner('how_to_reg', 'حصة اليوم', 'الحضور والغياب والنقاط');
  if (!data) return h + skel();
  h += card('school', '1. اختر المستوى والمادة', list.length
    ? '<div class="chips">' + list.map((x, i) => '<button class="chip ' + (a && a.level === x.level && a.subject === x.subject ? 'on' : '') + '" data-act="selAssign" data-i="' + i + '">' + esc(x.level) + ' • ' + esc(x.subject) + '</button>').join('') + '</div>'
    : '<div class="muted">لا توجد مستويات مسندة إليك في هذا المركز.</div>');
  if (!a) return h;
  if (S.att.loading) return h + skel() + skel();
  if (S.att.groups.length) {
    h += card('groups', '2. المجموعة (اختياري)', '<div class="chips">' +
      '<button class="chip ' + (!S.att.selected ? 'on' : '') + '" data-act="selGroup" data-n="">كل التلاميذ</button>' +
      S.att.groups.map(g => '<button class="chip ' + (S.att.selected === g.name ? 'on' : '') + '" data-act="selGroup" data-n="' + esc(g.name) + '">' + esc(g.name) + (S.att.done.indexOf(norm(g.name)) >= 0 ? ' ✓ مسجّلة' : '') + '</button>').join('') + '</div>', 'b');
  }
  const blocks = attBlocks(true);
  h += blocksCard(blocks);
  h += '<div class="chips modes"><button class="chip ' + (!S.att.keypad ? 'on' : '') + '" data-act="setKeypad" data-v="0">' + ico('list') + ' قائمة التلاميذ</button>' +
    '<button class="chip ' + (S.att.keypad ? 'on' : '') + '" data-act="setKeypad" data-v="1">' + ico('dialpad') + ' لوحة الرموز (تالي)</button></div>';
  h += S.att.keypad ? keypadPanel() : listPanel(blocks);
  h += '<div class="stats-row" id="summary">' + summaryHtml() + '</div><p class="hint center">اضغط على أي خانة لرؤية التلاميذ المعنيين</p>';
  h += attLegend();
  h += '<button class="btn" data-act="saveAtt" ' + (S.att.busy ? 'disabled' : '') + '>' + (S.att.busy ? '<span class="spin"></span>' : ico('send') + ' حفظ الحصة') + '</button>' +
    '<p class="hint center">كل مجموعة تُرسل كأنها حصة مستقلة. التلميذ الذي لم يأخذ رمزاً يُسجَّل «X».</p>';
  return h;
}

async function submitAtt() {
  const a = S.att.assignment;
  if (!a || S.att.busy) return;
  const blocks = attBlocks(true).filter(b => b.students.some(s => (S.att.codes[s.row] || '').trim() !== ''));
  if (!blocks.length) return toast('أدخل رمزاً واحداً على الأقل قبل الحفظ.');
  const plan = [];
  const bad = [];
  for (const b of blocks) {
    const grades = {};
    for (const s of b.students) {
      // a blank input stays '': the server writes X only where the sheet cell is empty
      const raw = (S.att.codes[s.row] || '').trim().toUpperCase();
      if (!validCode(raw)) bad.push(s.name);
      grades[s.row] = raw;
    }
    const e = entry(b.label);
    const exit = (e.exit || '').trim() || (e.end || '').trim();
    if (!timeOk((e.start || '').trim())) return toast('أدخل وقت بداية «' + b.label + '» (HH:mm).');
    if (!e.type) return toast('اختر نوع الحصة لـ «' + b.label + '».');
    if (!timeOk(exit)) return toast('أدخل وقت خروج «' + b.label + '» (أو وقت النهاية).');
    plan.push({ b: b, grades: grades, start: e.start.trim(), type: e.type, exit: exit });
  }
  if (bad.length) return toast('رموز غير صالحة: ' + bad.slice(0, 3).join('، ') + '. التأخر يُكتب هكذا: L(4) أو L12(4).');
  S.att.busy = true; paint();
  try {
    for (const p of plan) {
      // one group at a time, in the order shown: the first group archived takes row 5, the next row 6, then row 7
      await api('save', { center: S.center, level: a.level, subject: a.subject, group: p.b.group ? p.b.group.name : null,
        date: todayKey(), start: p.start, type: p.type, exit: p.exit, grades: p.grades });
      p.b.students.forEach(s => { delete S.att.codes[s.row]; });
      saveDraft();
    }
    toast('تم حفظ الحصة');
    S.data.tt = null; localStorage.removeItem('tg.c.tt');
    await reloadStudents();
  } catch (e) { toast(e.message); saveDraft(); }
  S.att.busy = false;
  paint();
}

// ============================================================ archive (read only)
function viewArchive() {
  const levels = levelsOf();
  const a = S.arch;
  let h = banner('inventory_2', 'الأرشيف', 'كل الحصص المسجلة — للاطلاع فقط');
  h += '<div class="scrollchips">' + levels.map(l => '<button class="chip ' + (a.level === l ? 'on' : '') + '" data-act="archLevel" data-l="' + esc(l) + '">' + esc(l) + '</button>').join('') + '</div>';
  if (!a.level) return h + '<div class="card muted">اختر المستوى لعرض حصصه.</div>';
  if (!a.data) return h + skel();
  const d = a.data;
  const months = unique(d.columns.map(c => c.date.slice(0, 7))).sort().reverse();
  const cols = d.columns.filter(c => (a.mode === 'all' || c.owned) && (!a.month || c.date.slice(0, 7) === a.month));
  const group = d.groups.find(g => g.name === a.group);
  const members = group ? group.students.map(norm) : null;
  let students = d.students.filter(s => !members || members.indexOf(norm(s.name)) >= 0);
  const q = norm(a.q);
  let shown = cols;
  if (q) {
    const byName = students.filter(s => norm(s.name).includes(q));
    if (byName.length) students = byName;
    else shown = cols.filter(c => norm(c.header + ' ' + c.subject + ' ' + c.type).includes(q));
  }
  h += '<section class="card"><div class="field" style="gap:12px">' +
    '<div class="field"><label>الحصص</label><div class="scrollchips">' +
    '<button class="chip ' + (a.mode === 'all' ? 'on' : '') + '" data-act="archMode" data-v="all">كل الحصص</button>' +
    '<button class="chip ' + (a.mode === 'mine' ? 'on' : '') + '" data-act="archMode" data-v="mine">حصصي</button></div></div>' +
    '<div class="field"><label>الشهر</label><div class="scrollchips">' +
    '<button class="chip ' + (!a.month ? 'on' : '') + '" data-act="archMonth" data-v="">كل الأشهر</button>' +
    months.map(m => '<button class="chip ' + (a.month === m ? 'on' : '') + '" data-act="archMonth" data-v="' + m + '">' + esc(monthLabel(m)) + '</button>').join('') + '</div></div>' +
    '<div class="field"><label>التلاميذ</label><div class="scrollchips">' +
    '<button class="chip ' + (!a.group ? 'on' : '') + '" data-act="archGroup" data-v="">كل التلاميذ</button>' +
    d.groups.map(g => '<button class="chip ' + (a.group === g.name ? 'on' : '') + '" data-act="archGroup" data-v="' + esc(g.name) + '">' + esc(g.name) + '</button>').join('') + '</div></div>' +
    '<input class="input" data-field="archQ" placeholder="ابحث باسم التلميذ أو بتاريخ الحصة أو المادة" value="' + esc(a.q) + '">' +
    '</div></section>';
  h += '<div class="row small"><span class="pill soft">' + shown.length + ' حصة</span><span class="pill soft">' + students.length + ' تلميذ</span></div>';
  if (!shown.length || !students.length) return h + '<div class="card muted">لا توجد نتائج.</div>';
  h += '<div class="tablewrap"><table class="grid"><thead><tr><th class="nm">التلميذ</th>' + (d.points ? '<th>النقاط</th>' : '') +
    shown.map(c => '<th class="' + (c.owned ? 'mine' : '') + '">' + esc(c.header) + '<small>' + esc(c.subject) + '</small><small>' + esc([c.type, c.start].filter(Boolean).join(' • ')) + '</small></th>').join('') +
    '</tr></thead><tbody>' + students.map((s, i) => '<tr><td class="nm">' + (i + 1) + '. ' + esc(s.name) + '</td>' +
    (d.points ? '<td><b>' + esc(d.points[s.row] || '—') + '</b></td>' : '') +
    shown.map(c => '<td>' + chipFor(c.codes[s.row]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  return h;
}

// ============================================================ notes
function viewNotes() {
  const n = S.notes;
  let h = banner('sticky_note_2', 'ملاحظاتي', 'ملاحظات حول التلاميذ');
  h += card('school', 'المستوى والمادة', '<div class="chips">' + assignmentsOf().map((x, i) =>
    '<button class="chip ' + (n.newKey === x.level + '|' + x.subject ? 'on' : '') + '" data-act="notesPick" data-i="' + i + '">' + esc(x.level) + ' • ' + esc(x.subject) + '</button>').join('') + '</div>');
  if (!n.newKey) return h;
  if (!n.newData) return h + skel();
  h += n.newData.students.map((s, i) => '<div class="srow"><div class="top"><span class="idx">' + (i + 1) + '</span><b class="grow">' + esc(s.name) + '</b></div>' +
    '<textarea class="input" data-note="' + s.row + '" placeholder="الملاحظة (30 كلمة كحد أقصى)">' + esc(n.draft[s.row] || '') + '</textarea></div>').join('');
  return h + '<button class="btn" data-act="notesSaveNew">' + ico('save') + ' حفظ الملاحظات</button>';
}

// ============================================================ all notes
function viewAllNotes() {
  const n = S.all;
  let h = banner('forum', 'ملاحظات الأساتذة', 'كل ملاحظات تلاميذك');
  h += '<div class="scrollchips">' + levelsOf().map(l => '<button class="chip ' + (n.level === l ? 'on' : '') + '" data-act="allLevel" data-l="' + esc(l) + '">' + esc(l) + '</button>').join('') + '</div>';
  h += '<div class="scrollchips"><button class="chip ' + (n.mode === 'all' ? 'on' : '') + '" data-act="allMode" data-v="all">كل الملاحظات</button><button class="chip ' + (n.mode === 'mine' ? 'on' : '') + '" data-act="allMode" data-v="mine">ملاحظاتي</button></div>';
  if (!n.level) return h + '<div class="card muted">اختر المستوى.</div>';
  if (!n.data) return h + skel();
  const cols = n.mode === 'mine' ? n.data.columns.filter(c => c.owned) : n.data.columns;
  if (!cols.length) return h + '<div class="card muted">لا توجد ملاحظات في هذا المستوى.</div>';
  return h + cols.map(c => {
    const editing = n.edit === c.index;
    const head = '<header class="card-head"><b class="grow">' + esc(c.month || '') + ' • ' + esc(c.subject) + '</b>' +
      (c.owned ? '<button class="btn small-btn alt" data-act="allEdit" data-c="' + c.index + '">' + (editing ? 'إلغاء' : 'تعديل') + '</button>' : '') + '</header>' +
      '<div class="small">' + (c.author ? 'الأستاذ: ' + esc(c.author) : '') + '</div>';
    const body = editing
      ? n.data.students.map(s => '<div class="field" style="margin-top:8px"><label>' + esc(s.name) + '</label><textarea class="input" data-note="' + s.row + '">' + esc(n.draft[s.row] || '') + '</textarea></div>').join('') +
        '<button class="btn" style="margin-top:10px" data-act="allSave" data-c="' + c.index + '">حفظ التعديل</button>'
      : n.data.students.filter(s => c.codes[s.row]).map(s => '<div class="note-line"><b>' + esc(s.name) + '</b><div>' + esc(c.codes[s.row]) + '</div></div>').join('') ||
        '<div class="small" style="margin-top:8px">لا توجد ملاحظات مكتوبة.</div>';
    return '<section class="card">' + head + body + '</section>';
  }).join('');
}

// ============================================================ QR
function viewQr() {
  let h = banner('qr_code_scanner', 'تسجيل الحضور', 'الدخول والخروج بـ QR');
  h += clockCard(S.data['qr:' + S.center]);
  h += card('qr_code_scanner', 'تسجيل الدخول أو الخروج',
    '<div class="field"><label>رمز المركز (QR)</label><input class="input" data-k="qrCode" value="' + esc(S.form.qrCode || '') + '" autocapitalize="characters" placeholder="اكتب الرمز الموجود عند المدخل"></div>' +
    '<button class="btn alt" style="margin-top:12px" data-act="qrCamera">' + ico('qr_code_scanner') + ' مسح الرمز بالكاميرا</button>' +
    '<button class="btn alt" style="margin-top:10px" data-act="qrPhoto">' + ico('photo_camera') + ' التقاط صورة للرمز</button>' +
    '<input type="file" id="qrPhotoInput" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">' +
    '<button class="btn" style="margin-top:10px" data-act="qrSubmit">تسجيل</button>' +
    '<p class="hint" style="margin-top:8px">إذا لم تفتح الكاميرا داخل التطبيق، اضغط «التقاط صورة للرمز» وصوّر الرمز بكاميرا الهاتف. لا حاجة لاتصال بالكاميرا من الصفحة في هذه الحالة.</p>');
  return h;
}

// ============================================================ requests, complaints, tracking, library
function viewRequests() {
  return banner('event_repeat', 'طلب حصة', 'إضافة أو تأجيل حصة') +
    card('event_repeat', 'نوع الطلب', '<div class="chips">' + ['إضافة حصة', 'تأجيل حصة'].map(t =>
      '<button class="chip ' + (S.form.reqType === t ? 'on' : '') + '" data-act="reqType" data-v="' + t + '">' + t + '</button>').join('') + '</div>' +
      '<div class="field" style="margin-top:12px"><label>التفاصيل</label><textarea class="input" data-k="reqDetails">' + esc(S.form.reqDetails || '') + '</textarea></div>' +
      '<button class="btn" style="margin-top:12px" data-act="sendReq">' + ico('send') + ' إرسال الطلب</button>');
}
function viewComplaints() {
  return banner('campaign', 'الشكايات', 'راسل الإدارة') +
    card('campaign', 'شكاية جديدة',
      '<div class="field"><label>العنوان</label><input class="input" data-k="compTitle" value="' + esc(S.form.compTitle || '') + '"></div>' +
      '<div class="field" style="margin-top:12px"><label>الرسالة</label><textarea class="input" data-k="compMsg">' + esc(S.form.compMsg || '') + '</textarea></div>' +
      '<button class="btn" style="margin-top:12px" data-act="sendComp">' + ico('send') + ' إرسال الشكاية</button>');
}
function viewTrack() {
  const h = banner('timeline', 'متابعة طلباتي', 'حالة طلباتك وردود الإدارة');
  const t = S.data['track:' + S.center];
  if (!t) return h + skel();
  const items = [].concat(t.requests.map(x => Object.assign({ kind: 'طلب' }, x)), t.complaints.map(x => Object.assign({ kind: 'شكاية' }, x)));
  if (!items.length) return h + '<div class="card muted">لا توجد طلبات أو شكايات بعد.</div>';
  return h + items.map(x => '<section class="card"><header class="card-head"><b class="grow">' + esc(x.kind) + ': ' + esc(x.title) + '</b><span class="pill soft">' + esc(x.status || '—') + '</span></header>' +
    '<div class="small">' + esc(x.date) + '</div>' + (x.details ? '<div style="margin-top:6px;line-height:1.6">' + esc(x.details) + '</div>' : '') +
    (x.reply ? '<div class="notice" style="margin-top:8px"><b>رد الإدارة:</b> ' + esc(x.reply) + '</div>' : '') + '</section>').join('');
}
function viewLibrary() {
  const o = S.data['lib:' + S.center];
  const h = banner('print', 'طباعة الدروس', 'عدد النسخ للإدارة');
  if (!o) return h + skel();
  return h + card('print', 'تقرير طباعة الدروس',
    '<div class="field"><label>نوع الورق</label><input class="input" list="dl-types" data-k="libType" value="' + esc(S.form.libType || '') + '"><datalist id="dl-types">' + o.types.map(t => '<option value="' + esc(t) + '">').join('') + '</datalist></div>' +
    '<div class="field" style="margin-top:12px"><label>حجم الورقة</label><input class="input" list="dl-sizes" data-k="libSize" value="' + esc(S.form.libSize || '') + '"><datalist id="dl-sizes">' + o.sizes.map(t => '<option value="' + esc(t) + '">').join('') + '</datalist></div>' +
    '<div class="field" style="margin-top:12px"><label>عدد النسخ المطبوعة</label><input class="input" type="number" inputmode="numeric" min="1" data-k="libQty" value="' + esc(S.form.libQty || '') + '"></div>' +
    '<div class="field" style="margin-top:12px"><label>المستوى الدراسي</label><div class="chips">' + levelsOf().map(l => '<button class="chip ' + (S.form.libLevel === l ? 'on' : '') + '" data-act="libLevel" data-l="' + esc(l) + '">' + esc(l) + '</button>').join('') + '</div></div>' +
    '<button class="btn" style="margin-top:14px" data-act="sendLib">' + ico('send') + ' إرسال التقرير إلى الإدارة</button>');
}

// ============================================================ notifications, statistics
function viewNotifications() {
  const h = banner('notifications', 'الإشعارات', 'رسائل الإدارة');
  const r = S.data['ads:' + S.center];
  if (!r) return h + skel();
  if (!r.messages.length) return h + '<div class="card muted">لا توجد رسائل من الإدارة.</div>';
  return h + r.messages.map((m, i) => '<section class="card"><div class="small">' + (m.broadcast ? 'إلى جميع الأساتذة' : 'موجّهة إليك') + (m.confirmed ? ' • ✓ تم التأكيد' : '') + '</div>' +
    '<div class="msg-text">' + esc(m.text) + '</div>' +
    (m.needsAnswer
      ? (m.answer ? '<div class="notice" style="margin-bottom:8px"><b>ردّك:</b> ' + esc(m.answer) + '</div>' : '') +
        '<textarea class="input" data-ans="' + m.row + '" placeholder="اكتب ردّك">' + esc(S.ans[m.row] || '') + '</textarea>' +
        '<button class="btn" style="margin-top:8px" data-act="ansMsg" data-i="' + i + '">إرسال الرد</button>'
      : (m.confirmed ? '' : '<button class="btn alt" style="margin-top:8px" data-act="ansMsg" data-i="' + i + '">تأكيد الاستلام</button>')) + '</section>').join('');
}
function viewStats() {
  const h = banner('bar_chart', 'إحصائياتي', CENTERS[S.center].nameAr);
  const s = S.data['stats:' + S.center];
  if (!s) return h + skel();
  const a = s.arrivals, tot = a.early + a.onTime + a.late;
  const pct = n => (tot ? Math.round(n * 100 / tot) : 0);
  let out = h + card('schedule', 'الوصول إلى الحصة', tot
    ? '<div class="stats-row"><div class="stat"><b>' + a.early + '</b><span>قبل الوقت</span></div><div class="stat"><b>' + a.onTime + '</b><span>في الوقت</span></div><div class="stat"><b>' + a.late + '</b><span>متأخر</span></div></div>' +
      '<div class="small" style="margin-top:8px">قبل الوقت ' + pct(a.early) + '٪ • في الوقت ' + pct(a.onTime) + '٪ • متأخر ' + pct(a.late) + '٪</div>'
    : '<div class="muted">لا توجد بيانات بعد.</div>');
  out += card('how_to_reg', 'الحصص المسجّلة', s.lessonRows.length
    ? s.lessonRows.map(r => '<div class="note-line"><b>' + esc(r.level) + '</b><div class="small">' + Object.keys(r.counts).map(t => esc(t) + ': ' + r.counts[t]).join(' • ') + '</div></div>').join('')
    : '<div class="muted">لا توجد حصص مسجّلة بعد.</div>', 'b');
  out += card('groups', 'التلاميذ', s.students.map(x => '<div class="row note-line"><div class="grow"><b>' + esc(x.level) + '</b><div class="small">' + esc(x.subject) + '</div></div><span class="pill soft">' + x.students + ' تلميذ</span></div>').join(''));
  const rq = Object.keys(s.requests);
  out += card('campaign', 'الطلبات والشكايات', '<div class="small">' + (rq.length ? rq.map(k => esc(k) + ': ' + s.requests[k]).join(' • ') : 'لا توجد طلبات') + '</div>' +
    '<div class="small" style="margin-top:6px">الشكايات: ' + s.complaints + ' (أُجيب على ' + s.complaintsAnswered + ')</div>', 'b');
  out += card('forum', 'الإدارة', '<div class="small">رسائل الإدارة: ' + s.adminMessages + ' • الردود المرسلة: ' + s.answersSent + ' • الملاحظات المكتوبة: ' + s.notesWritten + '</div>');
  return out;
}

// ============================================================ how to use, settings
function viewHowTo() {
  return banner('menu_book', 'كيف تستعمل التطبيق', 'دليل مبسط خطوة بخطوة') +
    HOWTO.map((sec, i) => '<section class="card"><header class="card-head"><div class="iconTile ' + (i % 2 ? 'b' : 'a') + '">' + ico(sec.i) + '</div><b>' + (i + 1) + '. ' + esc(sec.t) + '</b></header>' +
      sec.s.map(x => '<div class="bullet"><span class="dot-y"></span><span>' + esc(x) + '</span></div>').join('') + '</section>').join('');
}
function viewSettings() {
  const opt = (v, l) => '<button class="chip ' + (S.theme === v ? 'on' : '') + '" data-act="theme" data-v="' + v + '">' + l + '</button>';
  return banner('settings', 'الإعدادات', 'المظهر وتحديث البيانات') +
    card('settings', 'المظهر', '<div class="chips">' + opt('system', 'حسب الجهاز') + opt('light', 'فاتح') + opt('dark', 'داكن') + '</div>') +
    card('refresh', 'البيانات', '<div class="muted">يحمّل من جديد الحصص والأرشيف والطلبات والإحصائيات.</div><button class="btn" style="margin-top:10px" data-act="refresh">' + ico('refresh') + ' تحديث البيانات</button>') +
    card('info', 'التطبيق', '<div class="row"><span class="grow">الإصدار</span><b>' + VERSION + '</b></div><div class="row" style="margin-top:6px"><span class="grow">النسخة</span><b>الويب (iPhone)</b></div>') +
    '<button class="btn danger" style="margin-top:4px" data-act="logout">' + ico('logout') + ' تسجيل الخروج</button>';
}

// ============================================================ actions
const actions = {
  drawer: () => { S.drawer = !S.drawer; paint(); },
  closeDrawer: () => { S.drawer = false; paint(); },
  closeFlags: (d, el, ev) => { if (ev && ev.target !== el && !ev.target.closest('.btn')) return; S.att.flagList = null; paint(); },
  go: async d => {
    S.dest = d.d; S.drawer = false;
    if (S.dest === 'menu') S.dest = 'home';
    paint();
    try { await ensure(S.dest); } catch (e) { toast(e.message); }
    paint();
  },
  refresh: async () => {
    toast('جاري التحديث…');
    S.data = {};
    Object.keys(localStorage).filter(k => k.indexOf('tg.c.') === 0).forEach(k => localStorage.removeItem(k));
    await ensure(S.dest);
    paint();
  },
  swap: () => {
    const cs = S.session.teacher.centers;
    S.center = cs[(cs.indexOf(S.center) + 1) % cs.length];
    save('tg.center', S.center);
    S.att = freshAtt(); S.arch = { level: null, data: null, mode: 'all', month: '', group: '', q: '' }; S.drawer = false;
    actions.go({ d: 'home' });
  },
  setCenter: async d => { S.center = d.c; save('tg.center', S.center); S.dest = 'home'; actions.go({ d: 'home' }); },
  theme: d => { S.theme = d.v; localStorage.setItem('tg.theme', S.theme); applyTheme(); paint(); },
  logout: (d, el, silent) => logout(silent === true),
  openTT: async d => {
    const l = S.data.tt.lessons[+d.i];
    if (l.center !== S.center) return toast('هذه الحصة في ' + CENTERS[l.center].nameAr + '. بدّل المركز أولاً.');
    S.dest = 'attendance'; S.drawer = false;
    paint();
    try { await ensure('attendance'); } catch (e) { toast(e.message); }
    const a = assignmentsOf().find(x => norm(x.level) === norm(l.level) && norm(x.subject) === norm(l.subject));
    await selectAssign(a, l);
  },
  selAssign: async d => { await selectAssign(assignmentsOf()[+d.i], null); },
  selGroup: d => { S.att.selected = d.n || null; S.att.kIdx = 0; paint(); },
  catOpen: d => { S.att.catOpen = d.c; paint(); },
  catClose: (d, el, ev) => {
    if (el.classList.contains('overlay') && ev && ev.target !== el) return;
    S.att.catOpen = null; paint();
  },
  attType: d => { entry(d.l).type = d.t; saveDraft(); paint(); },
  setKeypad: d => { S.att.keypad = d.v === '1'; S.att.kIdx = 0; paint(); },
  quick: d => {
    const row = d.row, f = d.f;
    const cur = (S.att.codes[row] || '').toUpperCase();
    if (f === 'L' && cur.indexOf('L') < 0) {
      // L needs its minutes: the timer asks for them first
      S.att.lateRow = row; S.att.lateOpen = true; S.att.lateMinutes = '';
      paint();
      return;
    }
    let next;
    if (f === 'A' || f === '-' || f === 'X') next = cur === f ? '' : f;
    else next = cur.includes(f) ? cur.replace(f, '') : f + cur.replace(/^A|^-|^X/, '');
    S.att.codes[row] = next;
    saveDraft();
    paintRow(row);
    refreshSummary();
  },
  kSym: d => { setCur(d.s); paint(); },
  kFlag: d => { keypadFlag(d.f); paint(); },
  kNum: d => { keypadNumber(+d.n); paint(); },
  kLate: () => { S.att.lateOpen = true; S.att.lateMinutes = ''; paint(); },
  lateQuick: d => { S.att.lateMinutes = d.m; paint(); },
  lateOk: () => {
    const m = (S.att.lateMinutes || '').replace(/\D/g, '');
    if (!m) return toast('أدخل عدد الدقائق.');
    if (S.att.lateRow !== null && S.att.lateRow !== undefined) setLate(S.att.lateRow, m);
    else keypadLate(m);
    S.att.lateRow = null;
    S.att.lateOpen = false;
    paint();
  },
  lateCancel: (d, el, ev) => {
    // a tap inside the white box does nothing; only the dark background or the cancel button closes it
    if (el.classList.contains('overlay') && ev && ev.target !== el) return;
    S.att.lateOpen = false; S.att.lateRow = null; paint();
  },
  kClear: () => { setCur(''); paint(); },
  kNext: () => { if (S.att.kIdx < attOrder().length - 1) S.att.kIdx++; paint(); },
  kPrev: () => { if (S.att.kIdx > 0) S.att.kIdx--; paint(); },
  fillX: () => { attOrder().forEach(s => { if (!S.att.codes[s.row]) S.att.codes[s.row] = 'X'; }); saveDraft(); paint(); },
  saveAtt: () => submitAtt(),
  archLevel: async d => {
    S.arch.level = d.l; S.arch.data = null; S.arch.group = ''; S.arch.month = ''; paint();
    try { S.arch.data = await swr('ar:' + S.center + ':' + d.l, () => api('archive', { center: S.center, level: d.l }), 300000); }
    catch (e) { toast(e.message); }
    paint();
  },
  archMode: d => { S.arch.mode = d.v; paint(); },
  archMonth: d => { S.arch.month = d.v; paint(); },
  archGroup: d => { S.arch.group = d.v; paint(); },
  notesPick: async d => {
    const a = assignmentsOf()[+d.i];
    Object.assign(S.notes, { newKey: a.level + '|' + a.subject, newLevel: a.level, newSubject: a.subject, newData: null, draft: {} });
    paint();
    try { S.notes.newData = await api('notes', { center: S.center, level: a.level }); } catch (e) { toast(e.message); }
    paint();
  },
  notesSaveNew: async () => {
    const n = S.notes, notes = {};
    Object.keys(n.draft).forEach(r => { const v = (n.draft[r] || '').trim(); if (v) notes[r] = v; });
    if (!Object.keys(notes).length) return toast('اكتب ملاحظة لتلميذ واحد على الأقل.');
    if (Object.keys(notes).some(r => wc(notes[r]) > 30)) return toast('الملاحظة تتجاوز 30 كلمة.');
    try {
      await api('saveNote', { center: S.center, level: n.newLevel, subject: n.newSubject, notes: notes });
      toast('تم حفظ الملاحظات');
      Object.assign(n, { newKey: null, newData: null, draft: {} });
      paint();
    } catch (e) { toast(e.message); }
  },
  allLevel: async d => {
    S.all = { level: d.l, data: null, mode: S.all.mode, edit: null, draft: {} };
    paint();
    try { S.all.data = await api('notes', { center: S.center, level: d.l }); } catch (e) { toast(e.message); }
    paint();
  },
  allMode: d => { S.all.mode = d.v; S.all.edit = null; paint(); },
  allEdit: d => {
    const c = +d.c;
    if (S.all.edit === c) S.all.edit = null;
    else {
      const col = S.all.data.columns.find(x => x.index === c);
      S.all.edit = c;
      S.all.draft = Object.assign({}, col.codes);
    }
    paint();
  },
  allSave: async d => {
    const notes = Object.assign({}, S.all.draft);
    if (Object.keys(notes).some(r => wc(notes[r]) > 30)) return toast('الملاحظة تتجاوز 30 كلمة.');
    try {
      await api('editNote', { center: S.center, level: S.all.level, col: +d.c, notes: notes });
      toast('تم حفظ التعديل');
      S.all.edit = null;
      S.all.data = await api('notes', { center: S.center, level: S.all.level });
      paint();
    } catch (e) { toast(e.message); }
  },
  qrSubmit: async () => {
    const code = (S.form.qrCode || '').trim();
    if (!code) return toast('اكتب الرمز أولاً.');
    try {
      const r = await api('qrScan', { center: S.center, code: code });
      S.form.qrCode = '';
      toast(r.outcome === 'in' ? 'تم تسجيل دخولك إلى المركز' : 'تم تسجيل خروجك من المركز');
      S.data['qr:' + S.center] = await api('qrToday', { center: S.center });
      paint();
    } catch (e) { toast(e.message); }
  },
  qrCamera: () => openCamera(),
  qrPhoto: () => { const input = document.getElementById('qrPhotoInput'); if (input) input.click(); },
  qrCameraStop: () => closeCamera(),
  reqType: d => { S.form.reqType = d.v; paint(); },
  sendReq: async () => {
    const type = S.form.reqType, details = (S.form.reqDetails || '').trim();
    if (!type) return toast('اختر نوع الطلب.');
    try {
      await api('submitRequest', { center: S.center, type: type, details: details });
      S.form.reqType = ''; S.form.reqDetails = '';
      localStorage.removeItem('tg.c.track:' + S.center);
      toast('تم إرسال الطلب'); paint();
    } catch (e) { toast(e.message); }
  },
  sendComp: async () => {
    const title = (S.form.compTitle || '').trim(), message = (S.form.compMsg || '').trim();
    if (!title || !message) return toast('أدخل العنوان والرسالة.');
    try {
      await api('submitComplaint', { center: S.center, title: title, message: message });
      S.form.compTitle = ''; S.form.compMsg = '';
      localStorage.removeItem('tg.c.track:' + S.center);
      toast('تم إرسال الشكاية'); paint();
    } catch (e) { toast(e.message); }
  },
  libLevel: d => { S.form.libLevel = d.l; paint(); },
  sendLib: async () => {
    try {
      await api('submitLibrary', { center: S.center, type: S.form.libType, size: S.form.libSize, quantity: S.form.libQty, level: S.form.libLevel });
      S.form.libQty = '';
      toast('تم إرسال التقرير إلى الإدارة'); paint();
    } catch (e) { toast(e.message); }
  },
  ansMsg: async d => {
    const m = S.data['ads:' + S.center].messages[+d.i];
    const answer = (S.ans[m.row] || '').trim();
    if (m.needsAnswer && !answer) return toast('اكتب ردّك أولاً.');
    try {
      await api('answerAd', { center: S.center, row: m.row, text: m.text, answer: answer });
      toast('تم الإرسال');
      S.data['ads:' + S.center] = await api('ads', { center: S.center });
      paint();
    } catch (e) { toast(e.message); }
  },
};

// ============================================================ events
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.dataset.act === 'closeFlags' && e.target.closest('.sheet') && !e.target.closest('.btn')) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  try { await fn(el.dataset, el, e); } catch (err) { toast(err.message || String(err)); }
});

// typing: no repaint (keeps the keyboard and the cursor)
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.code) {
    S.att.codes[t.dataset.code] = t.value.toUpperCase();
    t.value = S.att.codes[t.dataset.code];
    saveDraft();
    paintRow(t.dataset.code);
    refreshSummary();
  } else if (t.dataset.entry) {
    const parts = t.dataset.entry.split('|');
    entry(parts[0])[parts[1]] = t.value;
    saveDraft();
  } else if (t.dataset.late !== undefined) {
    S.att.lateMinutes = t.value.replace(/\D/g, '').slice(0, 3);
  } else if (t.dataset.k) S.form[t.dataset.k] = t.value;
  else if (t.dataset.note) (S.dest === 'allnotes' ? S.all.draft : S.notes.draft)[t.dataset.note] = t.value;
  else if (t.dataset.ans) S.ans[t.dataset.ans] = t.value;
  else if (t.dataset.field === 'archQ') {
    S.arch.q = t.value;
    const pos = t.selectionStart;
    paint();
    const again = document.querySelector('[data-field="archQ"]');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});
document.addEventListener('focusout', () => { if (S.pending) setTimeout(() => { if (S.pending) paint(); }, 150); });
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'qrPhotoInput' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    e.target.value = '';           // allows choosing the same photo again
    scanPhoto(file);
  }
});

document.addEventListener('submit', async (e) => {
  if (e.target.dataset.form !== 'login') return;
  e.preventDefault();
  const btn = $('#lbtn');
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
  try {
    const u = $('#lu').value.trim();
    const p = $('#lp').value;
    const r = await api('login', { username: u, password: p });
    S.session = { username: u, token: r.token, teacher: r.teacher };
    save('tg.session', S.session);
    if (r.teacher.centers.length === 1) S.center = r.teacher.centers[0];
    else if (!(S.center && r.teacher.centers.indexOf(S.center) >= 0)) S.center = null;
    save('tg.center', S.center);
    S.dest = 'home';
    if (S.center) { await actions.go({ d: 'home' }); prefetchAll(); } else paint();
  } catch (err) {
    toast(err.message);
    btn.disabled = false; btn.textContent = 'تسجيل الدخول';
  }
});

function logout(silent) {
  S.session = null; S.center = null; S.data = {}; S.att = freshAtt(); S.drawer = false; S.dest = 'home';
  localStorage.removeItem('tg.session'); localStorage.removeItem('tg.center');
  Object.keys(localStorage).filter(k => k.indexOf('tg.c.') === 0 || k.indexOf('tg.draft|') === 0).forEach(k => localStorage.removeItem(k));
  if (silent) toast('انتهت الجلسة. سجّل الدخول من جديد.');
  paint();
}

// ============================================================ camera scan (only where the browser has a QR reader)
/*
 * QR reading. Chrome and Android have a built-in barcode reader (BarcodeDetector). iPhone Safari does not,
 * so the code is read in JavaScript with jsQR (a free, open-source decoder loaded from jsDelivr).
 * The camera itself works in iPhone Safari (https + a button press), so the live scan works everywhere.
 */
let jsQRPromise = null;
function loadJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!jsQRPromise) {
    jsQRPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
      s.onload = () => (window.jsQR ? resolve(window.jsQR) : reject(new Error('jsQR')));
      s.onerror = () => { jsQRPromise = null; reject(new Error('jsQR')); };
      document.head.appendChild(s);
    });
  }
  return jsQRPromise;
}

/** Reads a QR code from the pixels of a canvas. Returns the text, or null. */
function decodeCanvas(canvas, jsQR) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const res = jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' });
  return res && res.data ? res.data : null;
}

function cameraErrorText(e) {
  const name = e && e.name ? e.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'الكاميرا ممنوعة. في iPhone: الإعدادات ← Safari ← الكاميرا ← اسمح. ثم حاول مجدداً.';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'لا توجد كاميرا متاحة على هذا الجهاز.';
  return 'لا يمكن فتح الكاميرا. اضغط «التقاط صورة للرمز» أو اكتب الرمز.';
}

async function openCamera() {
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
    return toast('هذا المتصفح لا يفتح الكاميرا. اضغط «التقاط صورة للرمز» أو اكتب الرمز.');
  }
  // the camera is requested straight from the button press (iPhone needs that)
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
  } catch (e) {
    return toast(cameraErrorText(e));
  }
  const ov = document.createElement('div');
  ov.className = 'overlay'; ov.id = 'camov';
  ov.innerHTML = '<div class="sheet" style="text-align:center"><video id="cam" class="video-box" playsinline muted autoplay></video>' +
    '<p class="hint" style="margin:10px 0">وجّه الكاميرا نحو الرمز وانتظر لحظة.</p>' +
    '<button class="btn alt" data-act="qrCameraStop">إغلاق</button></div>';
  document.body.appendChild(ov);
  S.cam = stream;
  const v = document.getElementById('cam');
  v.setAttribute('playsinline', '');
  v.muted = true;
  v.srcObject = stream;
  try { await v.play(); } catch (e) { /* iOS starts it with autoplay */ }

  const native = 'BarcodeDetector' in window ? new BarcodeDetector({ formats: ['qr_code'] }) : null;
  let jsqr = null;
  if (!native) {
    try { jsqr = await loadJsQR(); } catch (e) {
      closeCamera();
      return toast('لا يمكن تحميل قارئ الرموز. تحقق من الإنترنت، أو اكتب الرمز.');
    }
  }
  const canvas = document.createElement('canvas');
  const tick = async () => {
    if (!S.cam) return;
    try {
      let code = null;
      if (native) {
        const found = await native.detect(v);
        if (found.length) code = found[0].rawValue;
      } else if (v.videoWidth) {
        // a smaller frame is enough for a QR code and keeps the phone fast
        const w = Math.min(v.videoWidth, 640);
        canvas.width = w;
        canvas.height = Math.round(v.videoHeight * w / v.videoWidth);
        canvas.getContext('2d', { willReadFrequently: true }).drawImage(v, 0, 0, canvas.width, canvas.height);
        code = decodeCanvas(canvas, jsqr);
      }
      if (code) {
        closeCamera();
        S.form.qrCode = code;
        paint();
        await actions.qrSubmit();
        return;
      }
    } catch (e) { /* keep scanning */ }
    S.camTimer = setTimeout(tick, 250);
  };
  tick();
}

/** Reads the QR code from a photo taken with the phone's camera (always works, also on iPhone). */
async function scanPhoto(file) {
  let jsqr;
  try { jsqr = await loadJsQR(); } catch (e) {
    return toast('لا يمكن تحميل قارئ الرموز. تحقق من الإنترنت، أو اكتب الرمز.');
  }
  let url = null;
  try {
    url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, canvas.width, canvas.height);
    const code = decodeCanvas(canvas, jsqr);
    if (!code) return toast('لم يُعثر على رمز في الصورة. صوّر الرمز كاملاً وبوضوح ثم حاول مجدداً.');
    S.form.qrCode = code;
    paint();
    await actions.qrSubmit();
  } catch (e) {
    toast('تعذّر قراءة الصورة. اكتب الرمز يدوياً.');
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}
function closeCamera() {
  if (S.cam) { S.cam.getTracks().forEach(t => t.stop()); S.cam = null; }
  clearTimeout(S.camTimer);
  const ov = document.getElementById('camov');
  if (ov) ov.remove();
}

// ============================================================ theme and start
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.classList.toggle('dark', !!dark);
}

(function start() {
  applyTheme();
  if (S.session && S.center) {
    paint();                    // shows at once what is saved on the phone
    actions.go({ d: S.dest }).then(() => prefetchAll());  // then loads what is new
  } else {
    paint();
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
