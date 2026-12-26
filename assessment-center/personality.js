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
  means: {E: 2.959, A: 3.774, C: 3.366, ES: 2.933, O: 3.899},
  sds: {E: 0.910, A: 0.729, C: 0.737, ES: 0.859, O: 0.630},
  pct: {
    E: [0.7, 1.4, 2.3, 3.3, 4.8, 6.3, 8.2, 10.2, 12.5, 15.0, 17.9, 20.8, 24.1, 27.4, 31.0, 34.5, 38.3, 42.1, 46.1, 49.9, 54.1, 57.8, 61.7, 65.3, 68.9, 72.2, 75.5, 78.6, 81.6, 84.3, 86.8, 89.1, 91.2, 93.0, 94.6, 95.9, 97.1, 98.0, 98.8, 99.4, 100.0],
    A: [0.1, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1.1, 1.4, 1.8, 2.3, 2.9, 3.6, 4.4, 5.4, 6.6, 7.9, 9.5, 11.3, 13.4, 15.9, 18.7, 21.9, 25.4, 29.5, 33.8, 38.6, 43.7, 49.3, 54.9, 60.8, 66.4, 71.9, 76.8, 81.6, 85.8, 90.0, 93.1, 96.0, 98.1, 100.0],
    C: [0.0, 0.1, 0.1, 0.2, 0.4, 0.6, 0.9, 1.4, 2.0, 2.8, 3.9, 5.2, 7.0, 8.9, 11.4, 14.1, 17.4, 20.9, 24.9, 29.2, 34.0, 38.7, 43.8, 48.8, 54.0, 58.9, 63.8, 68.5, 73.1, 77.1, 81.1, 84.4, 87.6, 90.2, 92.6, 94.5, 96.3, 97.5, 98.5, 99.2, 100.0],
    ES: [0.5, 1.0, 1.6, 2.4, 3.7, 5.1, 6.8, 8.7, 11.2, 13.8, 16.7, 19.8, 23.3, 26.9, 30.8, 34.6, 38.8, 42.9, 47.2, 51.3, 55.7, 59.7, 63.8, 67.6, 71.4, 74.9, 78.3, 81.4, 84.3, 86.8, 89.2, 91.1, 93.0, 94.5, 95.8, 96.8, 97.9, 98.6, 99.1, 99.5, 100.0],
    O: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.2, 0.2, 0.3, 0.5, 0.6, 0.9, 1.3, 1.8, 2.4, 3.3, 4.3, 5.8, 7.5, 10.0, 12.6, 15.9, 19.5, 23.7, 28.2, 33.3, 38.6, 44.5, 50.3, 56.4, 62.3, 68.2, 73.6, 78.9, 83.6, 88.1, 91.7, 94.9, 97.4, 100.0]
  }
};

/* The comparison table for the free twenty. Same rows, same years, same four
   statements per trait that the free part actually asks, so a four-item mean is
   read against four-item means. Built 12 December from the same raw file. */
/* The public submission. One constant so the exec URL changes in one place.
   Nothing here can block the report: every failure is logged and swallowed. */
var SUBMIT_URL = "https://script.google.com/macros/s/AKfycbxFZ77soI2VgHSHC10LbSR4KL_KNS_3XEAfaH0GqqJi4_d5VgrXSklikNwZBvAvfAEs/exec";
/* How many answers the public submission needs. Aligned with the user disclosure:
   data is ONLY sent after all 50 items are answered (never silently at 20). */
var SUBMIT_AT = 50;
function deviceId() {
  try {
    var k = "ac_device_id", v = localStorage.getItem(k);
    if (v && /^[a-z0-9]{16,64}$/.test(v)) return v;
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    v = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    localStorage.setItem(k, v);
    return v;
  } catch (e) { return "no-store"; }
}
var SUBMITTED = {};
var INFLIGHT = {};
function submitPersonality(who) {
  try {
    var a = answersOf(who);
    if (!a) return;
    var answered = 0;
    for (var q = 0; q < a.length; q++) if (a[q]) answered++;
    if (answered < SUBMIT_AT) return;
    var m = metaOf(who);
    var email = String(m.email || "").trim().toLowerCase();
    /* Full 50-item submission only when all 50 answers are complete. */
    var free = answered < ITEMS.length;
    var action = free ? "submitPersonalityFreePublic" : "submitPersonalityPublic";
    var count = free ? FREE : ITEMS.length;
    var key = action + "|" + who + "|" + email;
    if (SUBMITTED[key] || INFLIGHT[key]) return;
    INFLIGHT[key] = 1;
    var body = {
      action: action,
      name: String(m.name || "").trim(),
      email: email,
      lang: isAr() ? "ar" : "en",
      answers: a.slice(0, count).map(function (v) { return v ? Number(v) : null; }),
      n: count,
      scores: {}, pcts: {},
      norm4: "osp_ipip50_2018_n874434_four",
      ua: deviceId(),
      hp: (document.getElementById("psHp") || {}).value || ""
    };
    if (!free) body.norm = "osp_ipip50_2018_n874434";
    var tbl = free ? NORM4 : NORM;
    TRAITS.forEach(function (t) {
      var sum = 0, cnt = 0;
      for (var i = 0; i < count; i++) {
        if (ITEMS[i].t !== t || !a[i]) continue;
        sum += ITEMS[i].k ? Number(a[i]) : (6 - Number(a[i]));
        cnt += 1;
      }
      if (!cnt) { body.scores[t] = null; body.pcts[t] = null; return; }
      var mean = sum / cnt;
      body.scores[t] = Number(mean.toFixed(3));
      body.pcts[t] = Math.round(percentile(t, mean, tbl));
    });
    postPersonality(body, 1, key);
  } catch (e) { try { console.warn("personality submit skipped:", e && e.message); } catch (_) {} }
}
function postPersonality(body, tries, key) {
  try {
    fetch(SUBMIT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "rejected");
        if (key) { delete INFLIGHT[key]; SUBMITTED[key] = 1; }
      })
      .catch(function (err) {
        try { console.warn("personality submit failed:", (err && err.message) || err); } catch (_) {}
        /* A rejection on the payload itself will not get better by asking again. */
        var fatal = /invalid_answers|scores_mismatch|bad_request|too_many|unsupported_action|login_required/i.test(String((err && err.message) || ""));
        if (tries > 0 && !fatal) {
          setTimeout(function () { postPersonality(body, tries - 1, key); }, 2500);
        } else if (key) {
          delete INFLIGHT[key];
        }
      });
  } catch (e) {
    if (key) delete INFLIGHT[key];
    try { console.warn("personality submit failed:", e && e.message); } catch (_) {}
  }
}

var NORM4 = {
  n: 874434,
  source: "Open-Source Psychometrics Project, IPIP-50, online 2016-2018; four statements per trait",
  means: {E: 2.995, A: 3.827, C: 3.441, ES: 2.677, O: 3.918},
  sds: {E: 0.978, A: 0.809, C: 0.821, ES: 0.899, O: 0.750},
  pct: {
    E: [2.2, 2.2, 5.0, 5.0, 5.0, 9.1, 9.1, 9.1, 14.2, 14.2, 21.1, 21.1, 28.4, 28.4, 28.4, 36.9, 36.9, 36.9, 45.4, 45.4, 55.0, 55.0, 63.4, 63.4, 63.4, 71.9, 71.9, 71.9, 79.0, 79.0, 86.0, 86.0, 91.1, 91.1, 91.1, 95.2, 95.2, 95.2, 98.0, 98.0, 100.0],
    A: [0.2, 0.2, 0.5, 0.5, 0.5, 1.0, 1.0, 1.0, 1.8, 1.8, 3.3, 3.3, 5.3, 5.3, 5.3, 8.4, 8.4, 8.4, 12.6, 12.6, 19.2, 19.2, 26.9, 26.9, 26.9, 36.9, 36.9, 36.9, 47.7, 47.7, 60.3, 60.3, 71.5, 71.5, 71.5, 82.1, 82.1, 82.1, 91.4, 91.4, 100.0],
    C: [0.2, 0.2, 0.6, 0.6, 0.6, 1.4, 1.4, 1.4, 3.0, 3.0, 6.1, 6.1, 10.5, 10.5, 10.5, 17.0, 17.0, 17.0, 24.9, 24.9, 35.4, 35.4, 45.9, 45.9, 45.9, 57.4, 57.4, 57.4, 67.9, 67.9, 78.3, 78.3, 86.0, 86.0, 86.0, 92.4, 92.4, 92.4, 96.6, 96.6, 100.0],
    ES: [2.8, 2.8, 6.7, 6.7, 6.7, 12.6, 12.6, 12.6, 19.7, 19.7, 29.5, 29.5, 39.5, 39.5, 39.5, 50.4, 50.4, 50.4, 60.3, 60.3, 70.3, 70.3, 77.8, 77.8, 77.8, 84.4, 84.4, 84.4, 89.2, 89.2, 93.4, 93.4, 95.9, 95.9, 95.9, 97.7, 97.7, 97.7, 98.9, 98.9, 100.0],
    O: [0.1, 0.1, 0.1, 0.1, 0.1, 0.4, 0.4, 0.4, 0.7, 0.7, 1.6, 1.6, 2.9, 2.9, 2.9, 5.5, 5.5, 5.5, 9.3, 9.3, 16.0, 16.0, 23.6, 23.6, 23.6, 33.4, 33.4, 33.4, 44.1, 44.1, 56.7, 56.7, 68.3, 68.3, 68.3, 79.9, 79.9, 79.9, 90.3, 90.3, 100.0]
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
function percentile(t, mean, tbl) {
  var k = Math.round((mean - 1) * 10);
  if (k < 0) k = 0; if (k > 40) k = 40;
  return (tbl || NORM).pct[t][k];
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
/* The free part scores four items per trait, so its mean is read against NORM4:
   the same four statements, scored the same way, in the same 874,434 rows. */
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
  TRAITS.forEach(function (t) {
    var m = counts[t] ? sums[t] / counts[t] : null;
    traits[t] = { mean: m, pct: m == null ? null : percentile(t, m, NORM4), n: counts[t] };
  });
  return { answered: answered, traits: traits };
}
function pctNum(p) { return Math.max(0, Math.min(100, Math.round(p))); }
/* The client-facing name for the percentile. The table is cumulative: every cell
   is the share of the sample whose mean was at or below that score, so the label
   says "at or below" and not "below". Decided 12 December, second pass. */
function belowLabel(p) {
  var n = pctNum(p);
  if (n >= 100) return q("100% of the sample scored at or below your score", "100٪ من العينة درجتهم أقل منك أو زيك");
  if (n <= 0) return q("nobody in the sample scored at or below your score", "لا أحد في العينة درجته أقل منك أو زيك");
  /* «فقط» only where it is true: below half the sample it says the number is
     small, above half it would read as if the score were low. */
  if (n < 50) return q("only " + n + "% at or below your score", n + "٪ فقط أقل منك أو زيك");
  return q(n + "% at or below your score", n + "٪ أقل منك أو زيك");
}
function psign() { return q("%", "٪"); }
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
  var meta = metaOf(who);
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
    '<div class="ps-form"><div class="ps-form-h">' + esc(q("Before you start — your name and email, then four short answers", "قبل ما تبدأ — اسمك وإيميلك، وبعدهم أربع إجابات قصيرة")) + '</div>' +
      '<label for="psName">' + esc(q("Your name", "اسمك")) + ' <b>*</b></label>' +
      '<input id="psName" type="text" maxlength="60" value="' + esc(meta.name || "") + '" placeholder="' + esc(q("As you want it on the report", "زي ما تحب يظهر في التقرير")) + '">' +
      '<label for="psEmail">' + esc(q("Your email", "إيميلك")) + ' <b>*</b></label>' +
      '<input id="psEmail" type="email" inputmode="email" dir="ltr" maxlength="120" value="' + esc(meta.email || "") + '" placeholder="name@company.com">' +
      '<p class="ps-meta" id="psReqMsg" style="color:#B08500;min-height:1em"></p>' +
      '<input id="psHp" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<label for="psJob">' + esc(q("Job title", "المسمى الوظيفي")) + '</label>' +
      '<input id="psJob" type="text" maxlength="60" value="' + esc(meta.job || "") + '" placeholder="' + esc(q("e.g. HR manager", "مثال: مدير موارد بشرية")) + '">' +
      '<label for="psSector">' + esc(q("Sector", "القطاع")) + '</label>' +
      '<select id="psSector">' +
        [["", q("Choose", "اختر")], ["hr", q("Human resources", "موارد بشرية")], ["ops", q("Operations", "تشغيل")], ["sales", q("Sales", "مبيعات")], ["tech", q("Technology", "تكنولوجيا")], ["finance", q("Finance", "مالية")], ["health", q("Health", "صحة")], ["edu", q("Education", "تعليم")], ["other", q("Other", "أخرى")]]
          .map(function (o) { return '<option value="' + o[0] + '"' + ((meta.sector || "") === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") +
      '</select>' +
      '<label for="psChallenge">' + esc(q("The biggest challenge in your work right now", "أكبر تحدي في شغلك دلوقتي")) + '</label>' +
      '<textarea id="psChallenge" rows="2" maxlength="140" placeholder="' + esc(q("One sentence is enough", "جملة واحدة تكفي")) + '">' + esc(meta.challenge || "") + '</textarea>' +
      '<label for="psGender">' + esc(q("The report addresses you as", "التقرير يكلمك بصيغة")) + '</label>' +
      '<select id="psGender">' +
        [["", q("Choose", "اختر")], ["f", q("She", "أنثى")], ["m", q("He", "ذكر")]].map(function (o) {
          return '<option value="' + o[0] + '"' + (genderOf(meta) === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>';
        }).join("") +
      '</select>' +
      '<p class="ps-meta">' + esc(q("Name and email are required. The four below are optional: they are what lets the report talk about your work rather than about people in general.", "الاسم والإيميل مطلوبين. الأربعة اللي تحت اختيارية، وهي اللي بتخلي التقرير يتكلم عن شغلك مش عن الناس بشكل عام.")) + '</p>' +
      '<p class="ps-meta">' + esc(q("When you finish the fifty, your answers and scores are saved with your name and email so the report can be sent to you. Development and feedback only; never sold.", "لما تخلص الخمسين، إجاباتك ودرجاتك بتتحفظ مع اسمك وإيميلك عشان التقرير يوصلك. للتطوير والتغذية الراجعة فقط، ومش بتتباع لأي جهة.")) + '</p>' +
    '</div>' +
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
    var pct = (s.mean == null) ? null : percentile(t, s.mean, NORM4);
    return '<div class="ps-prow"><span class="ps-prow-n">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
      '<span class="ps-prow-v">' + (s.mean == null ? "—" : s.mean.toFixed(1)) + '<span> / 5</span></span>' +
      '<span class="ps-prow-p">' + (pct == null ? "—" : pctNum(pct) + psign()) + '<span> ' + esc(q("at or below yours", "أقل منك أو زيك")) + '</span></span></div>';
  }).join("");
  return '<div class="card"><h2>' + esc(q("Preliminary result", "نتيجة مبدئية")) + '</h2>' +
    '<p class="q-ind">' + esc(whoName(who)) + ' · ' + esc(q("a first read from 20 of the 50 statements", "قراءة أولى من 20 عبارة من أصل 50")) + '</p>' +
    '<div class="ps-prelim">' + rows + '</div>' +
    '<div class="ps-sheet acdoc">' + onePagerInner(free, who) + '</div>' +
    '<div class="ps-actions"><button type="button" class="primary" id="psContinue">' +
      esc(q("Answer the last 30", "كمّل الـ30 الباقية")) + '</button>' +
      '<button type="button" class="ghost ps-dl" data-ps-pdf="one">' + esc(q("Download this page (PDF)", "نزّل الصفحة (PDF)")) + '</button>' +
      '<button type="button" class="ghost" id="psReview">' + esc(q("Review my answers", "راجع إجاباتي")) + '</button>' +
    '</div>' +
    '<p class="ps-meta">' + esc(q("Your 20 answers are kept; you are not starting over.", "إجاباتك العشرين محفوظة، ومش هتبدأ من الأول.")) + '</p>' +
    '</div>' + nav();
}

function viewResult(who, res) {
  var cards = TRAITS.map(function (t) {
    var s = res.traits[t], b = band(s.pct);
    return '<div class="trcard"><div class="ps-trait-h"><span class="ps-trait-n">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
      '<span class="ps-trait-p">' + pctNum(s.pct) + psign() + '<span>' + esc(q("at or below yours", "أقل منك أو زيك")) + '</span></span></div>' +
      '<div class="ps-bar" style="margin-top:8px"><i style="width:' + Math.max(2, Math.min(100, s.pct)) + '%"></i></div>' +
      '<div class="ps-trait-m">' + esc(q("Mean", "المتوسط") + " " + s.mean.toFixed(1) + " / 5 · " + (isAr() ? b.ar : b.en)) + '</div></div>';
  }).join("");
  var rec = recordOf(who);
  var when = (rec && rec.at) ? ' · <span dir="ltr">' + esc(rec.at.slice(0, 10)) + '</span>' : "";
  return '<div class="card"><h2>' + esc(q("Full result", "النتيجة الكاملة")) + '</h2>' +
    '<p class="q-ind">' + esc(whoName(who)) + when + '</p>' +
    '<div class="trgrid">' + cards + '</div>' +
    '<p class="q-ind">' + esc(q(
      "Each score is the mean of that trait's 10 items after reverse scoring the negatively keyed ones. The share at or below your score is the share of the reference sample whose mean was at or below yours.",
      "كل درجة هي متوسط أسئلة السمة العشرة بعد عكس الأسئلة السلبية. ونسبة اللي أقل منك أو زيك هي نسبة العينة المرجعية اللي درجتها أقل من درجتك أو زيها.")) + '</p>' +
    '<p class="ps-meta">' + esc(q(
      "The share at or below your score is calculated from a reference sample of " + fmtN(NORM.n) + " complete responses collected online between 2016 and 2018. That sample is international and self-selected.",
      "نسبة اللي أقل منك أو زيك تُحسب من عينة مرجعية دولية من " + fmtN(NORM.n) + " استجابة كاملة، جُمعت عبر الإنترنت بين 2016 و 2018. العينة دولية ومتطوعون اختاروا المشاركة بأنفسهم."
    )) + '</p>' +
    '<div class="note" style="margin-top:12px">' + esc(q(
      "Development and feedback only: no type, no pass/fail, and not a hiring cut score.",
      "للتطوير والتغذية الراجعة فقط: بلا تصنيف نمطي، وبلا نجاح أو رسوب، وليس درجة قطع للتوظيف.")) + '</div>' +
    '<div class="ps-sheet acdoc">' + fullSheetInner(res, who) + '</div>' +
    '<div class="ps-actions"><button type="button" class="primary ps-dl" data-ps-pdf="full">' +
      esc(q("Download the report (3 pages)", "نزّل تقريرك (3 صفحات)")) + '</button>' +
      '<button type="button" class="ghost" id="psRetake">' + esc(q("Retake", "إعادة")) + '</button>' +
      '<span class="ps-meta">' + esc(q("Saved with the project", "محفوظة مع المشروع")) + '</span></div>' +
    '</div>' + nav();
}

function nav() { try { return typeof navHtml === "function" ? navHtml() : ""; } catch (e) { return ""; } }

/* ---------- render + events ---------- */
function paint() {
  injectCss();
  injectDocCss();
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
        if (ans >= SUBMIT_AT) submitPersonality(who);   // fire and forget; never blocks the report
        if (ans >= FREE && ans < ITEMS.length && !ui.cont) ui.view = "auto";   // the gate at 20
        else if (ui.idx < ITEMS.length - 1) ui.idx += 1;
        else { var miss = firstUnanswered(a); if (a[ITEMS.length - 1] && a.indexOf(null) < 0) ui.view = "auto"; else ui.idx = miss; }
        paint();
      }, 170);
      return;
    }
    if (t.closest && t.closest("#psStart")) {
      var whoNow = currentWho(), mNow = metaOf(whoNow), msg = document.getElementById("psReqMsg");
      var nm = String(mNow.name || "").trim(), em = String(mNow.email || "").trim().toLowerCase();
      if (nm.length < 2) { if (msg) msg.textContent = q("Please write your name.", "اكتب اسمك من فضلك."); var f1 = document.getElementById("psName"); if (f1) f1.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { if (msg) msg.textContent = q("Please write a valid email address.", "اكتب إيميل صحيح من فضلك."); var f2 = document.getElementById("psEmail"); if (f2) f2.focus(); return; }
      if (msg) msg.textContent = "";
      setMeta(whoNow, { name: nm, email: em });
      var st = answersOf(whoNow); var an = 0; for (var z = 0; z < st.length; z++) if (st[z]) an++; if (an >= FREE) ui.cont = true; goToItem(firstUnanswered(st)); return;
    }
    if (t.closest && t.closest("#psPrev")) { goToItem(ui.idx - 1); return; }
    if (t.closest && t.closest("#psDone")) { ui.view = "auto"; paint(); return; }
    var dl = t.closest ? t.closest("[data-ps-pdf]") : null;
    if (dl) { downloadReport(dl.getAttribute("data-ps-pdf"), dl); return; }
    if (t.closest && t.closest("#psContinue")) { ui.cont = true; goToItem(firstUnanswered(answersOf(currentWho()))); return; }
    if (t.closest && t.closest("#psReview")) { goToItem(0); return; }
    if (t.closest && t.closest("#psRetake")) { clearRecord(currentWho()); ui.view = "item"; ui.idx = 0; ui.cont = false; paint(); return; }
  });
  function saveMetaField(el) {
    var id = el && el.id;
    if (id === "psName") setMeta(currentWho(), { name: el.value });
    else if (id === "psEmail") setMeta(currentWho(), { email: String(el.value || "").trim().toLowerCase() });
    else if (id === "psJob") setMeta(currentWho(), { job: el.value });
    else if (id === "psSector") setMeta(currentWho(), { sector: el.value });
    else if (id === "psChallenge") setMeta(currentWho(), { challenge: el.value });
    else if (id === "psGender") setMeta(currentWho(), { gender: el.value });
  }
  host.addEventListener("input", function (e) { if (e.target && /^ps(Name|Email|Job|Challenge)$/.test(e.target.id)) saveMetaField(e.target); });
  host.addEventListener("change", function (e) {
    if (e.target && e.target.id === "psWho") { ui.who = e.target.value; ui.view = "auto"; ui.cont = false; paint(); return; }
    if (e.target && /^ps(Name|Email|Job|Sector|Challenge|Gender)$/.test(e.target.id)) saveMetaField(e.target);
  });
}


/* ============================================================================
   Report content — written once, role-neutral, and with no second person, so
   it reads the same for a man or a woman and for any job. Three positions per
   trait follow the five bands of the full result: high = 60 and above,
   middle = 40 to 59, low = 39 and below. Each position carries what it usually
   looks like at work, and one step that can be done inside a week.
   ========================================================================== */
var CONTENT = {
  E: {
    def: { en: "Where energy comes from: people and meetings, or quiet work.",
           ar: "من أين تأتي الطاقة: من الناس واللقاءات أم من العمل الهادئ." },
    low: {
      what: { en: "Quiet work, one to one or in a small group, usually suits best, and large meetings take more out of the day than they give back. The advantage is that the file is ready before the discussion, and listening runs longer than talking.",
              ar: "العمل الهادئ في محادثة ثنائية أو مجموعة صغيرة هو الأنسب عادةً، والاجتماعات الكبيرة تأخذ من اليوم أكثر مما تعطي. الميزة أن الملف يُجهَّز قبل النقاش، والإنصات أطول من الكلام." },
      step: { en: "Before a large meeting, write the three points worth leaving with, and ask the facilitator for a defined slot on one of them.",
              ar: "قبل كل اجتماع كبير، كتابة ثلاث نقاط مطلوب الخروج بها، وطلب دور محدد في نقطة واحدة من مُيسِّر الاجتماع." }
    },
    mid: {
      what: { en: "A working balance between meetings and desk work: participating when there is a reason, and getting the review done on time. The point to watch is that the first conversation is often left to someone else to open.",
              ar: "توازن عملي بين الاجتماعات والعمل المكتبي: المشاركة عندما يكون لها سبب، والمراجعة في وقتها. نقطة الانتباه أن المحادثة الأولى تُترك غالبًا لغيرك ليبدأها." },
      step: { en: "Open one work conversation each week with a manager or colleague nobody has spoken to that week.",
              ar: "بدء محادثة عمل واحدة كل أسبوع مع مدير أو زميل لم يكن هناك تواصل معه هذا الأسبوع." }
    },
    high: {
      what: { en: "Conversations open before they are asked for, and meetings move quickly. The price is that the quiet work, review, numbers and files, is pushed back in favour of the room.",
              ar: "الحوار يُفتح قبل أن يُطلب، والاجتماعات تتحرك بسرعة. الثمن أن العمل الهادئ — المراجعة والأرقام والملفات — يتأخر لصالح اللقاءات." },
      step: { en: "Block two hours a week with no meetings for review and files, and put them in the calendar before anything else.",
              ar: "حجز ساعتين أسبوعيًا مغلقتين بلا اجتماعات للمراجعة والملفات، وتثبيتهما في التقويم قبل أي شيء آخر." }
    }
  },
  A: {
    def: { en: "How cooperation with people is balanced against holding a position.",
           ar: "كيف يُوازَن بين التعاون مع الناس والتمسك بموقف." },
    low: {
      what: { en: "A refusal is said quickly and clearly, and rules and limits are protected. The price is that firmness is sometimes read as coldness, and that some problems are raised later than they should be.",
              ar: "الرفض يُقال بسرعة ووضوح، والحدود والقواعد محمية. الثمن أن الحسم يُقرأ أحيانًا كبرود، وأن بعض المشكلات تُطرح متأخرة أكثر من اللازم." },
      step: { en: "With every refusal, give one reason and one alternative in the same sentence.",
              ar: "عند كل رفض، ذكر سبب واحد وبديل واحد في الجملة نفسها." }
    },
    mid: {
      what: { en: "Negotiation happens on the detail rather than the principle: what is reasonable is accepted, and the position is defended where the line is clear. That is a workable place in a role that sits between management and the team.",
              ar: "التفاوض يجري على التفاصيل لا على المبدأ: القبول لما هو معقول، والدفع بالرأي عند حد واضح. موضع عملي في دور يقع بين الإدارة والفريق." },
      step: { en: "Before the next disagreement, write the position in one line and keep that line in view during the meeting.",
              ar: "قبل الخلاف القادم، كتابة الموقف في سطر واحد وإبقاء السطر أمام العين أثناء الاجتماع." }
    },
    high: {
      what: { en: "The relationship with managers and colleagues is protected, and pressure from both sides is absorbed. The price is that a request or an exception the company cannot meet may be accepted, and then carried out at the cost of the week.",
              ar: "العلاقة مع المديرين والزملاء محمية، وضغط الطرفين يُمتص. الثمن أن طلبًا أو استثناءً لا تستطيع الشركة الوفاء به قد يُقبل، ثم يُنفَّذ على حساب الأسبوع." },
      step: { en: "Before any new commitment, write the number, headcount or budget, and one sentence to say when the request goes past it.",
              ar: "قبل أي التزام جديد، كتابة الرقم — العدد أو الميزانية — وجملة واحدة تُقال عندما يتجاوز الطلب هذا الرقم." }
    }
  },
  C: {
    def: { en: "How work is planned and finished, and how much attention goes to the detail.",
           ar: "كيف تُخطَّط المهام وتُنجَز، ومقدار الانتباه للتفاصيل." },
    low: {
      what: { en: "Work moves with what happens on the day, and files and paperwork can fall behind. The advantage is that emergencies, a sudden resignation, a complaint, an inspection, are handled faster and with more flexibility.",
              ar: "العمل يتحرك بحسب ما يحدث في اليوم، وقد تتأخر الملفات والإجراءات الورقية. الميزة أن الطوارئ — استقالة مفاجئة، شكوى، تفتيش — تُدار بسرعة ومرونة أعلى." },
      step: { en: "Pick one procedure other people depend on and make it a ten-minute task at the same time every day.",
              ar: "اختيار إجراء واحد يعتمد عليه غيرك وجعله مهمة يومية مدتها عشر دقائق في الوقت نفسه كل يوم." }
    },
    mid: {
      what: { en: "Most work lands on time, with variation in the small things nobody follows up. Priority order does more of the work here than a strict system, which is enough in most weeks and not enough in a review week.",
              ar: "أغلب المهام تُنجَز في وقتها، مع تفاوت في الأمور الصغيرة التي لا يتابعها أحد. ترتيب الأولويات يقوم بالعمل هنا أكثر من النظام الصارم، وهذا يكفي في أغلب الأسابيع ولا يكفي في أسابيع المراجعة." },
      step: { en: "Keep a weekly list of five tasks only, and review it every Thursday before the week closes.",
              ar: "قائمة أسبوعية من خمس مهام فقط، تُراجَع كل خميس قبل إغلاق الأسبوع." }
    },
    high: {
      what: { en: "Cycles close on their dates, and the details nobody follows up stay where they belong. The usual price is that work which is not yours gets carried, because handing it back looks slower than finishing it.",
              ar: "الدورات تُغلق في مواعيدها، والتفاصيل التي لا يتابعها أحد تبقى في مكانها. الثمن المعتاد أن ما ليس ملكك يُحمَل، لأن إعادة التوزيع تبدو أبطأ من الإنجاز بالنفس." },
      step: { en: "Choose one repeated task and hand it over with a deadline and a named owner instead of keeping it.",
              ar: "اختيار مهمة متكررة واحدة وتسليمها بموعد نهائي ومالك واضح بدل إبقاء ملكيتها." }
    }
  },
  ES: {
    def: { en: "How quickly calm comes back after a hard moment. It is not a measure of mental health.",
           ar: "سرعة العودة إلى الهدوء بعد موقف صعب. وليس مقياسًا للصحة النفسية." },
    low: {
      what: { en: "The moment stays after it ends: what was said, and what should have been said. The advantage is that tension in a team is noticed early, before it turns into a resignation or a formal complaint.",
              ar: "الموقف يبقى بعد أن ينتهي: ما قيل، وما كان يجب أن يُقال. الميزة أن التوتر في الفريق يُلاحَظ مبكرًا، قبل أن يتحول إلى استقالة أو شكوى رسمية." },
      step: { en: "Separate recording a complaint from solving it: log it the same day, set a later date to handle it, and keep it out of the head in between.",
              ar: "فصل تسجيل الشكوى عن حلها: تسجيلها في السجل في اليوم نفسه، وتحديد موعد لاحق للتعامل معها، وإخراجها من الذهن في الفترة بينهما." }
    },
    mid: {
      what: { en: "The ordinary hard conversations are carried, and an unexpected crisis unsettles things for a while before balance returns. That is normal in a role that deals with people more than with numbers.",
              ar: "المحادثات الصعبة المعتادة تُحمَّل، والأزمة غير المتوقعة تُربك بعض الوقت ثم يعود الاتزان. هذا طبيعي في دور يتعامل مع الناس أكثر من الأرقام." },
      step: { en: "Before a hard interview, take five minutes to write the worst likely reply, and the answer to it.",
              ar: "قبل المقابلات الصعبة، خمس دقائق لكتابة أسوأ رد متوقع، وكتابة الرد عليه." }
    },
    high: {
      what: { en: "Judgement holds in a heated complaint or an exit interview, and people come to you in a crisis. The price is that your own pressure is noticed late.",
              ar: "القدرة على الحكم في شكوى محتدة أو مقابلة إنهاء خدمة، واللجوء إليك في الأزمات. الثمن أن الضغط الخاص قد لا يُلاحَظ إلا متأخرًا." },
      step: { en: "After each hard moment, write two lines: what happened, and what was needed. Read them at the end of each month.",
              ar: "بعد كل موقف صعب، كتابة سطرين: ما حدث، وما كان مطلوبًا. ومراجعتهما آخر كل شهر." }
    }
  },
  O: {
    def: { en: "How strongly new and unfamiliar ideas attract. It is not a measure of intelligence.",
           ar: "مقدار الانجذاب للأفكار الجديدة وما هو غير مألوف. وليس مقياسًا للذكاء." },
    low: {
      what: { en: "Tried procedures and clear systems are preferred, and the practical flaw in a new idea is seen before anyone else sees it. The price is that some openings, tools, labour markets, new generations, are put off longer than they should be.",
              ar: "تفضيل الإجراءات المجربة والأنظمة الواضحة، وملاحظة الخلل العملي في الفكرة الجديدة قبل غيره. الثمن أن بعض الفرص — أدوات، أسواق عمل، أجيال جديدة — تُؤجَّل أكثر من اللازم." },
      step: { en: "Spend half an hour a month reading what another department or company in the same sector is doing.",
              ar: "نصف ساعة شهريًا لقراءة ما يفعله قسم أو شركة أخرى في القطاع نفسه." }
    },
    mid: {
      what: { en: "A new idea is accepted when it has a practical use, and what is already proven is preferred. That fits a role that needs continuous improvement without added risk.",
              ar: "قبول الفكرة الجديدة إذا كان لها فائدة عملية، وتفضيل ما هو مجرب. يناسب دورًا يحتاج تحسينًا مستمرًا بلا مخاطرة زائدة." },
      step: { en: "Take one idea from the team this month and try it at small scale: one department, or one month.",
              ar: "أخذ فكرة واحدة من الفريق هذا الشهر وتجربتها في نطاق صغير: قسم واحد، أو شهر واحد." }
    },
    high: {
      what: { en: "New tools and structures get tried, and reading goes beyond what the job asks for. The price is that some ideas start before the team is ready for them.",
              ar: "تجربة أدوات وتنظيمات جديدة، والقراءة خارج ما يتطلبه العمل. الثمن أن بعض الأفكار تبدأ قبل أن يكون الفريق جاهزًا لها." },
      step: { en: "Before any change, name the one indicator that will show in three months whether it worked, and write it on the decision paper itself.",
              ar: "قبل أي تغيير جديد، تحديد مؤشر واحد (KPI) سيقيس نجاحه بعد ثلاثة أشهر، وكتابته في ورقة القرار نفسها." }
    }
  }
};
function pos3(pct) { return pct >= 60 ? "high" : (pct >= 40 ? "mid" : "low"); }
function cText(o) { return o ? (isAr() ? o.ar : o.en) : ""; }


/* ============================================================================
   The report. One page at twenty, three pages at fifty, built from the same
   content and the same numbers. On screen it is a sheet that flows with the
   phone; for the PDF the same markup is rendered at A4 width and captured, so
   the file and the screen cannot drift apart.
   ========================================================================== */
var DOC_CSS = [
  '.acdoc{background:#fff;color:#14243a;border:1px solid var(--line);border-radius:14px;padding:18px 16px;font-size:.92rem;line-height:1.72;text-align:start}',
  '.acdoc .dkick{font-size:.7rem;letter-spacing:0;color:#B08500;font-weight:700}',
  '.acdoc h1{font-size:1.24rem;margin:4px 0 2px;color:#0B1F3A;line-height:1.35}',
  '.acdoc .dsub{font-size:.78rem;color:#6b7789;margin-bottom:12px}',
  '.acdoc h2{font-size:1.02rem;margin:16px 0 8px;color:#0B1F3A;border-bottom:2px solid #B08500;padding-bottom:4px}',
  '.acdoc .dkey{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;font-size:.72rem;color:#6b7789;margin:4px 0 2px}',
  '.acdoc .dkey span{display:inline-flex;align-items:center}',
  '.acdoc .dkey i{display:inline-block;margin-inline-end:5px}',
  '.acdoc .dkey .k1{width:16px;height:8px;border-radius:4px;background:linear-gradient(90deg,#B08500,#c9a13a)}',
  '.acdoc .dkey .k2{width:16px;height:8px;border-radius:4px;background:#0B1F3A}',
  '.acdoc .dkey .k3{width:3px;height:13px;border-radius:2px;background:#0B1F3A}',
  '.acdoc .crow{display:flex;align-items:center;gap:16px;padding:10px 0;border-bottom:1px solid #eef2f7}',
  '.acdoc .crow:last-of-type{border-bottom:none}',
  '.acdoc .ctext{width:186px;flex:none}',
  '.acdoc .cname{font-weight:700;font-size:.94rem;color:#0B1F3A;line-height:1.35}',
  '.acdoc .cname.lo{color:#B08500}',
  '.acdoc .cmeta{font-size:.72rem;color:#6b7789;font-variant-numeric:tabular-nums;line-height:1.5}',
  '.acdoc .cchart{flex:1;min-width:0}',
  '.acdoc .ctrack{position:relative;height:12px;border-radius:6px;background:#E9EEF6}',
  '.acdoc .cfill{position:absolute;inset-inline-start:0;top:0;height:100%;border-radius:6px;background:linear-gradient(90deg,#B08500,#c9a13a)}',
  '.acdoc .cdot{position:absolute;top:50%;width:14px;height:14px;border-radius:50%;background:#B08500;border:2px solid #fff;transform:translate(50%,-50%);box-shadow:0 0 0 1px #B08500}',
  '.acdoc .cmean{position:absolute;top:-4px;width:3px;height:20px;background:#0B1F3A;border-radius:2px;transform:translateX(50%)}',
  '.acdoc .ptrack{position:relative;height:6px;border-radius:3px;background:#EEF1F6;margin-top:7px}',
  '.acdoc .pfill{position:absolute;inset-inline-start:0;top:0;height:100%;border-radius:3px;background:#0B1F3A}',
  '.acdoc .pmid{position:absolute;inset-inline-start:50%;top:-2px;width:1px;height:10px;background:#B08500;opacity:.7}',
  'html[dir="ltr"] .acdoc .cdot{transform:translate(-50%,-50%)}',
  'html[dir="ltr"] .acdoc .cmean{transform:translateX(-50%)}',
  '@media (max-width:560px){.acdoc:not(.capture) .crow{display:block}.acdoc:not(.capture) .ctext{width:auto;margin-bottom:7px}.acdoc:not(.capture) .cname{font-size:1rem}.acdoc:not(.capture) .cmeta{font-size:.78rem}}',
  '.acdoc .dgap,.acdoc .dtrait{border-bottom:1px solid #eef2f7;padding:9px 0}',
  '.acdoc .dgap:last-child,.acdoc .dtrait:last-child{border-bottom:none}',
  '.acdoc .dth{display:flex;justify-content:space-between;align-items:baseline;gap:10px}',
  '.acdoc .dtn{font-weight:700;color:#0B1F3A}',
  '.acdoc .dtm{font-size:.74rem;color:#6b7789;white-space:nowrap}',
  '.acdoc .dgloss{color:#244d78;font-size:.82rem;margin:2px 0 0}',
  '.acdoc .dwhat{margin:4px 0 0}',
  '.acdoc .dstep{margin:4px 0 0;font-size:.86rem;color:#244d78}',
  '.acdoc .dstep b{color:#0B1F3A}',
  '.acdoc .dnorm{font-size:.72rem;color:#6b7789;margin:10px 0 0}',
  '.acdoc .dlimits{background:#f7f9fc;border-radius:10px;padding:10px 12px;font-size:.76rem;color:#3a4a63;margin:12px 0 0}',

  '.acdoc .dcta{border:1px solid #c9d3e0;border-radius:10px;padding:12px;margin:14px 0 0;font-size:.84rem}',
  '.acdoc .dbtn{display:inline-block;margin-top:8px;background:#0B1F3A;color:#fff;font-weight:700;font-size:.84rem;padding:8px 18px;border-radius:8px;text-decoration:none}',
  '.acdoc.capture{width:794px;min-height:1123px;padding:58px 50px;border:none;border-radius:0;font-size:16px;line-height:1.8;position:relative}',
  '.acdoc.capture .dsrow{font-size:15px}.acdoc.capture .dsub{font-size:13px}',
  '.acdoc.capture .dsummary{padding:14px 16px}.acdoc.capture .dhowto{padding:14px 16px}',
  '.acdoc.capture h2{margin-top:22px}',
  '.acdoc.capture h1{font-size:26px}.acdoc.capture h2{font-size:18px}',
  '.acdoc.capture .crow{padding:17px 0}',
  '.acdoc.capture.p1 .crow{padding:24px 0}',
  '.acdoc.capture .ctext{width:266px}.acdoc.capture .cname{font-size:14.5px}.acdoc.capture .cmeta{font-size:11.5px}',
  '.acdoc.capture .ctrack{height:14px}.acdoc.capture .cdot{width:16px;height:16px}.acdoc.capture .cmean{height:23px}',
  '.acdoc.capture .ptrack{height:7px;margin-top:8px}',
  '.acdoc.capture .dkey{font-size:11.5px;gap:4px 18px}',
  '.acdoc.capture .dkey .k1,.acdoc.capture .dkey .k2{width:18px;height:9px}.acdoc.capture .dkey .k3{height:14px}',
  '.acdoc.capture .dgloss{font-size:13px}.acdoc.capture .dstep{font-size:13.5px}',
  '.acdoc.capture .dnorm{font-size:11.5px}.acdoc.capture .dlimits{font-size:12px}.acdoc.capture .dcta{font-size:13px}',
  '.acdoc.capture .dfoot{position:absolute;bottom:26px;inset-inline:48px;display:flex;justify-content:space-between;font-size:11px;color:#8894a6}',
  '.ps-sheet{margin:14px 0 4px}',
  '.acdoc .dsummary{border:1px solid #e2e8f2;border-radius:10px;padding:10px 12px;margin:10px 0 4px;background:#fbfcfe}',
  '.acdoc .dsrow{display:flex;gap:8px;align-items:baseline;font-size:.86rem;margin-bottom:2px}',
  '.acdoc .dsl{color:#6b7789;min-width:118px}',
  '.acdoc .dsv{font-weight:700;color:#0B1F3A}',
  '.acdoc .dsp{color:#244d78;font-size:.8rem}',
  '.acdoc .dsnote{margin:6px 0 0;font-size:.74rem;color:#6b7789}',
  '.acdoc .dexpl{font-size:.8rem;color:#244d78;margin:6px 0 0}',
  '.acdoc.capture .dsummary{font-size:14px}.acdoc.capture .dexpl{font-size:12.5px}.acdoc.capture .dsnote{font-size:11.5px}',
  '.acdoc .dhowto{border:1px solid #e2e8f2;border-radius:10px;padding:10px 12px;margin:12px 0 0;font-size:.8rem;color:#3a4a63}',
  '.acdoc .dhowto .dh{font-size:.72rem;font-weight:700;color:#B08500;margin-bottom:4px}',
  '.acdoc .dli{margin-bottom:3px}',
  '.acdoc .dhowto li{margin-bottom:3px}',
  '.acdoc.capture .dhowto{font-size:13px}.acdoc.capture .dhowto .dh{font-size:12px}',
  '.acdoc .dquote{background:#f7f9fc;border-radius:10px;padding:10px 12px;margin:0 0 10px;font-size:.84rem;color:#0B1F3A}',
  '.acdoc .dquote span{display:block;font-size:.68rem;color:#B08500;font-weight:700;margin-bottom:2px}',
  '.acdoc.capture .dquote{font-size:13px}',
  '.ps-form{border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:14px 0 4px;background:#fff;text-align:start}',
  '.ps-form-h{font-weight:700;font-size:.94rem;margin-bottom:8px;color:var(--fg);text-align:start}',
  '.ps-form label{display:block;font-size:.82rem;color:var(--muted);margin:10px 0 4px;text-align:start}',
  '.ps-form input,.ps-form select,.ps-form textarea{width:100%;font:inherit;font-size:.94rem;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--fg);text-align:start;min-height:44px;position:relative;z-index:2}',
  '.ps-form input[dir="ltr"]{text-align:left}',
  '.ps-form textarea{resize:vertical;min-height:56px}',
  'html[dir="rtl"] .ps-form,html[dir="rtl"] .ps-form-h,html[dir="rtl"] .ps-form label,html[dir="rtl"] .ps-form select,html[dir="rtl"] .ps-form textarea,html[dir="rtl"] .ps-meta{text-align:right}',
  'html[dir="rtl"] .ps-form input:not([dir="ltr"]){text-align:right}',
  '.ps-dl{font-size:.9rem}'
].join("\n");
function injectDocCss() {
  if (byId("ps-doc-style")) return;
  var s = document.createElement("style");
  s.id = "ps-doc-style"; s.textContent = DOC_CSS;
  document.head.appendChild(s);
}
function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
/* The row that carries a score: a gold bar for the mean on the 1-5 scale with
   the sample mean as a navy tick, and under it the percentile as a navy bar
   against the sample median. Longer is always higher, so the row reads before
   any number is read. When the score sits on the sample mean the tick is
   nudged 2.5 points so both marks stay visible. */
function chartPos(v) { return Math.max(0, Math.min(100, (v - 1) / 4 * 100)); }
function chartRow(t, res, tbl) {
  var s = res.traits[t];
  if (!s || s.mean == null || s.pct == null) return "";
  var sm = (tbl || NORM).means[t];
  var spos = chartPos(s.mean), mpos = chartPos(sm);
  if (Math.abs(spos - mpos) < 2.5) mpos = Math.max(2, Math.min(98, mpos + (spos > 50 ? -2.5 : 2.5)));
  var pct = Math.max(0, Math.min(100, s.pct));
  var lo = (t === sortedByPct(res)[0]);
  return '<div class="crow"><div class="ctext">' +
    '<div class="cname' + (lo ? ' lo' : '') + '">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</div>' +
    '<div class="cmeta">' + esc(q("your score ", "درجتك ")) + s.mean.toFixed(1) +
      ' · ' + esc(q("sample mean ", "متوسط العينة ")) + sm.toFixed(1) +
      ' · ' + esc(belowLabel(s.pct)) + '</div>' +
    '</div><div class="cchart">' +
    '<div class="ctrack"><i class="cfill" style="width:' + spos.toFixed(1) + '%"></i>' +
      '<i class="cdot" style="inset-inline-start:' + spos.toFixed(1) + '%"></i>' +
      '<i class="cmean" style="inset-inline-start:' + mpos.toFixed(1) + '%"></i></div>' +
    '<div class="ptrack"><i class="pfill" style="width:' + pct.toFixed(1) + '%"></i><i class="pmid"></i></div>' +
    '</div></div>';
}
function docKey() {
  return '<div class="dkey">' +
    '<span><i class="k1"></i>' + esc(q("your score, out of 5", "درجتك من 5")) + '</span>' +
    '<span><i class="k2"></i>' + esc(q("the share at or below yours", "نسبة اللي أقل منك أو زيك")) + '</span>' +
    '<span><i class="k3"></i>' + esc(q("sample mean", "متوسط العينة")) + '</span>' +
    '</div>';
}
function docChart(res, tbl) {
  var rows = TRAITS.map(function (t) { return chartRow(t, res, tbl); }).join("");
  return rows ? '<div class="dchart">' + rows + '</div>' : "";
}
function docHeader(sub, badge) {
  return '<div class="dkick">' + esc(q("Winners · Assessment Center", "وينرز · مركز التقييم")) + '</div>' +
    '<h1>' + esc(q("Personality report", "تقرير الشخصية")) + '</h1>' +
    '<div class="dsub">' + esc(sub) + (badge ? ' · <b>' + esc(badge) + '</b>' : '') + '</div>';
}
function docExplain(tbl) {
  var T = tbl || NORM;
  return '<p class="dexpl">' + esc(q(
    "Each trait is compared with its own average in the sample, and those averages differ: " + T.means.O.toFixed(1) + " for openness, " + T.means.ES.toFixed(1) + " for emotional stability. That is why 3.0 out of 5 can sit high on one trait and low on another.",
    "كل سمة تُقارن بمتوسطها هي في العينة، والمتوسطات مختلفة: " + T.means.O.toFixed(1) + " للانفتاح والتخيّل، و" + T.means.ES.toFixed(1) + " للاستقرار الانفعالي. عشان كده درجة 3.0 في سمة ممكن تكون عالية، وفي سمة تانية تكون واطية.")) + '</p>';
}
function docHowTo(free) {
  return '<div class="dhowto"><div class="dh">' + esc(q("How to read the chart", "كيف تُقرأ الرسوم")) + '</div>' +
    '<div class="dli">• <b>' + esc(q("Your score", "درجتك")) + ':</b> ' + esc(free ? q("the average of your answers on that trait's four statements, out of 5.", "متوسط إجاباتك على عبارات السمة الأربع، من 5.") : q("the average of your answers on that trait's ten statements, out of 5.", "متوسط إجاباتك على عبارات السمة العشر، من 5.")) + '</div>' +
    '<div class="dli">• <b>' + esc(q("The share at or below your score", "نسبة اللي أقل منك أو زيك في العينة")) + ':</b> ' + esc(q("the share of people in the sample whose score is at or below yours.", "نسبة الناس في العينة اللي درجتهم أقل منك أو زي درجتك.")) + '</div>' +
    '<div class="dli">• <b>' + esc(q("Longer is higher", "كل ما الشريط أطول")) + ':</b> ' + esc(q("on both bars: the gold bar is your score out of 5, the navy bar is the share at or below yours out of 100.", "في الشريطين: الذهبي درجتك من 5، والكحلي نسبة اللي أقل منك أو زيك من 100.")) + '</div>' +
    '</div>';
}
function docSummary(res) {
  var hi = sortedByPct(res)[TRAITS.length - 1], lo = sortedByPct(res)[0];
  function line(t, lbl) {
    return '<div class="dsrow"><span class="dsl">' + esc(lbl) + '</span><span class="dsv">' +
      esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span><span class="dsp">' +
      esc(belowLabel(res.traits[t].pct)) + '</span></div>';
  }
  return '<div class="dsummary">' +
    line(hi, q("Strongest", "الأقوى")) + line(lo, q("The gap to work on first", "أول فجوة للعمل عليها")) +
    '<p class="dsnote">' + esc(q(
      "Page 2 explains all five traits; page 3 gives five steps for the next thirty days.",
      "الصفحة الثانية تشرح السمات الخمس، والثالثة خمس خطوات للثلاثين يومًا القادمة.")) + '</p></div>';
}
function docNorm(free) {
  var T = free ? NORM4 : NORM;
  return '<p class="dnorm">' + esc(free ? q(
    "The share at or below your score is calculated from a reference sample of " + fmtN(T.n) + " complete responses to the same four statements per trait, collected online between 2016 and 2018. That sample is international and self-selected.",
    "نسبة اللي أقل منك أو زيك تُحسب من عينة مرجعية دولية من " + fmtN(T.n) + " استجابة كاملة لنفس العبارات الأربع في كل سمة، جُمعت عبر الإنترنت بين 2016 و 2018. العينة دولية ومتطوعون اختاروا المشاركة بأنفسهم.") : q(
    "The share at or below your score is calculated from " + fmtN(T.n) + " complete responses to the same 50 statements, collected online between 2016 and 2018. That sample is international and self-selected.",
    "نسبة اللي أقل منك أو زيك تُحسب من عينة مرجعية دولية من " + fmtN(T.n) + " استجابة كاملة لنفس العبارات الخمسين، جُمعت عبر الإنترنت بين 2016 و 2018. العينة دولية ومتطوعون اختاروا المشاركة بأنفسهم.")) + '</p>';
}
function docGap(t, res) {
  var meta = metaOf(currentWho());
  var s = res.traits[t], c = CONTENT[t], pos = pos3(s.pct);
  return '<div class="dgap"><div class="dth"><span class="dtn">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
    '<span class="dtm">' + esc(belowLabel(s.pct)) + '</span></div>' +
    '<p class="dgloss">' + esc(cText(c.def)) + '</p>' +
    '<p class="dwhat">' + esc(roleLine(t, pos, meta)) + '</p>' +
    '<p class="dstep"><b>' + esc(q("A step this week:", "خطوة هذا الأسبوع:")) + '</b> ' + esc(stepLine(t, pos, meta)) + '</p></div>';
}
function docTrait(t, res) {
  var meta = metaOf(currentWho());
  var s = res.traits[t], c = CONTENT[t], pos = pos3(s.pct);
  return '<div class="dtrait"><div class="dth"><span class="dtn">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
    '<span class="dtm">' + esc(belowLabel(s.pct)) + '</span></div>' +
    '<p class="dgloss">' + esc(cText(c.def)) + '</p>' +
    '<p class="dwhat">' + esc(roleLine(t, pos, meta)) + '</p></div>';
}
function docStep(t, res) {
  var meta = metaOf(currentWho());
  var s = res.traits[t], pos = pos3(s.pct);
  return '<div class="dtrait"><div class="dth"><span class="dtn">' + esc(isAr() ? TRAIT_NAME[t].ar : TRAIT_NAME[t].en) + '</span>' +
    '<span class="dtm">' + esc(belowLabel(s.pct)) + '</span></div>' +
    '<p class="dstep">' + esc(stepLine(t, pos, meta)) + '</p></div>';
}
function docChallenge(who) {
  var meta = metaOf(who);
  var ch = String(meta.challenge || "").trim();
  if (!ch) return "";
  var g = genderOf(meta);
  var lbl = q("The challenge you named", g === "f" ? "التحدي الذي ذكرتِه" : (g === "m" ? "التحدي الذي ذكرتَه" : "التحدي المذكور"));
  return '<div class="dquote"><span>' + esc(lbl) + '</span>«' + esc(ch) + '»</div>';
}
function docLimits() {
  return '<div class="dlimits">' +
    '<div class="dli">• ' + esc(q("Development and feedback only: no type, no pass/fail, and not a hiring cut score.", "للتطوير والتغذية الراجعة فقط: بلا تصنيف نمطي، وبلا نجاح أو رسوب، وليس درجة قطع للتوظيف.")) + '</div>' +
    '<div class="dli">• ' + esc(q("The result describes how these statements were answered today, not ability, potential or mental health.", "النتيجة تصف كيف أُجيب على هذه العبارات اليوم، ولا تقيس القدرة ولا الإمكانات ولا الصحة النفسية.")) + '</div>' +
    '</div>';
}
function docCta() {
  if (!CTA_URL || CTA_URL === "#booking") return "";
  return '<div class="dcta"><p style="margin:0">' + esc(q(
    "The full assessment goes further than a questionnaire: exercises, a structured interview and a report a manager can act on.",
    "التقييم الكامل أوسع من استبيان: تمارين، ومقابلة منظمة، وتقرير يستطيع المدير أن يعمل عليه.")) + '</p>' +
    '<a class="dbtn" href="' + esc(CTA_URL) + '">' + esc(q("Book the full assessment", "احجز التقييم الكامل")) + '</a></div>';
}
var CTA_URL = "#booking";
function sortedByPct(res) {
  return TRAITS.slice().sort(function (a, b) { return res.traits[a].pct - res.traits[b].pct; });
}
function onePagerInner(res, who) {
  var gaps = sortedByPct(res).slice(0, 2);
  return docHeader(whoName(who) + ' · ' + today(), q("preliminary read, 20 of 50", "قراءة أولية، 20 من أصل 50")) +
    docKey() + docChart(res, NORM4) + docExplain(NORM4) +
    '<h2>' + esc(q("The two gaps to work on", "أهم فجوتين للعمل عليهما")) + '</h2>' +
    gaps.map(function (t) { return docGap(t, res); }).join("") +
    '<p class="dnorm">' + esc(q(
      "Read from the first 20 of the 50 statements, so each trait rests on four statements. The full report, with all five traits and a step for each, opens after the remaining thirty.",
      "القراءة من أول 20 عبارة من أصل 50، أي أن كل سمة تقوم على أربع عبارات. التقرير الكامل، بتفسير السمات الخمس وخطوة لكل سمة، يُفتح بعد الثلاثين الباقية.")) + '</p>' +
    docNorm(true);
}
function fullPagesInner(res, who) {
  var head = docHeader(whoName(who) + ' · ' + today(), "");
  var p1 = head + docSummary(res) + docKey() + docChart(res, NORM) + docExplain(NORM) + docHowTo(false) + docNorm(false) + docLimits();
  var p2 = docChallenge(who) + '<h2>' + esc(q("What the scores say", "ماذا تعني الدرجات")) + '</h2>' + TRAITS.map(function (t) { return docTrait(t, res); }).join("");
  var p3 = '<h2>' + esc(q("What to do next", "نقاط التحسين")) + '</h2>' + TRAITS.map(function (t) { return docStep(t, res); }).join("") + docCta();
  return [p1, p2, p3];
}
function fullSheetInner(res, who) {
  return docHeader(whoName(who) + ' · ' + today(), "") + docChallenge(who) +
    '<h2>' + esc(q("What the scores say", "ماذا تعني الدرجات")) + '</h2>' + TRAITS.map(function (t) { return docTrait(t, res); }).join("") +
    '<h2>' + esc(q("What to do next", "نقاط التحسين")) + '</h2>' + TRAITS.map(function (t) { return docStep(t, res); }).join("") +
    docCta();
}
function docFoot(n, total) {
  return '<div class="dfoot"><span>' + esc(q("Personality report — Winners", "تقرير الشخصية — وينرز")) + '</span><span dir="ltr">' + n + ' / ' + total + '</span></div>';
}
function capturePage(inner, n, total, cls) {
  return '<div class="acdoc capture' + (cls ? ' ' + cls : '') + '">' + inner + docFoot(n, total) + '</div>';
}
function loadScript(src) {
  return new Promise(function (res, rej) {
    var el = document.createElement("script");
    el.src = src; el.onload = function () { res(); }; el.onerror = function () { rej(new Error("load failed: " + src)); };
    document.head.appendChild(el);
  });
}
function ensurePdfLibs() {
  if (window.html2canvas && window.jspdf) return Promise.resolve();
  return loadScript("./vendor/html2canvas.min.js").then(function () { return loadScript("./vendor/jspdf.umd.min.js"); });
}
function downloadReport(kind, btn) {
  var who = currentWho(), a = answersOf(who);
  var res = kind === "full" ? scoreAnswers(a) : scoreFree(a);
  var label = btn ? btn.textContent : "";
  if (btn) { btn.disabled = true; btn.textContent = q("Building the file…", "بيتجهّز الملف…"); }
  var pages = kind === "full" ? fullPagesInner(res, who).map(function (h, i, arr) { return capturePage(h, i + 1, arr.length, i === 0 ? "p1" : ""); })
                              : [capturePage(onePagerInner(res, who), 1, 1)];
  var filename = (kind === "full" ? "personality-report" : "personality-report-preliminary") + "-" + today() + ".pdf";
  var host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-12000px;top:0;width:794px;background:#fff";
  document.body.appendChild(host);
  ensurePdfLibs().then(function () {
    var pdf = new window.jspdf.jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
    var i = 0;
    function next() {
      if (i >= pages.length) {
        host.remove();
        pdf.save(filename);
        if (btn) { btn.disabled = false; btn.textContent = label; }
        return;
      }
      host.innerHTML = pages[i];
      return window.html2canvas(host.firstElementChild, { scale: 2, backgroundColor: "#ffffff", useCORS: true }).then(function (canvas) {
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
        i++;
        return next();
      });
    }
    return next();
  }).catch(function (e) {
    host.remove();
    if (btn) { btn.disabled = false; btn.textContent = label; }
    try { flash(q("The file could not be built here. Your result is still on screen.", "الملف لم يُبنَ على هذا الجهاز. نتيجتك لسه على الشاشة.")); } catch (_) {}
  });
}


/* ============================================================================
   The three job answers, the gender, and the role lines they feed.
   Role lines are written with no second person, so they never guess whether
   the reader is a man or a woman; the steps are the place where Arabic has to
   agree, and that is what the gender answer is for. A missing answer falls
   back to the neutral wording instead of blocking the test.
   ========================================================================== */
var HR_ROLE = {
  C: {
    high: { ar: "عادةً ما تُغلق دورات التوظيف والتقييم في مواعيدها، والتفاصيل التي لا يتابعها أحد — العقود، الاستحقاقات، ملفات الموظفين — تبقى في مكانها. الثمن المعتاد أن ما ليس ملك صاحبه يُحمَل، لأن إعادة التوزيع تبدو أبطأ من الإنجاز بالنفس.", en: "Hiring and review cycles close on their dates. Contracts, entitlements and employee files stay where they should, and work outside one's own patch is carried." },
    mid:  { ar: "أغلب مهام الموارد البشرية تُنجَز في وقتها، مع تفاوت في الأمور الصغيرة التي لا يتابعها أحد. ترتيب الأولويات يقوم بالعمل هنا أكثر من النظام الصارم: يكفي في أغلب الأسابيع ولا يكفي في أسابيع المراجعة.", en: "Most HR tasks land on time, with variation in the small things nobody follows up. Priority order carries the work here more than a strict system." },
    low:  { ar: "العمل يتحرك بحسب ما يحدث، وقد تتأخر الملفات والإجراءات الورقية. الميزة أن الطوارئ — استقالة مفاجئة، شكوى، تفتيش — تُدار بسرعة ومرونة أعلى.", en: "Work moves with what happens on the day. Files and paperwork can fall behind, but emergencies are handled faster and with more flexibility." }
  },
  A: {
    high: { ar: "العلاقة مع المديرين والموظفين محمية، وضغط الطرفين يُمتص. الثمن أن طلب تعيين أو استثناءً لا تستطيع الشركة الوفاء به قد يُقبل، ثم يُنفَّذ على حساب الوقت.", en: "Relationships with managers and employees are protected, and pressure from both sides is absorbed. Requests the company cannot meet may still be accepted and paid for in time." },
    mid:  { ar: "التفاوض يجري على التفاصيل لا على المبدأ: قبول ما هو معقول، والدفع بالرأي عند حد واضح. موضع عملي في دور يقع بين الإدارة والموظفين.", en: "Negotiation happens on the detail rather than the principle. What is reasonable is accepted, and the position is pushed where the line is clear." },
    low:  { ar: "الرفض يُقال بسرعة ووضوح، والقواعد والحدود محمية. الثمن أن الحسم يُقرأ أحيانًا كبرود، وأن بعض المشكلات تُطرح متأخرة لأن أحدًا لم يشأ أن يفتحها.", en: "A refusal is said quickly and plainly. Firmness is sometimes read as coldness, and some problems are raised late." }
  },
  E: {
    high: { ar: "الحوار مع المديرين يُفتح قبل أن يُطلب، والاجتماعات تتحرك بسرعة. الثمن أن العمل الهادئ — المراجعة، الأرقام، الملفات — يتأخر لصالح اللقاءات.", en: "Conversations with managers open before they are asked for. Quiet work such as review and files is pushed back in favour of the room." },
    mid:  { ar: "حركة متوازنة بين الاجتماعات والعمل المكتبي: المشاركة في اللقاءات عندما يكون لها سبب، والمراجعة في وقتها. نقطة الانتباه أن الحوار يُنتظر بدءه من الآخرين.", en: "Meetings and desk work stay in balance, and review happens on time. The first word is often left to other people." },
    low:  { ar: "العمل أفضل في محادثة ثنائية أو مجموعة صغيرة، والاجتماعات الكبيرة تستهلك. الميزة أن الملف يُجهَّز قبل النقاش، والإنصات أطول من الكلام.", en: "The work goes better in a two-person conversation or a small group. Large meetings take energy, but the file is ready before the discussion." }
  },
  O: {
    high: { ar: "أدوات وتنظيمات جديدة تُجرَّب — نظام تقييم، مسار توظيف، برنامج تدريب — والقراءة تمتد خارج ما يتطلبه العمل. الثمن أن بعض الأفكار تبدأ قبل أن يكون الفريق جاهزًا لها.", en: "New tools and arrangements get tried, from an appraisal system to a training programme. Some ideas start before the team is ready for them." },
    mid:  { ar: "الفكرة الجديدة تُقبل إذا كان لها فائدة عملية، وما هو مجرب يُفضَّل. مناسب في دور يحتاج تحسينًا مستمرًا بلا مخاطرة زائدة.", en: "A new idea is accepted when it has a practical use. What is proven is preferred, which suits a role that needs steady improvement." },
    low:  { ar: "الإجراءات المجربة والأنظمة الواضحة تُفضَّل، والخلل العملي في الفكرة الجديدة يُلاحَظ قبل غيره. الثمن أن بعض الفرص — أدوات، أسواق عمل، أجيال جديدة — تُؤجَّل أكثر من اللازم.", en: "Tried procedures and clear systems are preferred. The practical flaw in a new idea is seen first, and some openings are put off longer than they should be." }
  },
  ES: {
    high: { ar: "الحكم يبقى سليمًا في شكوى محتدة أو مقابلة إنهاء خدمة، واللجوء إليه في الأزمات. الثمن أن الضغط الخاص قد لا يُلاحَظ إلا متأخرًا.", en: "Judgement holds in a heated complaint or a termination meeting. Personal pressure may go unnoticed until late, and others come for that calm in a crisis." },
    mid:  { ar: "المواقف الصعبة المعتادة تُحمَّل، والأزمة غير المتوقعة تُربك بعض الوقت ثم يعود الاتزان. طبيعي في دور يتعامل مع الناس أكثر من الأرقام.", en: "Ordinary hard conversations are carried without much strain. An unexpected crisis unsettles things for a while before balance returns." },
    low:  { ar: "الموقف يبقى بعد أن ينتهي: الانشغال بما قيل وما كان يجب أن يُقال. الميزة أن التوتر في الفريق يُلاحَظ مبكرًا، قبل أن يتحول إلى استقالة أو شكوى رسمية.", en: "The moment stays after it ends, and time goes into what was said. Tension in the team is noticed early, before it becomes a resignation or a complaint." }
  }
};

/* The steps, in the second person. f = feminine, m = masculine. */
var STEPS = {
  E: {
    low:  { f: "قبل كل اجتماع كبير، اكتبي ثلاث نقاط مطلوب الخروج بها، واطلبي دورًا محددًا في نقطة واحدة من مُيسِّر الاجتماع.", en: "Before a large meeting, write the three outcomes it has to produce. Ask the chair for a defined part in one of them.",
            m: "قبل كل اجتماع كبير، اكتب ثلاث نقاط مطلوب الخروج بها، واطلب دورًا محددًا في نقطة واحدة من مُيسِّر الاجتماع." },
    mid:  { f: "ابدئي محادثة عمل واحدة كل أسبوع مع مدير أو زميل لم يكن هناك تواصل معه هذا الأسبوع.", en: "Start one work conversation a week with a manager or a colleague there has been no contact with that week.",
            m: "ابدأ محادثة عمل واحدة كل أسبوع مع مدير أو زميل لم يكن هناك تواصل معه هذا الأسبوع." },
    high: { f: "احجزي ساعتين أسبوعيًا مغلقتين بلا اجتماعات للمراجعة والملفات، وثبّتيهما في التقويم قبل أي شيء آخر.", en: "Hold two closed hours a week with no meetings for review and files. Fix them in the calendar before anything else.",
            m: "احجز ساعتين أسبوعيًا مغلقتين بلا اجتماعات للمراجعة والملفات، وثبّتهما في التقويم قبل أي شيء آخر." }
  },
  A: {
    low:  { f: "عند كل رفض، اذكري سببًا واحدًا وبديلًا واحدًا في الجملة نفسها.", en: "On every refusal, give one reason and one alternative in the same sentence.",
            m: "عند كل رفض، اذكر سببًا واحدًا وبديلًا واحدًا في الجملة نفسها." },
    mid:  { f: "قبل الخلاف القادم، اكتبي موقفك في سطر واحد، وأبقي السطر أمامك أثناء الاجتماع.", en: "Before the next disagreement, write the position in one line. Keep that line in view during the meeting.",
            m: "قبل الخلاف القادم، اكتب موقفك في سطر واحد، وأبقِ السطر أمامك أثناء الاجتماع." },
    high: { f: "قبل أي التزام جديد، اكتبي الرقم — العدد أو الميزانية — وجملة واحدة تقولينها عندما يتجاوز الطلب هذا الرقم.", en: "Before any new commitment, write the number, headcount or budget. Write one sentence to say when a request goes past that number.",
            m: "قبل أي التزام جديد، اكتب الرقم — العدد أو الميزانية — وجملة واحدة تقولها عندما يتجاوز الطلب هذا الرقم." }
  },
  C: {
    low:  { f: "اختاري إجراءً واحدًا يعتمد عليه غيرك، واجعليه مهمة يومية مدتها عشر دقائق في الوقت نفسه كل يوم.", en: "Pick one procedure other people depend on. Make it a ten-minute daily task at the same time each day.",
            m: "اختر إجراءً واحدًا يعتمد عليه غيرك، واجعله مهمة يومية مدتها عشر دقائق في الوقت نفسه كل يوم." },
    mid:  { f: "اكتبي قائمة أسبوعية من خمس مهام فقط، وراجعيها كل خميس قبل إغلاق الأسبوع.", en: "Write a weekly list of five tasks only. Review it every Thursday before the week closes.",
            m: "اكتب قائمة أسبوعية من خمس مهام فقط، وراجعها كل خميس قبل إغلاق الأسبوع." },
    high: { f: "اختاري مهمة متكررة واحدة، وسلّميها بموعد نهائي ومالك واضح بدل إبقاء ملكيتها.", en: "Pick one recurring task and hand it over with a deadline and a named owner, instead of keeping it.",
            m: "اختر مهمة متكررة واحدة، وسلّمها بموعد نهائي ومالك واضح بدل إبقاء ملكيتها." }
  },
  ES: {
    low:  { f: "افصلي بين تسجيل الشكوى وحلها: سجّليها في اليوم نفسه، وحددي موعدًا لاحقًا للتعامل معها، وأخرجيها من ذهنك في الفترة بينهما.", en: "Separate logging a complaint from resolving it. Log it the same day, set a later slot to deal with it, and leave it out of mind in between.",
            m: "افصل بين تسجيل الشكوى وحلها: سجّلها في اليوم نفسه، وحدد موعدًا لاحقًا للتعامل معها، وأخرجها من ذهنك في الفترة بينهما." },
    mid:  { f: "قبل المقابلات الصعبة، خذي خمس دقائق لكتابة أسوأ رد متوقع، واكتبي الرد عليه.", en: "Before a hard interview, take five minutes to write the worst expected answer and the reply to it.",
            m: "قبل المقابلات الصعبة، خذ خمس دقائق لكتابة أسوأ رد متوقع، واكتب الرد عليه." },
    high: { f: "بعد كل موقف صعب، اكتبي سطرين: ما حدث، وما احتجتِ إليه. وراجعيها آخر كل شهر.", en: "After each hard situation, write two lines: what happened, and what was needed. Review them at the end of every month.",
            m: "بعد كل موقف صعب، اكتب سطرين: ما حدث، وما احتجت إليه. وراجعها آخر كل شهر." }
  },
  O: {
    low:  { f: "خصصي نصف ساعة شهريًا لقراءة ما يفعله قسم آخر أو شركة أخرى في القطاع نفسه.", en: "Spend half an hour a month reading how another department or company in the same sector works.",
            m: "خصص نصف ساعة شهريًا لقراءة ما يفعله قسم آخر أو شركة أخرى في القطاع نفسه." },
    mid:  { f: "خذي فكرة واحدة من فريقك هذا الشهر، وجرّبيها في نطاق صغير: قسم واحد، أو شهر واحد.", en: "Take one idea from the team this month and try it at a small scale: one department, or one month.",
            m: "خذ فكرة واحدة من فريقك هذا الشهر، وجرّبها في نطاق صغير: قسم واحد، أو شهر واحد." },
    high: { f: "قبل أي تغيير جديد، حددي مؤشرًا واحدًا (KPI) سيقيس نجاحه بعد ثلاثة أشهر، واكتبيه في ورقة القرار نفسها.", en: "Before any new change, name one indicator that will measure its success after three months. Write it on the decision page itself.",
            m: "قبل أي تغيير جديد، حدد مؤشرًا واحدًا (KPI) سيقيس نجاحه بعد ثلاثة أشهر، واكتبه في ورقة القرار نفسها." }
  }
};

function metaOf(who) {
  var r = null;
  try { r = store().by[who]; } catch (e) {}
  return (r && r.meta) || {};
}
function setMeta(who, patch) {
  var s = store(), r = s.by[who];
  if (!r || !Array.isArray(r.a)) r = s.by[who] = { a: new Array(ITEMS.length).fill(null), at: null, v: VERSION };
  r.meta = r.meta || {};
  for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) r.meta[k] = patch[k];
}
function isHR(meta) {
  var j = String((meta && meta.job) || "");
  return /(^|[^a-z])(hr|human resources|talent|recruit|people ops|personnel)([^a-z]|$)/i.test(j) ||
         /موارد\s*بشرية|موارد بشريه|توظيف|شؤون العاملين|إدارة الموارد/.test(j);
}
function genderOf(meta) { return meta && (meta.gender === "f" || meta.gender === "m") ? meta.gender : ""; }
function roleLine(t, pos, meta) {
  /* HR role lines exist in both languages now, so an English HR page reads the
     English line instead of falling back to the neutral paragraph. */
  if (isHR(meta) && HR_ROLE[t] && HR_ROLE[t][pos]) {
    var line = isAr() ? HR_ROLE[t][pos].ar : HR_ROLE[t][pos].en;
    if (line) return line;
  }
  return cText(CONTENT[t][pos].what);
}
function stepLine(t, pos, meta) {
  var g = genderOf(meta);
  if (!isAr() && isHR(meta) && STEPS[t] && STEPS[t][pos] && STEPS[t][pos].en) return STEPS[t][pos].en;
  if (isAr() && g && STEPS[t] && STEPS[t][pos] && STEPS[t][pos][g]) return STEPS[t][pos][g];
  return cText(CONTENT[t][pos].step);
}
function sectorLabel(v) {
  var map = {
    "": "", "hr": q("Human resources","موارد بشرية"), "ops": q("Operations","تشغيل"), "sales": q("Sales","مبيعات"),
    "tech": q("Technology","تكنولوجيا"), "finance": q("Finance","مالية"), "health": q("Health","صحة"),
    "edu": q("Education","تعليم"), "other": q("Other","أخرى")
  };
  return map[v] || v;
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
