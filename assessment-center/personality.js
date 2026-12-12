/* ============================================================================
   Winners Assessment Center — Personality stage
   IPIP Big Five Factor Markers, 50 items, bilingual (English / Arabic)
   ----------------------------------------------------------------------------
   Instrument  IPIP Big Five Factor Markers, 50 items, 10 per trait (Goldberg, 1992)
   English     ipip.ori.org/newBigFive5broadKey.htm
               IPIP states that permission "has already been automatically granted
               for any person to use IPIP items, scales, and inventories for any
               purpose, commercial or non-commercial". Public domain.
   Arabic      Pia Zeinoun's published translation on the same site:
               ipip.ori.org/ArabicBigFiveFactorMarkers2.htm
               Zeinoun, Daouk-Oyry, Choueiri & Van de Vijver (2017), JPSP 113(3),
               453-465. 50 items chosen from 100 Arabic items (Abdullatif, 2005),
               reviewed by two psychologists and a linguist, back-translated,
               N = 326 across Lebanon, Syria, Jordan, Palestine.
   Scoring     Published key. Trait score = mean of its 10 items on the 1-5 scale
               after reverse scoring the negatively keyed items (6 - x).
   Percentile  Computed from the Open-Source Psychometrics Project's public IPIP-50
               dataset (online, 2016-2018, 874,434 complete responses, the same 50
               items). No Arabic or Egyptian norms exist for this scale, and the
               screen says so. Percentile = share of that sample scoring at or
               below the same trait mean.
   Fidelity    Items 3, 26 and 45 use the substituted IPIP items the Arabic version
               is built on ("I procrastinate decisions", "I bottle up my feelings",
               "I avoid philosophical arguments"), so the two languages describe the
               same item. Do not restore the original Goldberg wording for those
               three; it would no longer match the Arabic. The key direction follows
               the published direction column, which already accounts for them.
               English items are shown with the leading "I" that the instruction
               implies (the published list is a set of "I ..." fragments).
   ========================================================================== */
(function (root) {
"use strict";

var VERSION = "ipip50-v2";
var FREE = 20;   // the first 20 items are free: the instrument cycles the five traits, so items 1-20 are four per trait
var ITEMS = [
  {n:1, t:"E", k:1, en:"I am the life of the party", ar:"أنا ممتع في الحفلات و المناسبات"},
  {n:2, t:"A", k:0, en:"I feel little concern for others.", ar:"أشعر بالقليل من الإهتمام تجاه الآخرين"},
  {n:3, t:"C", k:0, en:"I procrastinate decisions", ar:"أؤجل القرارات"},
  {n:4, t:"ES", k:0, en:"I get stressed out easily.", ar:"أشعر بالضغط النفسي بسهولة"},
  {n:5, t:"O", k:1, en:"I have a rich vocabulary.", ar:"لدي الكثير من الكلمات و المفردات"},
  {n:6, t:"E", k:0, en:"I don't talk a lot.", ar:"لا أتكلم كثيرا"},
  {n:7, t:"A", k:1, en:"I am interested in people.", ar:"أنا مهتم بالناس"},
  {n:8, t:"C", k:0, en:"I leave my belongings around.", ar:"أضع ممتلكاتي/ أشيائي بدون نظام"},
  {n:9, t:"ES", k:1, en:"I am relaxed most of the time.", ar:"أشعر بالراحة النفسية معظم الوقت"},
  {n:10, t:"O", k:0, en:"I have difficulty understanding abstract ideas.", ar:"أجد صعوبة في فهم الأفكار العميقة/المجردة"},
  {n:11, t:"E", k:1, en:"I feel comfortable around people.", ar:"أشعر بالارتياح مع الآخرين"},
  {n:12, t:"A", k:0, en:"I insult people.", ar:"أنا أهين الآخرين"},
  {n:13, t:"C", k:1, en:"I pay attention to details.", ar:"أهتم بالتفاصيل"},
  {n:14, t:"ES", k:0, en:"I worry about things.", ar:"أقلق تجاه بعض الأمور"},
  {n:15, t:"O", k:1, en:"I have a vivid imagination.", ar:"عندي خيال واسع"},
  {n:16, t:"E", k:0, en:"I keep in the background.", ar:"لا أحب أن أكون موضع الإنتباه"},
  {n:17, t:"A", k:1, en:"I sympathize with others' feelings.", ar:"أتعاطف مع مشاعر الآخرين"},
  {n:18, t:"C", k:0, en:"I make a mess of things.", ar:"أسبب الفوضى من حولي"},
  {n:19, t:"ES", k:1, en:"I seldom feel blue.", ar:"نادرا ما أشعر بالحزن"},
  {n:20, t:"O", k:0, en:"I am not interested in abstract ideas.", ar:"ليس لدي اهتمام بالأفكار العميقة/ المجردة"},
  {n:21, t:"E", k:1, en:"I start conversations.", ar:"أبادر/أبدأ الحديث مع الآخرين"},
  {n:22, t:"A", k:0, en:"I am not interested in other people's problems.", ar:"ليس لدي اهتمام بمشاكل الآخرين"},
  {n:23, t:"C", k:1, en:"I get chores done right away.", ar:"أنجز الأشغال فورا"},
  {n:24, t:"ES", k:0, en:"I am easily disturbed.", ar:"أنزعج بسهولة"},
  {n:25, t:"O", k:1, en:"I have excellent ideas.", ar:"عندي أفكار ممتازة"},
  {n:26, t:"E", k:0, en:"I bottle up my feelings", ar:"أكبت مشاعري"},
  {n:27, t:"A", k:1, en:"I have a soft heart.", ar:"أنا طيب القلب"},
  {n:28, t:"C", k:0, en:"I often forget to put things back in their proper place.", ar:"غالبا ما أنسى أن أرجع الأشياء إلى مكانها الصحيح"},
  {n:29, t:"ES", k:0, en:"I get upset easily.", ar:"أشعر بالانزعاج بسرعة"},
  {n:30, t:"O", k:0, en:"I do not have a good imagination.", ar:"ليس لدي خيال واسع"},
  {n:31, t:"E", k:1, en:"I talk to a lot of different people at parties.", ar:"أتحدث مع الكثير من الناس في الحفلات و المناسبات"},
  {n:32, t:"A", k:0, en:"I am not really interested in others.", ar:"ليس لدي اهتمام حقيقي بالآخرين"},
  {n:33, t:"C", k:1, en:"I like order.", ar:"أحب النظام"},
  {n:34, t:"ES", k:0, en:"I change my mood a lot.", ar:"كثيرا ما أغير مزاجي"},
  {n:35, t:"O", k:1, en:"I am quick to understand things.", ar:"أفهم الأشياء بسرعة"},
  {n:36, t:"E", k:0, en:"I don't like to draw attention to myself.", ar:"لا أحب لفت الأنظار إلى نفسي"},
  {n:37, t:"A", k:1, en:"I take time out for others.", ar:"أخصص/ أفرّغ بعضا من وقتي لأكون مع الآخرين"},
  {n:38, t:"C", k:0, en:"I shirk my duties.", ar:"أتفادى واجباتي"},
  {n:39, t:"ES", k:0, en:"I have frequent mood swings.", ar:"كثيرا ما يتغير مزاجي بسرعة"},
  {n:40, t:"O", k:1, en:"I use difficult words.", ar:"أستخدم كلمات (مفردات) صعبة"},
  {n:41, t:"E", k:1, en:"I don't mind being the center of attention.", ar:"لا أمانع أن أكون مركز الاهتمام"},
  {n:42, t:"A", k:1, en:"I feel others' emotions.", ar:"أشعر بأحاسيس الآخرين"},
  {n:43, t:"C", k:1, en:"I follow a schedule.", ar:"ألتزم بجدول أعمال"},
  {n:44, t:"ES", k:0, en:"I get irritated easily.", ar:"أشعر بالغضب بسهولة"},
  {n:45, t:"O", k:0, en:"I avoid philosophical arguments", ar:"أتجنب المناقشات الفلسفية"},
  {n:46, t:"E", k:0, en:"I am quiet around strangers.", ar:"أكون صامتا حول الغرباء"},
  {n:47, t:"A", k:1, en:"I make people feel at ease.", ar:"أُشعر الآخرين من حولي بالراحة"},
  {n:48, t:"C", k:1, en:"I am exacting in my work.", ar:"أنا دقيق و صارم في عملي"},
  {n:49, t:"ES", k:0, en:"I often feel blue.", ar:"كثيرا ما أشعر بالحزن"},
  {n:50, t:"O", k:1, en:"I am full of ideas.", ar:"أنا مفعم بالأفكار"}
];

var NORM = {
  n: 874434,
  source: "Open-Source Psychometrics Project, IPIP-50, online 2016-2018",
  means: {"E": 2.959, "A": 3.774, "C": 3.366, "ES": 2.933, "O": 3.899},
  sds: {"E": 0.91, "A": 0.729, "C": 0.737, "ES": 0.859, "O": 0.63},
  // pct[t][k] = percent of the reference sample scoring at or below (1 + 0.1*k)
  pct: {
    E: [0.7, 1.4, 2.3, 3.3, 4.8, 6.3, 8.2, 10.2, 12.5, 15.0, 17.9, 20.8, 24.1, 27.4, 31.0, 34.5, 38.3, 42.1, 46.1, 49.9, 54.1, 57.8, 61.7, 65.3, 68.9, 72.2, 75.5, 78.6, 81.6, 84.3, 86.8, 89.1, 91.2, 93.0, 94.6, 95.9, 97.1, 98.0, 98.8, 99.4, 100.0],
    A: [0.1, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1.1, 1.4, 1.8, 2.3, 2.9, 3.6, 4.4, 5.4, 6.6, 7.9, 9.5, 11.3, 13.4, 15.9, 18.7, 21.9, 25.4, 29.5, 33.8, 38.6, 43.7, 49.3, 54.9, 60.8, 66.4, 71.9, 76.8, 81.6, 85.8, 90.0, 93.1, 96.0, 98.1, 100.0],
    C: [0.0, 0.1, 0.1, 0.2, 0.4, 0.6, 0.9, 1.4, 2.0, 2.8, 3.9, 5.2, 7.0, 8.9, 11.4, 14.1, 17.4, 20.9, 24.9, 29.2, 34.0, 38.7, 43.8, 48.8, 54.0, 58.9, 63.8, 68.5, 73.1, 77.1, 81.1, 84.4, 87.6, 90.2, 92.6, 94.5, 96.3, 97.5, 98.5, 99.2, 100.0],
    ES: [0.5, 1.0, 1.6, 2.4, 3.7, 5.1, 6.8, 8.7, 11.2, 13.8, 16.7, 19.8, 23.3, 26.9, 30.8, 34.6, 38.8, 42.9, 47.2, 51.3, 55.7, 59.7, 63.8, 67.6, 71.4, 74.9, 78.3, 81.4, 84.3, 86.8, 89.2, 91.1, 93.0, 94.5, 95.8, 96.8, 97.9, 98.6, 99.1, 99.5, 100.0],
    O: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.2, 0.2, 0.3, 0.5, 0.6, 0.9, 1.3, 1.8, 2.4, 3.3, 4.3, 5.8, 7.5, 10.0, 12.6, 15.9, 19.5, 23.7, 28.2, 33.3, 38.6, 44.5, 50.3, 56.4, 62.3, 68.2, 73.6, 78.9, 83.6, 88.1, 91.7, 94.9, 97.4, 100.0]
  }
};

/* ---------- small helpers (the page owns state/esc/ql; these stay local) ---------- */
function isAr() { try { return state.lang === "ar"; } catch (e) { return false; } }
function q(en, ar) { return isAr() ? ar : en; }
function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function byId(id) { return document.getElementById(id); }

var TRAITS = ["E", "A", "C", "ES", "O"];
var TRAIT_NAME = {
  E:  { en: "Extraversion",        ar: "الانبساطية" },
  A:  { en: "Agreeableness",       ar: "الوفاق" },
  C:  { en: "Conscientiousness",   ar: "الاجتهاد" },
  ES: { en: "Emotional Stability", ar: "الاستقرار الانفعالي" },
  O:  { en: "Openness / Intellect", ar: "الانفتاح والتخيّل" }
};
var LIKERT = {
  1: { en: "Disagree",           ar: "لا أوافق" },
  2: { en: "Disagree a little",  ar: "لا أوافق قليلاً" },
  3: { en: "Neutral",            ar: "محايد" },
  4: { en: "Agree a little",     ar: "أوافق قليلاً" },
  5: { en: "Agree",              ar: "أوافق" }
};

/* ---------- where the answers live: state.personality rides in the project save ---------- */
var localStore = { version: VERSION, by: {} };
function store() {
  try {
    if (!state.personality || typeof state.personality !== "object") state.personality = { version: VERSION, by: {} };
    if (!state.personality.by || typeof state.personality.by !== "object") state.personality.by = {};
    return state.personality;
  } catch (e) { return localStore; }
}
function recordOf(who) {
  var r = store().by[who];
  if (!r || !Array.isArray(r.a)) return null;
  var a = new Array(ITEMS.length);
  for (var i = 0; i < ITEMS.length; i++) a[i] = (r.a[i] >= 1 && r.a[i] <= 5) ? Number(r.a[i]) : null;
  return { a: a, at: r.at || null, v: r.v || VERSION };
}
function answersOf(who) { var r = recordOf(who); return r ? r.a : new Array(ITEMS.length).fill(null); }
function saveAnswer(who, i, v) {
  var s = store(), r = s.by[who];
  if (!r || !Array.isArray(r.a) || r.a.length !== ITEMS.length) r = s.by[who] = { a: new Array(ITEMS.length).fill(null), at: null, v: VERSION };
  r.a[i] = v; r.at = new Date().toISOString(); r.v = VERSION;
}
function clearRecord(who) { var s = store(); delete s.by[who]; }

function respondents() {
  var list = [];
  try {
    (state.candidates || []).forEach(function (c) { if (c && c.id) list.push({ id: c.id, name: String(c.name || c.id) }); });
  } catch (e) {}
  list.push({ id: "__self", name: q("Practice run", "تجربة") });
  return list;
}
function currentWho() {
  var rs = respondents();
  for (var i = 0; i < rs.length; i++) if (rs[i].id === ui.who) return ui.who;
  ui.who = rs[0].id;
  return ui.who;
}
function whoName(who) {
  var rs = respondents();
  for (var i = 0; i < rs.length; i++) if (rs[i].id === who) return rs[i].name;
  return who;
}

/* ---------- scoring: published key, mean of the 10 items per trait ---------- */
function percentile(t, mean) {
  var k = Math.round((mean - 1) * 10);
  if (k < 0) k = 0; if (k > 40) k = 40;
  return NORM.pct[t][k];
}
function scoreAnswers(answers) {
  var sums = { E: 0, A: 0, C: 0, ES: 0, O: 0 }, counts = { E: 0, A: 0, C: 0, ES: 0, O: 0 }, missing = [];
  for (var i = 0; i < ITEMS.length; i++) {
    var v = Number(answers[i]);
    if (!(v >= 1 && v <= 5)) { missing.push(i + 1); continue; }
    var it = ITEMS[i], x = it.k ? v : (6 - v);   // reverse scored when k = 0
    sums[it.t] += x; counts[it.t] += 1;
  }
  var out = { answered: ITEMS.length - missing.length, missing: missing, traits: {} };
  TRAITS.forEach(function (t) {
    if (counts[t] !== 10) { out.traits[t] = { mean: null, pct: null, complete: false, answered: counts[t] }; return; }
    var mean = sums[t] / 10;
    out.traits[t] = { mean: mean, pct: percentile(t, mean), complete: true };
  });
  return out;
}
/* The free part scores four items per trait, so the mean is real but the trait
   has only four of its ten items. No percentile and no band is shown there:
   the percentile table is built for the ten-item mean. */
function scoreFree(answers) {
  var sums = {}, counts = {}, answered = 0;
  TRAITS.forEach(function (t) { sums[t] = 0; counts[t] = 0; });
  for (var i = 0; i < ITEMS.length; i++) {
    var v = Number(answers[i]);
    if (!(v >= 1 && v <= 5)) continue;
    answered++;
    var it = ITEMS[i];
    sums[it.t] += it.k ? v : (6 - v);
    counts[it.t] += 1;
  }
  var traits = {};
  TRAITS.forEach(function (t) { traits[t] = { mean: counts[t] ? sums[t] / counts[t] : null, n: counts[t] }; });
  return { answered: answered, traits: traits };
}
function pctLabel(p) {
  if (p >= 99.5) return "99+";
  if (p < 1) return "<1";
  var n = Math.round(p);
  if (isAr()) return String(n);
  var t = n % 100;
  var suf = (t >= 11 && t <= 13) ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
  return n + suf;
}
function band(p) {
  if (p >= 84) return { en: "Well above the sample average", ar: "أعلى بكثير من متوسط العينة" };
  if (p >= 60) return { en: "Above the sample average", ar: "أعلى من متوسط العينة" };
  if (p >= 40) return { en: "Around the sample average", ar: "قريب من متوسط العينة" };
  if (p >= 16) return { en: "Below the sample average", ar: "أقل من متوسط العينة" };
  return { en: "Well below the sample average", ar: "أقل بكثير من متوسط العينة" };
}
function fmtN(n) { try { return Number(n).toLocaleString("en-US"); } catch (e) { return String(n); } }

/* ---------- view state ---------- */
var ui = { view: "auto", who: null, idx: 0, timer: null, cont: false };

/* ---------- styles: kept here so index.html only needs three small edits ---------- */
var CSS = [
  'body[data-ac-stage="7"]{--stage-accent:#6d4f8f;--stage-pale:#f1ecf8;}',
  '.ps-facts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 6px}',
  '.ps-fact{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:.84rem;color:var(--muted);background:var(--surface)}',
  '.ps-fact b{color:var(--fg)}',
  '.ps-item{font-size:1.18rem;line-height:1.55;font-weight:600;margin:12px 0 2px;min-height:2.6em}',
  '.ps-prog{height:8px;border-radius:999px;background:var(--accent-soft);overflow:hidden;margin:8px 0 2px}',
  '.ps-prog i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--btn));transition:width .2s ease}',
  '.ps-scale{display:grid;gap:8px;margin:14px 0 4px}',
  '.ps-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:start;font:inherit;font-size:.95rem;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--fg);cursor:pointer}',
  '.ps-opt .ps-opt-n{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-weight:700;font-size:.8rem;background:var(--accent-soft);color:var(--accent)}',
  '.ps-opt.on{border-color:var(--accent);background:var(--accent-soft)}',
  '.ps-opt.on .ps-opt-n{background:var(--accent);color:#fff}',
  '.ps-opt:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
  '.ps-bar{height:10px;border-radius:999px;background:var(--accent-soft);overflow:hidden}',
  '.ps-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--btn))}',
  '.ps-trait-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}',
  '.ps-trait-p{font-size:1.5rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}',
  '.ps-trait-p span{font-size:.68rem;font-weight:600;color:var(--muted);margin-inline-start:4px}',
  '.ps-trait-m{font-size:.8rem;color:var(--muted);margin-top:6px}',
  '.ps-meta{font-size:.82rem;color:var(--muted);margin-top:10px}',
  '.ps-badge{display:inline-block;vertical-align:middle;font-size:.66rem;font-weight:700;letter-spacing:0;padding:3px 9px;border-radius:999px;background:#fff4d6;color:#8a5a00;border:1px solid #f0d79a;margin-inline-start:6px}',
  '.ps-prelim{display:grid;gap:8px;margin:14px 0 4px}',
  '.ps-prow{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:11px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}',
  '.ps-prow-n{font-weight:600}',
  '.ps-prow-v{font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}',
  '.ps-prow-v span{font-size:.72rem;font-weight:600;color:var(--muted)}',
  '.ps-prow-p{font-size:1rem;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums;min-width:74px;text-align:end}',
  '.ps-prow-p span{font-size:.7rem;font-weight:600}',
  '.ps-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}',
  '@media (max-width:520px){.ps-item{font-size:1.06rem}}'
].join("\n");
function injectCss() {
  if (byId("ps-style")) return;
  var s = document.createElement("style");
  s.id = "ps-style"; s.textContent = CSS;
  document.head.appendChild(s);
}

/* ---------- views ---------- */
function viewIntro(who, res) {
  var rs = respondents();
  var sel = rs.length > 1
    ? '<label for="psWho">' + esc(q("Who is answering?", "مين اللي بيجاوب؟")) + '</label><select id="psWho">' +
      rs.map(function (r) { return '<option value="' + esc(r.id) + '"' + (r.id === who ? " selected" : "") + '>' + esc(r.name) + '</option>'; }).join("") + '</select>'
    : "";
  var started = res.answered > 0;
  return '<div class="card"><h2>' + esc(q("Personality", "الشخصية")) + '</h2>' +
    '<p>' + esc(q(
      "A self-report questionnaire on five broad personality traits: how you usually think, feel and act. It is not an exercise and it has no right answers.",
      "استبيان تقييم ذاتي عن خمس سمات شخصية عامة: طريقتك المعتادة في التفكير والإحساس والسلوك. ليس تمرينًا، ومفيش إجابات صح أو غلط.")) + '</p>' +
    '<div class="ps-facts">' +
      '<span class="ps-fact"><b>20</b> ' + esc(q("free", "مجانًا")) + '</span>' +
      '<span class="ps-fact"><b>50</b> ' + esc(q("for the full result", "للنتيجة الكاملة")) + '</span>' +
      '<span class="ps-fact"><b>~8</b> ' + esc(q("minutes", "دقائق")) + '</span>' +
      '<span class="ps-fact"><b>1–5</b> ' + esc(q("agreement scale", "مقياس الموافقة")) + '</span>' +
    '</div>' +
    '<p class="q-ind">' + esc(q(
      "The first twenty questions are free and cover all five traits. Answering the last thirty opens the full result.",
      "أول عشرين سؤال مجانًا وبيغطّوا السمات الخمسة كلها. وتكملة الثلاثين الباقية هي اللي بتفتح النتيجة الكاملة.")) + '</p>' +
    '<p class="q-ind">' + esc(q(
      "Rate how accurately each statement describes you as you generally are now, not as you would like to be. Answer for yourself; the result is a description, not a judgement.",
      "قيّم مدى انطباق كل عبارة عليك كما أنت الآن في الغالب، وليس كما تحب أن تكون. جاوب عن نفسك؛ والنتيجة وصف، مش حكم.")) + '</p>' +
    sel +
    '<div class="ps-actions"><button type="button" class="primary" id="psStart">' +
      esc(started ? q("Continue", "استكمال") : q("Start", "ابدأ")) + '</button>' +
      (started ? '<span class="ps-meta">' + esc(q(res.answered + " of 50 answered", res.answered + " من 50 تمت الإجابة")) + '</span>' : "") +
    '</div>' +
    '<div class="note" style="margin-top:14px">' + esc(q(
      "Development and feedback only. Not a pass/fail result and not a hiring cut score.",
      "للتطوير والتغذية الراجعة فقط. ليست نتيجة نجاح أو رسوب، وليست درجة قطع في التوظيف.")) + '</div>' +
    '</div>' + nav();
}

function viewItem(who, a) {
  var i = Math.max(0, Math.min(ITEMS.length - 1, ui.idx));
  var it = ITEMS[i];
  var answered = a.filter(function (v) { return v; }).length;
  var pctDone = Math.round(100 * answered / ITEMS.length);
  var last = i === ITEMS.length - 1;
  var opts = [1, 2, 3, 4, 5].map(function (v) {
    var l = LIKERT[v];
    return '<button type="button" class="ps-opt' + (a[i] === v ? " on" : "") + '" data-ps-pick="' + v + '" aria-pressed="' + (a[i] === v) + '">' +
      '<span class="ps-opt-n">' + v + '</span><span class="ps-opt-l">' + esc(isAr() ? l.ar : l.en) + '</span></button>';
  }).join("");
  return '<div class="card"><h2>' + esc(q("Personality", "الشخصية")) + '</h2>' +
    '<p class="q-ind">' + esc(q("Statement " + (i + 1) + " of 50", "العبارة " + (i + 1) + " من 50")) +
      ' · ' + esc(whoName(who)) + '</p>' +
    '<div class="ps-prog" role="progressbar" aria-valuemin="0" aria-valuemax="50" aria-valuenow="' + answered + '"><i style="width:' + pctDone + '%"></i></div>' +
    '<p class="ps-item">' + esc(isAr() ? it.ar : it.en) + '</p>' +
    '<div class="ps-scale" role="group" aria-label="' + esc(q("How accurately does this describe you?", "ما مدى انطباق هذا الوصف عليك؟")) + '">' + opts + '</div>' +
    '<div class="ps-actions">' +
      '<button type="button" class="ghost" id="psPrev"' + (i === 0 ? " disabled" : "") + '>' + esc(q("Previous", "السابق")) + '</button>' +
      (last ? '<button type="button" class="primary" id="psDone">' + esc(q("See result", "اعرض النتيجة")) + '</button>' : '') +
      '<span class="ps-meta">' + esc(q(answered + " answered", "تمت الإجابة على " + answered)) + '</span>' +
    '</div></div>' + nav();
}

function viewPrelim(who, res) {
  var free = scoreFree(answersOf(who));
  var rows = TRAITS.map(function (t) {
    var s = free.traits[t];
    var pct = (s.mean == null) ? null : percentile(t, s.mean);
    return '<div class="ps-prow"><span class="ps-prow-n">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
      '<span class="ps-prow-v">' + (s.mean == null ? "—" : s.mean.toFixed(1)) + '<span> / 5</span></span>' +
      '<span class="ps-prow-p">' + (pct == null ? "—" : pctLabel(pct)) + '<span> ' + esc(q("pct", "المئين")) + '</span></span></div>';
  }).join("");
  return '<div class="card"><h2>' + esc(q("Preliminary result", "نتيجة مبدئية")) + '</h2>' +
    '<p class="q-ind">' + esc(whoName(who)) + ' · ' + esc(q("a first read from 20 of the 50 statements", "قراءة أولى من 20 عبارة من أصل 50")) + '</p>' +
    '<div class="ps-prelim">' + rows + '</div>' +
    '<div class="note" style="margin-top:12px">' + esc(q(
      "A first read from 20 of the 50 statements: five numbers and where they sit, nothing more. No interpretation, no actions and no report yet. Those come with the full result after the remaining thirty.",
      "دي قراءة أولى من 20 عبارة من أصل 50: خمسة أرقام وموقعها من العينة، وبس. مفيش تفسير ولا خطوات ولا تقرير لسه. كل ده مع النتيجة الكاملة بعد الثلاثين الباقية.")) + '</div>' +
    '<div class="ps-actions"><button type="button" class="primary" id="psContinue">' +
      esc(q("Answer the last 30", "كمّل الـ30 الباقية")) + '</button>' +
      '<button type="button" class="ghost" id="psReview">' + esc(q("Review my answers", "راجع إجاباتي")) + '</button>' +
    '</div>' +
    '<p class="ps-meta">' + esc(q("Your 20 answers are kept; you are not starting over.", "إجاباتك العشرين محفوظة، ومش هتبدأ من الأول.")) + '</p>' +
    '</div>' + nav();
}

function viewResult(who, res) {
  var cards = TRAITS.map(function (t) {
    var s = res.traits[t], b = band(s.pct);
    return '<div class="trcard"><div class="ps-trait-h"><span class="ps-trait-n">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
      '<span class="ps-trait-p">' + pctLabel(s.pct) + '<span>' + esc(q("percentile", "المئين")) + '</span></span></div>' +
      '<div class="ps-bar" style="margin-top:8px"><i style="width:' + Math.max(2, Math.min(100, s.pct)) + '%"></i></div>' +
      '<div class="ps-trait-m">' + esc(q("Mean", "المتوسط") + " " + s.mean.toFixed(1) + " / 5 · " + (isAr() ? b.ar : b.en)) + '</div></div>';
  }).join("");
  var rec = recordOf(who);
  var when = (rec && rec.at) ? ' · <span dir="ltr">' + esc(rec.at.slice(0, 10)) + '</span>' : "";
  return '<div class="card"><h2>' + esc(q("Full result", "النتيجة الكاملة")) + '</h2>' +
    '<p class="q-ind">' + esc(whoName(who)) + when + '</p>' +
    '<div class="trgrid">' + cards + '</div>' +
    '<p class="q-ind">' + esc(q(
      "Each score is the mean of that trait's 10 items after reverse scoring the negatively keyed ones. The percentile is the share of the reference sample that scored at or below the same mean.",
      "كل درجة هي متوسط أسئلة السمة العشرة بعد عكس الأسئلة السلبية. والمئين هو نسبة العينة المرجعية التي حصلت على نفس المتوسط أو أقل.")) + '</p>' +
    '<p class="ps-meta">' + esc(q(
      "Percentiles compare your score with " + fmtN(NORM.n) + " complete responses to the same 50 items, collected online between 2016 and 2018. That sample is international and self-selected.",
      "المئين يقارن درجتك بـ " + fmtN(NORM.n) + " استجابة كاملة لنفس الأسئلة الخمسين، جُمعت عبر الإنترنت بين 2016 و 2018. العينة دولية ومتطوعون اختاروا المشاركة بأنفسهم."
    )) + '</p>' +
    '<div class="note" style="margin-top:12px">' + esc(q(
      "Development and feedback only: no type, no pass/fail, and not a hiring cut score.",
      "للتطوير والتغذية الراجعة فقط: بلا تصنيف نمطي، وبلا نجاح أو رسوب، وليس درجة قطع للتوظيف.")) + '</div>' +
    '<div class="ps-actions"><button type="button" class="ghost" id="psRetake">' + esc(q("Retake", "إعادة")) + '</button>' +
      '<span class="ps-meta">' + esc(q("Saved with the project", "محفوظة مع المشروع")) + '</span></div>' +
    '</div>' + nav();
}

function nav() { try { return typeof navHtml === "function" ? navHtml() : ""; } catch (e) { return ""; } }

/* ---------- render + events ---------- */
function paint() {
  injectCss();
  var host = byId("stage");
  if (!host) return;
  var who = currentWho();
  var a = answersOf(who);
  var res = scoreAnswers(a);
  var html;
  if (ui.view === "item") html = viewItem(who, a);
  else if (res.answered === ITEMS.length) html = viewResult(who, res);
  else if (res.answered >= FREE && !ui.cont) html = viewPrelim(who, res);
  else html = viewIntro(who, res);
  host.innerHTML = html;
  bind(host);
}
function goToItem(at) {
  ui.view = "item";
  ui.idx = Math.max(0, Math.min(ITEMS.length - 1, at));
  paint();
}
function firstUnanswered(a) { for (var i = 0; i < a.length; i++) if (!a[i]) return i; return 0; }

function bind(host) {
  if (host.dataset.psBound) return;
  host.dataset.psBound = "1";
  host.addEventListener("click", function (e) {
    var t = e.target;
    var pick = t.closest ? t.closest("[data-ps-pick]") : null;
    if (pick) {
      var who = currentWho();
      saveAnswer(who, ui.idx, Number(pick.dataset.psPick));
      paint();                                   // immediate feedback on the chosen row
      if (ui.timer) clearTimeout(ui.timer);
      ui.timer = setTimeout(function () {
        var a = answersOf(who);
        var ans = 0; for (var k = 0; k < a.length; k++) if (a[k]) ans++;
        if (ans >= FREE && ans < ITEMS.length && !ui.cont) ui.view = "auto";   // the gate at 20
        else if (ui.idx < ITEMS.length - 1) ui.idx += 1;
        else { var miss = firstUnanswered(a); if (a[ITEMS.length - 1] && a.indexOf(null) < 0) ui.view = "auto"; else ui.idx = miss; }
        paint();
      }, 170);
      return;
    }
    if (t.closest && t.closest("#psStart")) { var st = answersOf(currentWho()); var an = 0; for (var z = 0; z < st.length; z++) if (st[z]) an++; if (an >= FREE) ui.cont = true; goToItem(firstUnanswered(st)); return; }
    if (t.closest && t.closest("#psPrev")) { goToItem(ui.idx - 1); return; }
    if (t.closest && t.closest("#psDone")) { ui.view = "auto"; paint(); return; }
    if (t.closest && t.closest("#psContinue")) { ui.cont = true; goToItem(firstUnanswered(answersOf(currentWho()))); return; }
    if (t.closest && t.closest("#psReview")) { goToItem(0); return; }
    if (t.closest && t.closest("#psRetake")) { clearRecord(currentWho()); ui.view = "item"; ui.idx = 0; ui.cont = false; paint(); return; }
  });
  host.addEventListener("change", function (e) {
    if (e.target && e.target.id === "psWho") { ui.who = e.target.value; ui.view = "auto"; ui.cont = false; paint(); }
  });
}

/* ---------- public surface ---------- */
root.ACPersonality = {
  version: VERSION,
  items: ITEMS,
  norm: NORM,
  score: scoreAnswers,
  percentile: percentile,
  stage: function () { paint(); },
  reset: function () { ui.who = null; ui.view = "auto"; ui.idx = 0; }
};

})(typeof window !== "undefined" ? window : this);
