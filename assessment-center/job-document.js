/* Job Document tools: local parsing and draft competency matching. */
(function(root){
"use strict";
const K={
CC01:["customer","client","customer experience","العميل","العملاء","خدمة العملاء","تجربة المرشحين","احتياجات الادارات"],
CC02:["sales target","targets","results","revenue","performance","المستهدف","النتائج","تحقيق الأهداف","الإيرادات","سرعة وكفاءة","الوفاء بمواعيد","مواعيد التعيين"],
CC03:["accountability","responsibility","ownership","compliance","المساءلة","المسؤولية","الالتزام","الامتثال","الاجراءات القانونية","اللوائح العمالية","labor regulations","legal compliance"],
CC04:["collaboration","teamwork","team","التعاون","العمل الجماعي","الفريق","فرق العمل","العمل مع الادارات","التنسيق مع الادارات"],
CC05:["innovation","creative","continuous improvement","الابتكار","التحسين المستمر","تحسين عمليات","process improvement"],
LC01:["coach","coaching","mentoring","mentor","develop team","train employees","تطوير الفريق","تدريب الموظفين","التوجيه","تطوير الموظفين"],
LC02:["planning","plan","organizing","resources","scheduling","التخطيط","تخطيط","تنظيم العمل","تخصيص الموارد","الجدولة","خطط التوظيف","اعداد الخطط","تنظيم المقابلات","جدولة المقابلات"],
LC03:["change management","transformation","lead change","إدارة التغيير","قيادة التغيير","التحول"],
LC04:["decision making","decisions","decide","decision-making","make decisions","اتخاذ القرار","القرارات"],
FC01:["business strategy","commercial","budget","profit","market","استراتيجية الأعمال","الميزانية","الربحية","السوق"],
FC02:["communication","presentation","reporting","prepare reports","reports","التواصل","العرض التقديمي","التقارير","اجراء المقابلات","الاستماع الجيد"],
FC03:["networking","partnerships","relationships","بناء العلاقات","بناء علاقات","الشراكات","مصادر استقطاب","مصادر التوظيف"],
FC04:["data analysis","analyze","analyse","analytics","insights","collect data","collect standard data","analyzing data","analysing data","تحليل البيانات","التحليل","تحليل معدلات","تحليل الاحتياجات","فحص السير الذاتية","تحليل السير الذاتية"],
FC05:["adapt","flexible","changing priorities","التكيف","المرونة"],
FC06:["problem solving","root cause","resolve issues","حل المشكلات","الأسباب الجذرية"],
FC07:["influence","persuasion","negotiation","التأثير","الإقناع","التفاوض"],
FC08:["trust","integrity","ethical","confidentiality","السرية","النزاهة","الثقة"],
FC09:["learning agility","continuous learning","upskill","التعلم المستمر","تنمية المهارات"],
FC10:["attention to detail","accuracy","quality control","audit","التدقيق","الدقة","ضبط الجودة","الانتباه للتفاصيل","فحص السير الذاتية"],
FC11:["initiative","proactive","self starter","المبادرة","استباقي"],
FC12:["technical expertise","systems","technology","digital tools","software","automation","الخبرة الفنية","التقنية","التقنيات","الأنظمة","الأتمتة","ادوات التوظيف الرقمية","منصات التوظيف الرقمية","قواعد بيانات","قاعدة بيانات","ats","linkedin","recruitment platforms","applicant tracking system"]
};
function norm(s){return String(s||"").normalize("NFKC").toLowerCase().replace(/[\u064b-\u065f\u0670]/g,"").replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim();}
function hasTerm(source,raw){
 const term=norm(raw);
 if(/[a-z]/.test(term)){
   const safe=term.split("").map(ch=>"\\.^$*+?()[]{}|".includes(ch)?"\\"+ch:ch).join("");
   return new RegExp("(^|[^a-z])"+safe+"(?=$|[^a-z])","i").test(source);
 }
 return source.includes(term);
}

/* Local responsibility-scope rules. Results are drafts, not validated proficiency. */
const SIGNALS=[
 [5,["enterprise-wide","enterprise strategy","organization-wide","organisation-wide","board of directors","corporate strategy","strategic governance","long-term organizational strategy","across business units","على مستوى المؤسسة","استراتيجية المؤسسة","مجلس الادارة","حوكمة المؤسسة","على مستوى الشركة","استراتيجية الشركة","عبر قطاعات"]],
 [4,["lead a team","lead the team","leads planning","lead planning","manage a team","manage the team","manage budgets","allocate resources","cross-functional","complex projects","approve","oversee","supervise","leads","manages","قيادة فريق","ادارة فريق","يدير","يشرف","اعتماد","تخصيص الموارد","عبر الادارات","مشروعات معقدة","فرق متعددة","قيادة التغيير"]],
 [3,["independently","independent","non-routine","complex","analyze","data analysis","recommend","resolve","coordinate","investigate","develop","implement","بشكل مستقل","باستقلالية","غير روتينية","معقد","تحليل البيانات","يحلل","يوصي","يقترح","ينسق","يحقق","يطور","ينفذ","حل المشكلات"]],
 [2,["routine","standard","defined procedures","established procedures","prepare","collect","maintain","record","update","assist","support","روتيني","روتينية","اجراءات محددة","اعداد","تجميع","تسجيل","تحديث","يساعد","يدعم","متابعة"]],
 [1,["close supervision","direct supervision","under supervision","step-by-step","basic tasks","training only","under guidance","تحت اشراف مباشر","تحت الاشراف","تحت اشراف","بتوجيه مباشر","مهام اساسية","خطوة بخطوة"]]
];
const NEG=/(?:\b(?:no|not|never|without|cannot|can't|does not|do not|is not|are not)\b|(?:^|[\s،])(?:لا|ليس|ليست|غير|دون|بدون)(?:\s|$))/i;
function clauses(text){return String(text||"").slice(0,100000).split(/[\r\n.!?;؛]+|\b(?:but|however|whereas)\b|ولكن|بينما|بل/gi).flatMap(s=>s.split(/,\s*(?=(?:no|not|without|does not|do not|never)\b)|،\s*(?=لا\s|ليس\s|غير\s|دون\s)/i)).map(norm).filter(Boolean);}
function fallback(title){if(/(?:\b(?:trainee|intern)\b|متدرب)/.test(title))return 1;if(/(?:\b(?:junior|assistant|clerk)\b|مبتدئ|مساعد)/.test(title))return 2;return 3;}
function directLevel(s){
 const restricted=SIGNALS[4][1].find(t=>hasTerm(s,t));
 if(restricted)return {level:1,signal:restricted};
 for(const [level,terms] of SIGNALS.slice(0,4)){const hit=terms.find(t=>hasTerm(s,t));if(hit)return {level,signal:hit};}
 return null;
}

/* Match role responsibilities to actual level-specific behavioral indicators.
   A lexical/conceptual matcher, not semantic AI or validated job analysis. */
const META=/^(?:(?:المسمي|المسمى) الوظيفي|job title|العائله الوظيفيه|العائلة الوظيفية|مكان العمل|كود الوظيف|الرئيس المباشر|reports to|الاداره\s*\/|الادارة\s*\/|department|job code|location|page \d|top of form|bottom of form)/i;
const STOP_SECTION=/(?:نموذج\s*تقييم\s*(?:360|٣٦٠)|(?:تقييم|التقييم)\s*(?:360|٣٦٠)\s*درج|التقييم\s*بمؤشرات\s*الاداء\s*الرئيسي[هة]|(?:key performance indicators|performance appraisal|360.degree feedback|360.degree assessment|rating scale|kpi(?:s)?\s*[:：]))/i;
const DUTY_HEAD=/(?:الغرض من الوظيف[هة]|الواجبات والمس[ئو]وليات|المهارات والكفاءات الاساسي[هة]|الخصائص الشخصي[هة]|job purpose|job responsibilities|key responsibilities|essential competencies|personal attributes)/i;
function sectionText(text){
 const input=String(text||"").slice(0,100000).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"");
 // Scan lines in original order, preserving source excerpts.
 let skipped=false,role=[],kind="general";
 for(const line of input.split(/\r?\n/)){
  const x=norm(line).replace(/ة/g,"ه");
  if(STOP_SECTION.test(x)||STOP_SECTION.test(line)){skipped=true;break;}
  if(META.test(x)||/^(?:شركه\s|الاداره العامه|بطاقه وصف وظيفي|\(بطاقه وصف وظيفي\))/.test(x))continue;
  if(DUTY_HEAD.test(x)){kind=/مهارات|كفاءات|خصائص|competencies|attributes/.test(x)?"skills":/الغرض|purpose/.test(x)?"purpose":"duties";continue;}
  role.push({text:line,kind});
 }
 return {rows:role,excluded:skipped};
}
const STOPWORDS=new Set("the a an to of and or for in on with is are be as by at from it its this that their own within role work job employee employees organization company team level results data information يقوم يتم يعمل عمل العمل الوظيفه وظيفه الموظف الموظفين المؤسسه الشركه الفريق الفرق المستوي مستوى علي عن من في الي او و مع خلال جميع بشكل المناسب المناسبه الذي التي ذلك هذه هذا لضمان حسب بناء عند وفقا".split(" "));
const CONCEPTS=[
 ["confidentiality","confidential","sensitive information","سرية","السريه","معلومات حساسه","بيانات حساسه"],
 ["digital tools","technology","software","systems","ats","linkedin","تقنيه","تقنيات","تكنولوجيا","انظمه","ادوات رقميه","ادوات التوظيف الرقميه","منصات التوظيف الرقميه"],
 ["accuracy","details","accurate","detail","الدقه","دقه","تفاصيل","التفاصيل","الانتباه للتفاصيل"],
 ["communication","communicate","تواصل","التواصل","يتواصل","استماع","الاستماع","listening","listen"],
 ["negotiation","negotiate","persuade","persuasion","influence","التفاوض","تفاوض","يقنع","اقناع","الاقناع"],
 ["networking","relationships","network","partnerships","علاقات","العلاقات","شبكه العلاقات","مصادر التوظيف","مصادر استقطاب"],
 ["teamwork","collaboration","collaborate","coordinate","coordination","تعاون","التعاون","يتعاون","التنسيق","ينسق","العمل الجماعي"],
 ["planning","plan","plans","schedule","scheduling","التخطيط","تخطيط","خطط","يخطط","الجدوله","جدوله"],
 ["analysis","analyze","analyse","analytical","تحليل","التحليل","يحلل","تحليلات"],
 ["problem solving","problems","solutions","resolve","حل المشكلات","المشكلات","مشاكل","المشاكل","حلول","الحلول"],
 ["compliance","policies","procedures","regulations","الامتثال","الالتزام","السياسات","الاجراءات","اللوائح"],
 ["adaptability","adapt","flexibility","التكيف","تكيف","المرونه","مرونه","متغيره","تغيرات"],
 ["decisions","decision making","decision","قرارات","القرارات","قرار","القرار"],
 ["improve","improvement","improving","تحسين","التحسين","يحسن"],
 ["customer","client","customers","clients","العميل","العملاء","احتياجات الادارات","تجربه المرشحين"],
 ["targets","objectives","goals","اهداف","الاهداف","هدف","الهدف"],
 ["deadline","deadlines","timeliness","مواعيد","المواعيد","الموعد","التوقيت"],
 ["budget","costs","cost","ميزانيه","الميزانيه","تكاليف","التكاليف"],
 ["sources","multiple sources","مصادر","المصادر"],
 ["review","verify","check","مراجعه","يراجع","يتحقق","فحص","يتاكد"],
 ["evaluate","assessment","assess","evaluation","تقييم","التقييم","يقيم","تصنيف"],
 ["professional knowledge","expertise","خبره","الخبره","مهارات فنيه","معرفه وظيفيه"]
];
function lex(s){return norm(s).replace(/ة/g,"ه").replace(/ـ/g,"");}
function words(s){
 return new Set(lex(s).match(/[\p{L}\p{N}]+/gu)?.map(w=>w.replace(/^(?:وال|بال|لل)(?=.{3})/,"").replace(/^ال(?=.{3})/,"").replace(/(?:ات|ون|ين|ها|هم)$/,"").replace(/(?:ing|ed|s)$/,"")).filter(w=>w.length>=3&&!STOPWORDS.has(w))||[]);
}
function conceptSet(s){
 const x=lex(s), out=new Set();
 CONCEPTS.forEach((g,i)=>{if(g.some(term=>hasTerm(x,lex(term))))out.add(i);});return out;
}
function overlap(a,b){return [...a].filter(x=>b.has(x)).length;}
function libraryScore(clause,indicator){
 const a=words(clause),b=words(indicator),ac=conceptSet(clause),bc=conceptSet(indicator);
 const w=overlap(a,b),c=overlap(ac,bc);
 // A concept plus supporting lexical overlap, or two independent concepts, is preferred.
 return {score:2*c+Math.min(w,4)*0.7,w,c};
}
function indicatorMatch(code,evidence,library,cap,floor=1){
 const refs=library?.[code];if(!refs)return null;
 let options=[];
 for(let lv=1;lv<=5;lv++){
  if(lv>cap||lv<floor)continue;
  for(let i=0;i<(refs[lv]||[]).length;i++){
   const ref=refs[lv][i],en=ref.en||"",ar=ref.ar||"";
   const scores=[libraryScore(evidence,en),libraryScore(evidence,ar)].sort((a,b)=>b.score-a.score);
   const s=scores[0];if(s.score<2||(!s.c&&s.w<3))continue;
   options.push({level:lv,index:i,key:lv+":"+i,en,ar,score:s.score,concepts:s.c,words:s.w});
  }
 }
 options.sort((a,b)=>b.score-a.score||a.level-b.level||a.index-b.index);
 return options[0]||null;
}
function isTermNegated(s,hits){
 const t=lex(s);
 const negRe=/(?:^|[\s،,])(?:no|not|never|without|cannot|can't|does not|do not|is not|are not|لا|ليس|ليست|غير|دون|بدون)\s+/gi;
 return hits.every(h=>{
   const idx=t.indexOf(lex(h));
   if(idx<0)return false;
   const before=t.slice(Math.max(0,idx-42),idx);
   if(/(?:without|دون|بدون)\s+(?:compromising|sacrificing|errors?|mistakes?|delay|delays|الاخلال|المساس|تقصير|اخطاء|تأخير)\b/i.test(before))return false;
   let m,last=-1;negRe.lastIndex=0;while((m=negRe.exec(before))!==null)last=m.index+m[0].length;
   return last>=0 && (before.length-last)<=36;
 });
}
function analyze(text,comps,baseLevels,deptCodes,jobTitle,library){
 const source=norm(String(text||"").slice(0,100000));
 if(source.length<60)return {mappings:[],totalMatches:0,notice:"DOCUMENT_TOO_SHORT"};
 const title=norm(jobTitle||""),section=sectionText(text),result=[];
 const segments=section.rows.flatMap(r=>clauses(r.text).map(s=>({s,kind:r.kind})));
 for(const c of comps||[]){
   if(!c||c.custom||!K[c.code])continue;
   const evidence=[];
   for(const {s,kind} of segments){
     const hits=K[c.code].filter(x=>hasTerm(s,x));
     if(!hits.length)continue;
     if(isTermNegated(s,hits))continue;
     const lev=directLevel(s);
     // Generic verbs and purpose statements cannot establish high authority on their own.
     let cap=lev?.level||3;
     if(library&&(kind==="purpose"||kind==="skills"))cap=Math.min(cap,3);
     const restricted=lev?.level===1;
     const floor=restricted||fallback(title)===1?1:2;
     const ref=indicatorMatch(c.code,s,library,cap,floor);
     const explicitHigh=lev?.level>=4&&kind!=="purpose"&&kind!=="skills"&&/(?:approve|allocate resources|manage budgets|lead a team|lead the team|enterprise-wide|enterprise strategy|across business units|corporate strategy|اعتماد|تخصيص الموارد|قياده فريق|اداره فريق|على مستوى المؤسسه|استراتيجيه المؤسسه)/i.test(lex(s));
     let level,confidence;
     if(restricted){level=1;confidence="SCOPE_LIMIT";}
     else if(ref){level=ref.level;confidence=ref.score>=4?"INDICATOR_MATCH":"REVIEW_REQUIRED";}
     else if(lev&&(!library||explicitHigh)){level=cap;confidence="DIRECT_RULE";}
     else if(lev?.level===2){level=2;confidence="REVIEW_REQUIRED";}
     else{level=library?2:(lev?.level||fallback(title));confidence="REVIEW_REQUIRED";}
     evidence.push({hits,clause:s.slice(0,240),level,signal:lev?.signal||"",confidence,ref,kind});
   }
   if(!evidence.length)continue;
   // Duties are the primary source. Skills support the requirement, but do not prove wider authority.
   const rank=e=> (e.ref?e.ref.score:0)+(e.kind==="duties"?1.5:e.kind==="skills"?.5:0)+(e.confidence==="SCOPE_LIMIT"?3:0)+(e.confidence==="DIRECT_RULE"?1:0);
   const best=evidence.slice().sort((a,b)=>rank(b)-rank(a)||b.hits.length-a.hits.length||a.level-b.level)[0];
   const hits=[...new Set(evidence.flatMap(e=>e.hits))],level=best.level,ref=best.ref;
   const rationale=ref?(best.confidence==="REVIEW_REQUIRED"?"Weak match to library indicator L":"Closest library indicator L")+ref.level+" ("+(ref.index+1)+"); review behavioral equivalence.":best.confidence==="SCOPE_LIMIT"?"Explicit supervised scope; L1 draft.":best.confidence==="DIRECT_RULE"?"Scope cue: "+best.signal+"; L"+level+" draft.":"Insufficient level-specific evidence; conservative L"+level+" for review.";
   const rationaleAr=ref?(best.confidence==="REVIEW_REQUIRED"?"تطابق ضعيف مع مؤشر بالمكتبة L":"أقرب مؤشر سلوكي بالمكتبة L")+ref.level+" ("+(ref.index+1)+")؛ راجع التكافؤ السلوكي.":best.confidence==="SCOPE_LIMIT"?"نطاق إشراف مباشر؛ مقترح L1.":best.confidence==="DIRECT_RULE"?"دلالة نطاق المسؤولية: "+best.signal+"؛ مقترح L"+level+".":"الدليل على المستوى غير كافٍ؛ مقترح تحفظي L"+level+" للمراجعة.";
   result.push({code:c.code,name:c.en||c.ar||c.code,level,score:hits.length+(best.ref?best.ref.score:0)+((deptCodes||[]).includes(c.code)?1:0),hits:hits.slice(0,5),evidence:best.clause,levelSignal:best.signal,confidence:best.confidence,indicatorRef:ref?{key:ref.key,level:ref.level,en:ref.en,ar:ref.ar}:null,reason:rationale,reasonAr:rationaleAr});
 }
 result.sort((a,b)=>b.score-a.score||a.code.localeCompare(b.code));
 return {mappings:result,totalMatches:result.length,notice:result.length?"DRAFT_MATCH":"NO_MATCH",excludedAssessmentSections:section.excluded};
}
const SRI_MAMMOTH="sha384-uvBxVufq+yj4tHg73GHHpkfd2ShoR6nNqE4Ckhwt3jYVm79X4TMRo1VhN5EejJGy";
const SRI_PDFJS="sha384-+0ti2moQlmLN7WZHE2RHIf5lV8hHxhxEalN0il3YZceG26fUPyOkR0hp9daxk1i7";
const SRI_PDFJS_WORKER="sha384-ToeVvShCxKc6CEvhHeMt0Q8A06pSPDbAlngO9nokrDmh914gk/pYd0N7D0a4Lz2o";
const loading={};
function loadScript(url,flag,integrity){
 if(root[flag])return Promise.resolve();
 if(loading[url])return loading[url];
 loading[url]=new Promise((resolve,reject)=>{
   const tag=document.createElement("script");tag.src=url;tag.async=true;tag.referrerPolicy="no-referrer";
   if(integrity){tag.integrity=integrity;tag.crossOrigin="anonymous";}
   tag.onload=()=>root[flag]?resolve():reject(new Error("dependency_unavailable"));
   tag.onerror=()=>{delete loading[url];reject(new Error("dependency_unavailable"));};
   document.head.appendChild(tag);
 });
 return loading[url];
}
async function verifySha384(bytes,expected){
 const want=String(expected||"").replace(/^sha384-/,"");
 if(!want||!root.crypto||!root.crypto.subtle)throw new Error("integrity_check_unavailable");
 const digest=new Uint8Array(await root.crypto.subtle.digest("SHA-384",bytes));
 let bin="";for(let i=0;i<digest.length;i++)bin+=String.fromCharCode(digest[i]);
 const got=btoa(bin);
 if(got!==want)throw new Error("dependency_integrity_mismatch");
}
async function loadVerifiedPdfJs(){
 if(root.pdfjsLib && root.__acPdfWorkerUrl)return root.pdfjsLib;
 if(loading.pdfjs)return loading.pdfjs;
 loading.pdfjs=(async()=>{
   const opts={referrerPolicy:"no-referrer",mode:"cors",credentials:"omit"};
   const [libRes,wrkRes]=await Promise.all([
     fetch("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs",opts),
     fetch("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs",opts)
   ]);
   if(!libRes.ok||!wrkRes.ok)throw new Error("dependency_unavailable");
   const [libBuf,wrkBuf]=await Promise.all([libRes.arrayBuffer(),wrkRes.arrayBuffer()]);
   await Promise.all([verifySha384(libBuf,SRI_PDFJS),verifySha384(wrkBuf,SRI_PDFJS_WORKER)]);
   const libUrl=URL.createObjectURL(new Blob([libBuf],{type:"text/javascript"}));
   const wrkUrl=URL.createObjectURL(new Blob([wrkBuf],{type:"text/javascript"}));
   try{
     const mod=await import(libUrl);
     mod.GlobalWorkerOptions.workerSrc=wrkUrl;
     root.pdfjsLib=mod;
     root.__acPdfWorkerUrl=wrkUrl;
     return mod;
   }finally{
     URL.revokeObjectURL(libUrl);
   }
 })().catch(e=>{delete loading.pdfjs;throw e;});
 return loading.pdfjs;
}
async function readFile(file){
 if(!file||file.size>10*1024*1024)throw new Error("invalid_file_size");
 const ext=String(file.name||"").split(".").pop().toLowerCase();let text="";
 if(["txt","md"].includes(ext))text=await file.text();
 else if(ext==="docx"){
   await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.10.0/mammoth.browser.min.js","mammoth",SRI_MAMMOTH);
   text=(await root.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value||"";
 }else if(ext==="pdf"){
   const pdfjs=await loadVerifiedPdfJs();
   const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:false}).promise;
   const parts=[];
   for(let n=1;n<=Math.min(pdf.numPages,50);n++){
     const page=await pdf.getPage(n),content=await page.getTextContent();
     parts.push(content.items.map(x=>String(x.str||"")).join(" "));
     if(parts.join(" ").length>100000)break;
   }
   text=parts.join("\n");
 }else throw new Error("unsupported_file");
 text=String(text).trim().slice(0,100000);
 if(text.length<60)throw new Error("no_readable_text");
 return text;
}
root.AssessmentJobTools={analyze,readFile};
})(window);
