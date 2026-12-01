# Winners Assessment Center — Assessment & Development Platform

**الإصدار: Backend v3.2.0 — 1 ديسمبر 2026**

منصة ثنائية اللغة لتصميم وتشغيل مراكز التقييم والتطوير. تم الحفاظ على المراحل الست الأصلية:
**Job Profile → Design → People → Assessment → Integration → Reports**.

## ما الذي اتغير في المراحل الأربع؟

| المرحلة | ما تم إنجازه | حالة التشغيل |
|---|---|---|
| 1. قاعدة البيانات | Google Sheets منظمة، فهرس الوظائف، سجل الملاحظات والدرجات، إدارة الإصدارات، ربط مكتبة الكفاءات من الـBackend | تم إنشاء التبويبات، ربط الوظائف ينتظر اعتماد بيانات حقيقية |
| 2. الأمان | Google Identity Token بدل كود دخول مشترك، صلاحيات Admin / Manager / Assessor / Viewer، وعزل التقييمات حسب التكليف | الكود مكتمل، يحتاج OAuth Client ID وإعادة نشر Apps Script |
| 3. التقييم | عدم إصدار Ready تلقائيًا، فصل Not Observed عن الدرجة المنخفضة، أدلة مستقلة، اعتماد بشري بمراجعة الوظيفة والكفاءات | منطق الكود مكتمل، يحتاج تجربة حية وبيانات وظائف معتمدة |
| 4. الجودة | اختبارات Backend آلية على بيانات وهمية، سجل Validation_Results، حفظ نسخ المشاريع وتوثيق القرارات | اختبارات محاكاة ناجحة؛ الاختبارات الحية والاعتماد المهني لم تكتمل |

## ملفات العمل

- `index.html` — واجهة المتدربين والمقيمين مع صلاحيات Google.
- `backend/Code.gs` — Backend v3.2.0 لـGoogle Apps Script.
- `job-document.js` — قراءة ملفات PDF وDOCX وTXT في المتصفح، واقتراحات غير معتمدة للكفاءات والمستويات.
- `tests/job-analysis-custom.test.cjs` — اختبارات اقتراحات الوظائف وإضافة/حذف الكفاءات.
- `backend/tests/backend-quality.test.cjs` — اختبارات قابلة لإعادة التشغيل.
- `Winners_Assessment_Library.xlsx` — نسخة مرجعية من مكتبة الكفاءات.
- `indicators_ar_deepl.json` — ترجمة عربية **مسودة، وليست معتمدة**.
- `training_resources.json` — مقترحات تدريبية **مسودة**.

## تفعيل الربط الجديد — 5 خطوات بسيطة

1. افتح **Google Cloud Console** وأنشئ **OAuth Client ID** من نوع Web Application. أضف `https://sahaarty0.github.io` في **Authorized JavaScript Origins**، وأضف أي نطاق آخر تُنشر عليه الأداة. احتفظ بالـClient ID.
2. افتح ملف **Winners Assessment Platform - Backend** في Google Sheets، ثم **Extensions → Apps Script**. استبدل محتوى `Code.gs` بالنسخة الموجودة هنا، ثم شغّل `setup()` مرة واحدة.
3. في **Apps Script → Project Settings → Script Properties** أضف `ASSESSMENT_GOOGLE_CLIENT_ID` وقيمته الـClient ID من الخطوة الأولى.
4. أنشئ **New Deployment → Web App**: Execute as **Me**، وWho has access **Anyone** فقط لأن الـBackend يتحقق من **Google ID Token** عند كل طلب. إذا كانت سياسة المؤسسة تمنع هذا النمط، يجب اختيار بنية API مصادقة مؤسسية مختلفة قبل استخدام بيانات حقيقية.
5. افتح الواجهة؛ من **Backend (Google Sheet)** أدخل رابط الـWeb App والـClient ID، ثم اضغط **الدخول بحساب Google**. لا تستخدم أكواد الوصول القديمة.

**الصلاحيات:** عمود `email` في تبويب `Access` هو هوية المستخدم المعتمدة. لا تمنح دور `admin` إلا لمسؤول النظام. ويمكن إسناد مقيم إلى مهمة فقط بعد إضافة بريده داخل بيانات المقيّمين بالمشروع وحفظه.

## ضوابط مهمة قبل الاستخدام الحقيقي

- تبويبا `Jobs` و`Job_Competencies` لم تتم تعبئتهما بوظائف معتمدة. **لن يُسمح باعتماد قرار جاهزية** قبل استكمالها من Job Analysis معتمد.
- كل سؤال من `Questions` والترجمة العربية والتوصيات التدريبية يحتاج مراجعة HR/SME ثم اعتماد إصدار واضح.
- لا يجوز اعتبار **نسبة اتفاق المقيمين الوصفية** دليلًا كافيًا على الثبات أو الصدق العلمي؛ ذلك يحتاج دراسة مستقلة.
- كل تقييم نهائي يحتاج أدلة سلوكية موثقة، وتغطية كفاءات عبر تمارين متعددة، ومقيمين مستقلين، وقرارًا بشريًا.
- يتطلب تشغيل الأداة ببيانات حقيقية مراجعة الخصوصية ومدة الاحتفاظ بالبيانات وإجراءات التظلّم والاعتراض لدى جهة العمل.

## ضوابط عدد المؤشرات — Assessor Observation Load (29 نوفمبر 2026)

- **المكتبة:** نحتفظ بالـ525 مؤشرًا في جدول `Indicators` دون حذف.
- **المشروع:** **6–8 كفاءات رقم إرشادي**، وليس حدًا مانعًا. تقدر تضيف أكثر بحسب الوظيفة والتمارين. هناك سقف تقني احترازي **40 كفاءة** لمنع تحميل غير منطقي على النظام، وليس معيارًا مهنيًا.
- **التمرين:** حد أقصى **5 كفاءات**. ويختار مصمم المركز **3–5 مؤشرات سلوكية لكل كفاءة** داخل كل تمرين قبل بدء التقييم.
- **الحمل المعروض:** الهدف الإرشادي **20–30 مؤشرًا** لكل تمرين، ومع 5 كفاءات × 5 مؤشرات يكون الحد الحسابي الفعلي **25**، مع حد احترازي برمجي **30**.
- **المقيم:** يرى فقط المؤشرات المختارة للمهمة المسندة إليه، وليس المكتبة كاملة. وتبقى نفس القائمة لجميع المرشحين في التمرين نفسه.
- **الـBackend:** يرفض تجاوز الحدود من أي استدعاء API، ويحفظ خطة المؤشرات في تبويب `Indicator_Plans` مع مرجع المؤشر والمشروع والتمرين وصاحب التعديل.
- **المرجعية:** هذه أرقام تشغيلية داخلية، وليست حدودًا معتمدة من SHRM أو HRCI. يلزم اعتماد المؤشرات سلوكيًا وربطها بتحليل الوظيفة.

## إضافة الوصف الوظيفي والكفاءات المخصصة

1. من المرحلة الأولى **Job Profile** افتح **Job Description / Job Analysis**، وارفع ملف `PDF` أو `DOCX` أو `TXT`، أو الصق النص مباشرةً.
2. اضغط **اقترح الكفاءات والمستويات**. يظهر جدول مراجعة تستطيع منه اختيار الكفاءات وتغيير المستوى من 1 إلى 5 قبل التطبيق. **هذه اقتراحات كلمات ومسؤوليات، وليست تحليل وظيفة معتمدًا أو نموذج ذكاء اصطناعي يتخذ قرارًا.**
3. اضغط **تطبيق**. تنتقل الكفاءات والمستويات المختارة للمشروع، وتتجهّز مصفوفة التمارين. إذا غيّرت الوصف الوظيفي لاحقًا تستطيع إعادة التحليل طالما لا توجد درجات أو نتائج معتمدة.
4. في المرحلة الثانية **Design** اختر **إضافة كفاءة جديدة**، واكتب الاسم عربي/إنجليزي، والمستوى، و**3–5 سلوكيات قابلة للملاحظة**. تقدر تحذف الكفاءة المضافة. الكفاءات الأصلية في مكتبة Winners لا تُحذف؛ تستطيع استبعاد أي واحدة من مشروعك بإلغاء تحديدها.
5. عند حفظ المشروع، يحتفظ الـBackend بالكفاءات المخصصة وقائمة المؤشرات وبالمستويات المقترحة، ويدوّن الاقتراحات في تبويب `Job_Profile_Proposals` بحالة `DRAFT`، وليس `APPROVED`. **لا تُحفظ النصوص الكاملة للمستند المرفوع** في الـBackend؛ المعالجة تتم محليًا في متصفح المستخدم.

**ملاحظات مهمة:** ملفات PDF المصوّرة دون نص قابل للاستخراج تحتاج نسخ النص أو استخدام OCR خارج هذه الأداة. ملفات Word القديمة `.doc` تحتاج تحويلها إلى `.docx`. مكتبة الـ525 مؤشرًا الأساسية محفوظة. إضافة كفاءات مخصصة لا تعني اعتماد مستوياتها سلوكيًا أو نفسيًا؛ يلزم تقييم SME وتحليل وظيفة موثق قبل أي قرارات تعيين أو ترقية. ولن تسمح بوابة القرار النهائي إلا بوجود ربط وظيفة–كفاءة ومستوى معتمدين في `Jobs` و`Job_Competencies`.

**العلامة المائية:** زاد عرضها للضعف (340–540 بكسل على الكمبيوتر) مع خفض الشفافية إلى 1.9%، وعلى الموبايل إلى 1.6%.

## الاختبارات

يمكن لأي مطوّر تشغيل الاختبارات على جهازه:

```bash
node assessment-center/backend/tests/backend-quality.test.cjs
node assessment-center/tests/ui-layout.test.cjs
node assessment-center/tests/job-analysis-custom.test.cjs
```

ويعمل GitHub Actions على اختبار نسخة الـBackend عند تعديل ملفاتها. **نجاح اختبارات Mock لا يعني أن Web App المنشور قد تم اختباره**.

## الحالة المعتمدة

**النسخة المصدرية وGoogle Sheets مطورتان. أما نشر Apps Script v3.1.0 وضبط Google OAuth واختبار التشغيل الحي ومراجعة الخبراء فلم تُنجز من هذه الجلسة.**

هذا تحديث على المشروع الحالي وليس إنشاء مشروع جديد.


## Release 2.2 — Dynamic Assessment Exercise Design

- Stage 2 creates bilingual job-specific exercise briefs, tasks, CBI prompts, behavioral evidence checklists and generic scoring anchors for all seven exercises. The deterministic rule-based generator uses the job title, manually reviewed responsibility/authority/sector summary, competency levels and chosen indicators. It supplements existing domain scenarios, not generative AI, and does not automatically validate exercises.
- Review freezes the content for internal use; changes to the scope require another review. Manager review is not SME/psychometric validation. No full job document or candidate data is transmitted by the generator; the explicit role summary is stored in the project.
- Backend v2.2 preserves bilingual packs in Exercise_Packs with revision, mapping, reviewer and status; returns reviewed packs to assigned assessors; rejects unreviewed dynamic packs for ratings/final decisions and changes after ratings. Legacy projects remain compatible. Deploy the new Code.gs and run setup() before live use. Browser/OAuth and expert validation remain necessary.


## JD/JA scope-level update (2.3 frontend)
The local bilingual matcher evaluates affirmative responsibility clauses per competency, extracts a scope cue and draft level (1–5), and shows the evidence and rationale. It does not reuse previous required levels or treat the job title as verified authority. Negated clauses are conservatively excluded; ambiguous text still requires expert review. Apply or discard proposals before proceeding or saving. The selected levels are preserved on catalog refresh and are used by the exercise design. The original Koliverastein SVG is visible in the header and remains a subtle watermark. No full JD text is stored in the backend.


## JD/JA behavioral-library matching (2.4 frontend)
The rule-based bilingual matcher excludes recognizable metadata and trailing 360/appraisal/KPI sections, expands functional vocabulary and compares each responsibility against the actual 1–5 behavioral indicator library. The preview shows the matched library reference and source excerpt. Matches are lexical/conceptual, not psychometric validation; weak evidence uses a conservative reviewable draft and explicit supervision limits override scope. Only the reference key and level are persisted, not the full JD text. On application, exercise selection expands only as needed for two mappings per competency (maximum 7 types, 5 competencies per exercise). Allocation prioritizes coverage before additional mappings; the manager reviews suitability. Existing approved assessments are untouched.

Level 1 is reserved for explicit supervised/entry-level scope; weak indicator matches are labeled REVIEW_REQUIRED, and manual level edits clear an incompatible reference. The current seven exercise types have a theoretical 17-competency ceiling for two distinct exercises each (35 slots); no attempt is made to silently exceed that ceiling.


## Release 2.5 — portfolio and capacity
One active job project per role; maximum 100 active projects and 20 candidates per newly saved/updated project. Existing records remain readable; no deletion or migration of live ratings. The new permission-scoped portfolio API pages by ten jobs, uses authenticated ratings and approved decisions only, and separates incomplete scores. Frontend header and Stage 6 open the portfolio; the isolated QA dataset is not written to live storage. Redeploy backend/Code.gs in the bound Apps Script before live use. Offline capacity tests do not establish live quota, concurrency, latency or OAuth readiness.

### Isolated 10-job QA
Open `?report=portfolio`, then QA · 10 simulated jobs. The public read-only report is generated from fictional profiles, actual JD matching, synthetic reviewer-selected required levels, actual exercise design and integration functions, and scripted candidate observations/assessor scores (not machine-derived competency ratings). Three exercises per role, six competencies and 12 rating slots per role. The backend mock separately submits and finalizes the same test data, then compares portfolio gaps to frontend results. No live candidate data or live approvals. Rebuild: `node assessment-center/qa/build-ten-job-report.cjs --write`; validate: same command without --write. Real portfolio is separate, requires authenticated backend 2.5.


## Release 2.6 — reporting improvements
Reports and Integration display development gap = max(0, required - actual), and surplus = max(0, actual - required) separately; internal signed difference remains unchanged for compatibility. Missing values remain unscored. PDF export uses the browser print dialog (choose Save as PDF), supporting RTL and local data privacy. Portfolio export retrieves all authorized jobs, not only the current page; Dashboard exports its charts. Individual reports export the selected job cohort. Competency-specific development suggestions include a named training topic, work system/control, measurable suggested target, owner, timeline and target-level re-assessment. Targets are recommendations, not guaranteed improvements. Dashboard uses pie, department bars, job-ordered evidence line, histogram plus illustrative normal reference when n>=5 and variation exists, gap frequencies and method coverage; no forced distribution or cross-role ranking. Live data requires previously published backend 2.5.

### Copyright display
Koliverastein uses the original SVG as a faint centered watermark only, not a header logo. Desktop 4.5% opacity and mobile 3.8%; it is non-interactive. PDF print view includes the same centered mark. Browser visual and print-dialog verification remain separate from source tests.

### Release 2.6.1 — chart explanations and PDF title
All six charts include a dynamic reading guide, actual result and management action in both languages. Job number key and denominators are shown; the histogram has a labeled count axis. Print uses isolated srcdoc and the title Assessment Center instead of the portfolio URL. Browser-generated headers/footers remain a user-agent setting; disable Headers and footers in the print dialog for a URL-free PDF. No scoring logic changed.

## Release 3.0 — quality and governance workflow
Optional reviewed project quality policy, explicit 100% weights/critical minima, five observable anchors per selected competency, conflict-free resource schedule proposal, calibration practice comparison, candidate role with manager release and isolated text submission, competency-level evidence recovery, weighted score/critical readiness gate, and append-only governance/development/reassessment/appeal records. Existing projects are not silently converted. No automatic ratings or hiring decisions. Candidate accounts must be provisioned in Access by the administrator; releases are revision-scoped. Live deployment, SME validation, legal privacy/retention policy, and actual reliability study remain prerequisites. Scheduling is a proposal with 10-minute buffers, not a calendar integration. The initial anchor set must be reviewed for each exercise and language; no psychometric validity claimed.

### v3.0.1 hardening
New UI projects require a reviewed policy and bilingual exercise-specific anchors for operational rating and approval; legacy schema v2 remains readable. Approved job reference must match the job mapping. Latest approved calibration records for participating assessors are required, open conflicts block final approval, and critical minima block Ready. Candidate release can be revoked. Follow-up records preserve the approved baseline. SME verification and live deployment remain prerequisites.

### v3.0.4 quality regression
The new V3 ten-role isolated test covers 30 exercise sessions, 120 recorded ratings, approved mock job analysis, reviewed bilingual exercise anchors, calibration, weighted finalization and the consolidated report. Optional independent second-assessor assignments preserve separate observations; the portfolio reports matched exact/within-one agreement and QWK only for eligible same-role/same-exercise/same-competency assessor pairs with at least 10 observations and nonzero expected disagreement. No reliability result is imputed. A Chromium workflow tests actual navigation in all six stages, local PDF document creation and English/Arabic dashboards. This does not test production Google OAuth or organizational validity. New project creation preserves saved records; V3 drafts do not automatically become valid assessments.

## التسجيل الذاتي وموافقة المسؤول (v3.1.0)
- أي حساب Google يسجّل الدخول ثم يضغط **طلب الوصول**؛ يُسجَّل صف `pending` في تبويب `Access` بلا أي صلاحية.
- المسؤول (admin) يوافق من لوحة "طلبات الوصول" داخل الأداة ويحدد الدور (viewer/assessor/manager/candidate) أو يرفض/يوقف. لا يمكن منح دور admin من الواجهة؛ يُمنح يدويًا في الشيت فقط.
- الحساب المعلّق/المرفوض/الموقوف لا يقرأ أي بيانات؛ الطلبات المعلّقة محدودة بـ100؛ كل قرار يُسجَّل في `Audit_Log`.
- بعد تحديث `Code.gs` في Apps Script: Deploy ← Manage deployments ← New version.

## v3.2.0 — المدير المباشر (Line Manager)

- خطوة جديدة في شريط المراحل «المدير المباشر» قبل «التقارير».
- المسؤول أو المدير يحدد لكل شخص: المدير المباشر، ومدير المدير (يدويًا، اختياري)، وما يراه المدير: القرار المعتمد فقط، أو درجات مقيّمين محددين، أو درجات كل المقيّمين.
- دور جديد `line_manager`: يطلب الوصول من الصفحة ويعتمده المسؤول. يرى فريقه فقط للقراءة، ولا يرى نص الأدلة، ولا يقدر ينفذ أي إجراء غير `team`.
- التعيينات في ورقة `Team_Access` (منفصلة عن لقطة المشروع)، فتعديلها لا يتعارض مع قفل التصميم بعد بدء التقييم. القراءة والتعيين مسجلان في `Audit_Log`.
- مختبرة بالمحاكاة (79 اختبارًا للـbackend ومسار المتصفح بخادم وهمي). لم تُختبر بعد على Apps Script الحي ولا بحساب Google حقيقي.

## تحسين حوار طلب الوصول

- الشخص الجديد يسجّل الدخول بحساب Google (لا توجد كلمات مرور) ويرسل الطلب بزر واحد.
- بعد الإرسال تبقى الصفحة مفتوحة وتتحقق كل 8 ثوانٍ؛ بمجرد موافقة المسؤول تكمل لوحدها إلى بوابة دوره دون تسجيل دخول ثانٍ.
- جرّبناها بخادم وهمي في المتصفح؛ لم تُجرَّب بحساب Google حقيقي.

## Sign-in gate (landing page)
On the hosted site (https, non-localhost, without `?demo=1`) visitors see only a sign-in card (Google + request access). After the administrator approves, the page continues automatically and the tool opens. `file://`, localhost and `?demo=1` skip the gate. "Consolidated Reports" and "Printable Forms" now live in the stages sidebar (hidden for assessor/candidate/line_manager).

## v3.3.0 — Pre-approval + invitation email
Admin panel: "Invite users" takes up to 20 emails and a role, activates them immediately (`accessInvite`, audited as `access_invite`) and optionally emails the link via MailApp from the owner's account (daily quota applies). Mail failure never blocks the grant. First deploy needs a one-time authorization of the "send email" scope (run `authorizeMail` in the editor).

## v3.4.0 — Email-first access request
The landing gate has an email field with a "Request access" button (no Google sign-in needed first). Backend: unauthenticated `requestAccessPublic` / `accessStatus` (coarse state only). The request grants nothing: the admin still approves and the user must sign in with Google as that email. Pending cap (100) limits spam. The page polls and tells the user when approved.

## Request stage (stage 1)
A new first stage, "Request", captures company, branch, administration and any number of departments, each with its function type (drives the competency profile) and a list of jobs (one per line). In "Job & profile" the department and job are then picked from these lists (the profile is predicted automatically). Data is saved in the project snapshot (`request`, `reqDept`). Display numbering is now 1–8 (Request … Reports).

## Request import (Excel / CSV)

In the Request stage, open "Import from Excel / CSV". Paste three columns copied from Excel (or upload a .csv/.tsv): Department | Job | Candidate name. Departments, jobs and candidates are grouped automatically (case-insensitive, duplicates removed, incomplete rows skipped, max 20 candidates per job). Choosing a job in Job & profile loads its candidates into People unless ratings already exist. Native .xlsx files are not read; copy the cells instead.
