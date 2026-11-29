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
LC04:["decision making","decisions","decide","اتخاذ القرار","القرارات"],
FC01:["business strategy","commercial","budget","profit","market","استراتيجية الأعمال","الميزانية","الربحية","السوق"],
FC02:["communication","presentation","reporting","التواصل","العرض","التقارير"],
FC03:["networking","partnerships","relationships","بناء العلاقات","الشراكات"],
FC04:["data analysis","analyze","analytics","insights","تحليل البيانات","التحليل","المؤشرات"],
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
function analyze(text,comps,baseLevels,deptCodes,jobTitle){
 const source=norm(String(text||"").slice(0,100000));
 if(source.length<60)return {mappings:[],totalMatches:0,notice:"DOCUMENT_TOO_SHORT"};
 const title=norm(jobTitle||"");
 const management=/(manager|director|head of|lead|supervisor|رئيس|مدير|قائد|مشرف)/.test(title);
 const executive=/(director|head of|chief|رئيس قطاع|مدير عام|المدير التنفيذي)/.test(title);
 const result=[];
 for(const c of comps||[]){
   if(!c||c.custom||!K[c.code])continue;
   const hits=K[c.code].filter(x=>hasTerm(source,x));
   if(!hits.length)continue;
   const score=hits.length+((deptCodes||[]).includes(c.code)?1:0);
   let level=Math.max(1,Math.min(5,Number(baseLevels?.[c.code])||3));
   if(c.code.startsWith("LC")&&management)level=Math.max(level,4);
   if(c.code.startsWith("LC")&&executive)level=Math.max(level,5);
   if(executive&&["FC01","FC07","FC04"].includes(c.code))level=Math.max(level,4);
   result.push({code:c.code,name:c.en||c.ar||c.code,level,score,hits:hits.slice(0,5),
     reason:"Draft match from JD/JA: "+hits.slice(0,3).join(", ")+". Validate level against job analysis."});
 }
 result.sort((a,b)=>b.score-a.score||a.code.localeCompare(b.code));
 return {mappings:result.slice(0,8),totalMatches:result.length,notice:result.length?"DRAFT_MATCH":"NO_MATCH"};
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
