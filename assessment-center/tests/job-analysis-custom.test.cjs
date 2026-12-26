/* Assessment Center v2.1 -- JD/JA and custom competency source tests
   Run: node assessment-center/tests/job-analysis-custom.test.cjs
   Source-level and deterministic unit checks; no live Google Drive/OAuth or browser pixel test. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const helperCode=fs.readFileSync(path.join(root,'job-document.js'),'utf8');
const backend=fs.readFileSync(path.join(root,'backend/Code.gs'),'utf8');
const browser={};new Function('window','document',helperCode)(browser,{});
const tools=browser.AssessmentJobTools;
assert.equal(typeof tools.analyze,'function');
let n=0;function check(name,fn){fn();n++;console.log('PASS '+name);}
const comps=[
 {code:'CC01',en:'Client Focus'}, {code:'CC02',en:'Results Orientation'},
 {code:'LC01',en:'Developing Others'}, {code:'LC02',en:'Planning & Organizing'},
 {code:'FC04',en:'Analyzing Information'}];
const job='The sales team leader manages monthly sales targets, leads planning, improves customer experience, reviews team results and data analysis, and works with managers to resolve customer issues.';
check('English job text identifies relevant competencies',()=>{
 const p=tools.analyze(job,comps,{CC01:4,CC02:4,LC02:3,FC04:3},['CC01','CC02'],'Sales Team Leader');
 assert.ok(p.mappings.some(x=>x.code==='CC01'));
 assert.ok(p.mappings.some(x=>x.code==='CC02'));
 assert.ok(p.mappings.some(x=>x.level>=4));
});
check('Arabic role text is understood',()=>{
 const p=tools.analyze('يتولى مدير الفريق مسؤولية تحقيق الأهداف وتخطيط العمل وتحليل البيانات وتحسين تجربة العملاء والتنسيق مع الإدارات الأخرى.',comps,{CC01:3,CC02:3,LC02:3,FC04:3},['CC01'],'مدير فريق');
 assert.ok(p.mappings.some(x=>x.code==='CC01'));
 assert.ok(p.mappings.some(x=>x.code==='LC02'));
});
check('Very short or irrelevant job text does not invent a competency',()=>{
 assert.equal(tools.analyze('Short',comps,{},[],'Role').mappings.length,0);
 const p=tools.analyze('This position involves checking a very specific obscure process with no matching competencies in the existing library.',comps,{},[],'Role');
 assert.equal(p.mappings.length,0);
});
check('Reading a plain TXT file works locally',async()=>{
 const f={name:'role.txt',size:200,text:async()=>job};
 assert.equal((await tools.readFile(f)).includes('sales team'),true);
});
check('Document file types and safety are explicit',()=>{
 assert.ok(helperCode.includes('mammoth.browser.min.js'));
 assert.ok(helperCode.includes('pdf.min.mjs'));
 assert.ok(helperCode.includes('isEvalSupported:false'));
 assert.ok(helperCode.includes('10*1024*1024'));
 assert.ok(html.includes('accept=".pdf,.docx,.txt,.md"'));
});
check('Full competency library is not deleted when custom competencies are created',()=>{
 const start=html.indexOf('// Project-only competencies:'),end=html.indexOf('// ============ PREDICTION OF REQUIRED LEVELS',start);
 assert.ok(start>=0&&end>start);
 const source=html.slice(start,end);
 const state={customCompetencies:[],approvedDecisions:{},required:{CC01:3},manual:new Set(),selComps:new Set(['CC01']),matrix:{},indicatorPlan:{},predicted:{band:3,label:'',codes:{}},designInit:false};
 const COMPS=[{code:'CC01',en:'Client Focus',ar:'التركيز على العميل'}],COMP={CC01:COMPS[0]},WIND={CC01:{levels:{3:['one','two','three']}}},WIND_AR={CC01:{3:['واحد','اثنين','ثلاثة']}};
 const fn=new Function('state','COMPS','COMP','WIND','WIND_AR','autoMatrix',source+';return {addCustomCompetency,deleteCustomCompetency};');
 const api=fn(state,COMPS,COMP,WIND,WIND_AR,()=>{});
 const c=api.addCustomCompetency('New Competency','كفاءة جديدة',3,[
  'Documents stakeholder concerns before making a decision',
  'Explains proposed solutions with examples and clear measures',
  'Follows up with partners and records the agreed next step'
 ]);
 assert.equal(c.code,'XC001');
 assert.equal(state.selComps.has('XC001'),true);
 assert.equal(WIND.XC001.levels[3].length,3);
 api.deleteCustomCompetency('XC001');
 assert.equal(state.selComps.has('XC001'),false);
 assert.equal(COMP.CC01.code,'CC01');
});
check('Centered and subtle copyright watermark is applied',()=>{
 assert.ok(html.includes('width:clamp(340px,42vw,540px)'));
 assert.ok(html.includes('width:min(88vw,440px)'));
 assert.ok(html.includes('opacity:.045'));assert.ok(html.includes('html[dir="rtl"] #stage::after {left:50%;}'));
});
check('Backend saves unapproved proposals, not automatic approvals',()=>{
 assert.ok(backend.includes("status:'DRAFT'"));
 assert.ok(backend.includes("customCompetencyError_"));
 assert.ok(backend.includes("job_competency_level_unapproved"));
 assert.ok(backend.includes('Job_Profile_Proposals'));
});

check('Scope levels change for identical job title independently of previous levels',()=>{
 const low=tools.analyze('Collect standard data and prepare routine reporting under close supervision, then escalate any anomalies.',comps,{FC04:5},[],'Data Analyst');
 const high=tools.analyze('Lead complex data analysis across business units and recommend strategic actions based on evidence.',comps,{FC04:1},[],'Data Analyst');
 assert.equal(low.mappings.find(m=>m.code==='FC04').level,1);
 assert.equal(high.mappings.find(m=>m.code==='FC04').level,5);
});
check('Negated responsibility does not create a competency',()=>{
 const c=[{code:'LC04',en:'Decision Making'},...comps];
 const a=tools.analyze('No authority for decision making. Independently conduct data analysis and review information quality.',c,{},[],'Analyst');
 assert.equal(a.mappings.some(m=>m.code==='LC04'),false);
 assert.equal(a.mappings.find(m=>m.code==='FC04').level,3);
});
check('Arabic responsibility scope changes level and includes rationale',()=>{
 const a=tools.analyze('يقوم الموظف بتحليل البيانات تحت إشراف مباشر. يلتزم بالإجراءات المحددة في تنفيذ جميع المهام.',comps,{FC04:5},[],'محلل');
 assert.equal(a.mappings.find(m=>m.code==='FC04').level,1);
 assert.ok(a.mappings.find(m=>m.code==='FC04').reasonAr);
});
check('Applied selection survives refresh and unapplied drafts block progression',()=>{
 assert.ok(html.includes('state.jobCandidateProposal||state.jobReading'));
 assert.ok(html.includes('Object.entries(preservedReq)'));
 assert.ok(html.includes('state.required[m.code]=m.level'));
 assert.ok(html.includes('state.exerciseDesign=null;state.legacyExerciseDesign=false'));
});
check('Koliverastein stays a watermark; no header logo or old badge',()=>{
 assert.ok(!html.includes('class="koliverastein-logo"'));assert.ok(html.includes('background: url("./assets/koliverastein-watermark.svg") center/contain no-repeat;'));assert.ok(html.includes('ac-pdf-watermark'));
 assert.ok(!html.includes('WINNERS · ASSESSMENT CENTER'));
 assert.ok(!html.includes('WINNERS · مركز التقييم'));
});

check('Recruitment technology and metadata separation',()=>{
 const set=[{code:'FC12',en:'Applying Expertise & Technology'},{code:'LC02',en:'Planning & Organizing'},{code:'FC01',en:'Business Acumen'}];
 const doc='الإدارة / القسم: الموارد البشرية\nالواجبات والمسئوليات:\nاستخدام منصات التوظيف الرقمية و ATS للبحث عن المرشحين المناسبين.\nنموذج تقييم 360 درجة\nالميزانية المخصصة';
 const a=tools.analyze(doc,set,{},[],'أخصائي توظيف');
 assert.ok(a.mappings.some(m=>m.code==='FC12'));assert.ok(!a.mappings.some(m=>m.code==='LC02'||m.code==='FC01'));assert.equal(a.excludedAssessmentSections,true);
});
check('Library indicator constrains the level and is visible as evidence',()=>{
 const c=[{code:'FC12',en:'Applying Expertise & Technology'}];
 const lib={FC12:{2:[{en:'Uses digital tools and technology effectively',ar:'يستخدم أدوات التوظيف الرقمية بفعالية'}],4:[{en:'Creates enterprise governance systems',ar:'يضع حوكمة المؤسسة'}]}};
 const a=tools.analyze('الواجبات والمسؤوليات:\nاستخدام أدوات التوظيف الرقمية بفعالية للبحث عن المرشحين المناسبين.',c,{},[],'أخصائي توظيف',lib);
 assert.equal(a.mappings[0].level,2);assert.equal(a.mappings[0].indicatorRef.key,'2:0');
});
check('Coverage allocator assigns two exercises to each of fourteen competencies',()=>{
 const src=html.slice(html.indexOf('function autoMatrix()'),html.indexOf('function matrixCodes('));
 const codes=Array.from({length:14},(_,i)=>({code:'C'+i})),exs=['cbi','inbox','case','role','group','pres'].map(id=>({id}));
 const state={selComps:new Set(codes.map(c=>c.code)),selEx:new Set(exs.map(e=>e.id))};
 const f=new Function('state','EX','COMPS','AC_RULES','SUIT',src+';return autoMatrix;')(state,exs,codes,{exerciseCompetenciesMax:5},{});
 f();for(const c of codes)assert.equal(exs.filter(e=>state.matrix[e.id+'|'+c.code]).length,2);
 for(const e of exs)assert.ok(codes.filter(c=>state.matrix[e.id+'|'+c.code]).length<=5);
});

check('Generic single-word match cannot default a specialist to L1',()=>{
 const c=[{code:'FC03',en:'Networking'}];
 const lib={FC03:{1:[{en:'Builds relationships',ar:'يبني علاقات'}],2:[{en:'Uses relationships',ar:'يستفيد من العلاقات'}],3:[{en:'Builds a network of relationships',ar:'يبني شبكة العلاقات'}]}};
 const a=tools.analyze('الواجبات والمسؤوليات:\nبناء علاقات مع الجامعات ومراكز التوظيف لتوفير مرشحين مؤهلين.',c,{},[],'أخصائي توظيف',lib);
 assert.ok(a.mappings[0].level>=2);
});
console.log('Assessment Job Analysis and Custom Competency checks registered: '+n+' (plus asynchronous TXT test).');
