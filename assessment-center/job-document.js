/* Job Document tools: local parsing and draft competency matching. */
(function(root){
"use strict";
const K={
CC01:["customer","client","customer experience","العميل","العملاء","خدمة العملاء"],
CC02:["sales target","targets","results","revenue","performance","المستهدف","النتائج","تحقيق الأهداف","الإيرادات"],
CC03:["accountability","responsibility","ownership","compliance","المساءلة","المسؤولية","الالتزام"],
CC04:["collaboration","teamwork","team","التعاون","العمل الجماعي","الفريق"],
CC05:["innovation","creative","continuous improvement","الابتكار","التحسين المستمر"],
LC01:["coach","coaching","mentoring","mentor","develop team","train employees","تطوير الفريق","تدريب الموظفين","التوجيه","تطوير الموظفين"],
LC02:["planning","plan","organizing","resources","scheduling","التخطيط","تخطيط","تنظيم العمل","الموارد","الجدولة"],
LC03:["change management","transformation","lead change","إدارة التغيير","قيادة التغيير","التحول"],
LC04:["decision making","decisions","decide","decision-making","make decisions","اتخاذ القرار","القرارات"],
FC01:["business strategy","commercial","budget","profit","market","استراتيجية الأعمال","الميزانية","الربحية","السوق"],
FC02:["communication","presentation","reporting","prepare reports","reports","التواصل","العرض","التقارير"],
FC03:["networking","partnerships","relationships","بناء العلاقات","الشراكات"],
FC04:["data analysis","analyze","analyse","analytics","insights","collect data","collect standard data","analyzing data","analysing data","تحليل البيانات","التحليل","المؤشرات"],
FC05:["adapt","flexible","changing priorities","التكيف","المرونة"],
FC06:["problem solving","root cause","resolve issues","حل المشكلات","الأسباب الجذرية"],
FC07:["influence","persuasion","negotiation","التأثير","الإقناع","التفاوض"],
FC08:["trust","integrity","ethical","confidentiality","السرية","النزاهة","الثقة"],
FC09:["learning agility","continuous learning","upskill","التعلم المستمر","تنمية المهارات"],
FC10:["attention to detail","accuracy","quality control","audit","التدقيق","الدقة","ضبط الجودة"],
FC11:["initiative","proactive","self starter","المبادرة","استباقي"],
FC12:["technical expertise","systems","technology","digital tools","software","automation","الخبرة الفنية","التقنية","الأنظمة","الأتمتة"]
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
function analyze(text,comps,baseLevels,deptCodes,jobTitle){
 const source=norm(String(text||"").slice(0,100000));
 if(source.length<60)return {mappings:[],totalMatches:0,notice:"DOCUMENT_TOO_SHORT"};
 const title=norm(jobTitle||""),segments=clauses(text),result=[];
 for(const c of comps||[]){
   if(!c||c.custom||!K[c.code])continue;
   const evidence=[];
   for(const s of segments){
     if(NEG.test(s))continue;
     const hits=K[c.code].filter(x=>hasTerm(s,x));
     if(!hits.length)continue;
     const lev=directLevel(s);
     evidence.push({hits,clause:s.slice(0,240),level:lev?.level||fallback(title),signal:lev?.signal||"",direct:!!lev});
   }
   if(!evidence.length)continue;
   const explicit=evidence.filter(e=>e.direct),best=(explicit.length?explicit:evidence).slice().sort((a,b)=>b.level-a.level||b.hits.length-a.hits.length)[0];
   const hits=[...new Set(evidence.flatMap(e=>e.hits))],level=best.level;
   result.push({code:c.code,name:c.en||c.ar||c.code,level,score:hits.length+((deptCodes||[]).includes(c.code)?1:0),hits:hits.slice(0,5),evidence:best.clause,levelSignal:best.signal,confidence:best.direct?"DIRECT_RULE":"REVIEW_REQUIRED",
     reason:best.direct?"JD/JA scope cue: "+best.signal+" → L"+level:"No explicit scope cue; provisional L"+level+"; reviewer must confirm.",
     reasonAr:best.direct?"دلالة نطاق المسؤولية: "+best.signal+" ← المستوى "+level:"لا يوجد دليل صريح على نطاق المسؤولية؛ المستوى "+level+" مقترح ويحتاج مراجعة."});
 }
 result.sort((a,b)=>b.score-a.score||a.code.localeCompare(b.code));
 return {mappings:result,totalMatches:result.length,notice:result.length?"DRAFT_MATCH":"NO_MATCH"};
}
const loading={};
function loadScript(url,flag){
 if(root[flag])return Promise.resolve();
 if(loading[url])return loading[url];
 loading[url]=new Promise((resolve,reject)=>{
   const tag=document.createElement("script");tag.src=url;tag.async=true;tag.referrerPolicy="no-referrer";
   tag.onload=()=>root[flag]?resolve():reject(new Error("dependency_unavailable"));
   tag.onerror=()=>reject(new Error("dependency_unavailable"));
   document.head.appendChild(tag);
 });
 return loading[url];
}
async function readFile(file){
 if(!file||file.size>10*1024*1024)throw new Error("invalid_file_size");
 const ext=String(file.name||"").split(".").pop().toLowerCase();let text="";
 if(["txt","md"].includes(ext))text=await file.text();
 else if(ext==="docx"){
   await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.10.0/mammoth.browser.min.js","mammoth");
   text=(await root.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value||"";
 }else if(ext==="pdf"){
   await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","pdfjsLib");
   root.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
   const pdf=await root.pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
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
