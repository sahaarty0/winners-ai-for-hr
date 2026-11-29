/* Report enhancements — development deficits, actionable IDPs and descriptive charts. */
(function(root){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=x=>x!==null&&x!==undefined&&x!==""&&Number.isFinite(Number(x));
function gap(required,actual){return num(required)&&num(actual)?{gap:Math.max(0,Number(required)-Number(actual)),surplus:Math.max(0,Number(actual)-Number(required))}:{gap:null,surplus:null};}
const plans={
CC01:["Customer Needs & Service Recovery","فهم احتياجات العملاء واستعادة الخدمة","CRM / complaint log + manager review","نظام CRM وسجل الشكاوى ومراجعة المدير","Resolve 4 of 5 sampled cases within agreed SLA with documented feedback.","حل 4 من 5 حالات مراجعة ضمن SLA المتفق عليه مع توثيق التغذية الراجعة."],
CC02:["SMART Objectives, OKRs & Execution","الأهداف الذكية وإدارة التنفيذ","Weekly KPI tracker and review meeting","متابعة المؤشرات أسبوعيًا واجتماع مراجعة","Meet ≥90% of agreed weekly milestones for 4 weeks; document corrective actions.","تحقيق 90% على الأقل من المعالم الأسبوعية المتفق عليها لمدة 4 أسابيع وتوثيق التصحيح."],
CC03:["Accountability & Ownership","المساءلة وتحمل المسؤولية","RACI and action register","مصفوفة RACI وسجل الإجراءات","Close ≥90% of assigned actions by due date for 4 weeks; escalate delays in advance.","إغلاق 90% على الأقل من الإجراءات في موعدها لأربعة أسابيع وتصعيد التأخير مسبقًا."],
CC04:["Collaboration & Conflict Resolution","التعاون وإدارة الخلافات","Team charter and peer feedback","ميثاق الفريق وتغذية راجعة من الزملاء","Complete 2 shared deliverables on time; manager validates individual contribution against rubric.","إنجاز مخرجين مشتركين في الموعد مع تحقق المدير من المساهمة الفردية وفق المعيار."],
CC05:["Design Thinking & Process Improvement","التفكير التصميمي وتحسين العمليات","PDCA improvement register","سجل تحسين PDCA","Test 2 options, pilot 1 improvement and measure before/after against an agreed baseline.","اختبار بديلين وتنفيذ تحسين واحد وقياس قبل وبعد مقابل خط أساس متفق عليه."],
LC01:["Coaching Skills & GROW Model","مهارات التوجيه ونموذج GROW","Coaching log and follow-up schedule","سجل جلسات التوجيه والمتابعة","Run 3 documented coaching sessions; verify agreed action completion and skill change.","تنفيذ 3 جلسات موثقة والتحقق من تنفيذ الإجراءات وتغير المهارة."],
LC02:["Planning, Prioritization & Resource Allocation","التخطيط والأولويات وتوزيع الموارد","Project tracker, risk register and weekly review","متابعة المشروعات وسجل المخاطر ومراجعة أسبوعية","≥90% of agreed milestones on time for 4 weeks; document resource conflicts and mitigation.","إنجاز 90% على الأقل من المعالم في موعدها لأربعة أسابيع وتوثيق تعارض الموارد ومعالجته."],
LC03:["Change Management & Stakeholder Engagement","إدارة التغيير وإشراك الأطراف","Change action log and adoption dashboard","سجل إجراءات التغيير ولوحة التبني","Complete an agreed pilot; measure adoption against baseline and obtain sponsor sign-off.","إتمام تجربة متفق عليها وقياس التبني مقابل خط الأساس والحصول على اعتماد الراعي."],
LC04:["Decision Analysis & Risk Assessment","تحليل القرارات وتقييم المخاطر","Decision register and decision-rights matrix","سجل القرارات ومصفوفة الصلاحيات","Document alternatives, risks and approval for 3 decisions; manager verifies each against rubric.","توثيق البدائل والمخاطر والاعتماد لثلاثة قرارات ومراجعتها مع المدير وفق معيار التقييم."],
FC01:["Business Acumen & Financial Literacy","فهم الأعمال والوعي المالي","Business case template and finance review","نموذج دراسة الجدوى ومراجعة المالية","Produce 2 business cases with verified assumptions and measurable impact; finance validates calculations.","إنتاج دراستي أعمال بافتراضات موثقة وأثر قابل للقياس والتحقق من الحسابات مع المالية."],
FC02:["Business Communication & Presentation","التواصل المهني ومهارات العرض","Briefing checklist and feedback rubric","قائمة مراجعة العرض ومعيار التغذية الراجعة","Deliver 2 briefings; at least 4 of 5 agreed communication criteria met in both.","تقديم عرضين وتحقيق 4 من 5 معايير تواصل متفق عليها في كل منهما."],
FC03:["Stakeholder Mapping & Networking","إدارة الأطراف المعنية وبناء العلاقات","Stakeholder register and contact plan","سجل الأطراف المعنية وخطة التواصل","Update 5 relevant stakeholder records; complete 3 agreed follow-ups and verify outcomes.","تحديث بيانات 5 أطراف معنية وتنفيذ 3 متابعات متفق عليها والتحقق من نتائجها."],
FC04:["Data Analysis, Excel & Decision Support","تحليل البيانات وإكسل ودعم القرار","Validated report template and data-quality checklist","نموذج تقرير معتمد وقائمة جودة البيانات","Complete 3 analyses with ≥95% verified data accuracy and traceable conclusions.","إنجاز 3 تحليلات بدقة بيانات متحققة لا تقل عن 95% واستنتاجات قابلة للتتبع."],
FC05:["Adaptability & Prioritization Under Change","المرونة وإعادة ترتيب الأولويات","Change log and scenario review","سجل التغييرات ومراجعة السيناريوهات","Adapt 3 changed tasks within agreed time; manager validates reasons and preserved quality.","التكيف مع 3 مهام متغيرة في الزمن المتفق عليه والتحقق من المبررات والجودة."],
FC06:["Root Cause Analysis & Problem Solving","تحليل السبب الجذري وحل المشكلات","A3 / 5 Whys corrective-action tracker","متابعة الإجراءات التصحيحية A3 و5 Whys","Resolve 2 real issues with verified root cause, action owner and recurrence check after 30 days.","حل مشكلتين مع تحقق السبب الجذري ومسؤول الإجراء وفحص التكرار بعد 30 يومًا."],
FC07:["Negotiation & Evidence-based Influencing","التفاوض والتأثير المبني على الأدلة","Negotiation preparation and outcome log","سجل إعداد التفاوض ونتائجه","Complete 3 negotiations or role plays; meet ≥4 of 5 rubric criteria without exceeding authority.","تنفيذ 3 تفاوضات أو محاكاة وتحقيق 4 من 5 معايير دون تجاوز الصلاحية."],
FC08:["Ethics, Confidentiality & Professional Trust","الأخلاقيات والسرية والثقة المهنية","Access-control checklist and policy review","قائمة ضبط الصلاحيات ومراجعة السياسات","Pass all mandatory confidentiality checks in 5 sampled cases; escalate exceptions.","اجتياز جميع ضوابط السرية الإلزامية في 5 حالات مراجعة وتصعيد الاستثناءات."],
FC09:["Learning Agility & Applied Learning","سرعة التعلم والتطبيق العملي","Learning log and supervisor sign-off","سجل التعلم واعتماد المشرف","Apply 2 new skills to documented tasks; supervisor verifies transfer and outcomes.","تطبيق مهارتين جديدتين في مهام موثقة والتحقق من نقل التعلم والنتائج مع المشرف."],
FC10:["Quality Control & Attention to Detail","ضبط الجودة والانتباه للتفاصيل","Quality checklist and error log","قائمة مراجعة الجودة وسجل الأخطاء","Check 10 work samples; ≥95% of reviewed checklist items correct, with no critical errors.","مراجعة 10 عينات عمل وتحقيق 95% على الأقل من بنود القائمة دون أخطاء حرجة."],
FC11:["Proactivity & Opportunity Identification","المبادرة واستكشاف الفرص","Improvement backlog and action review","سجل فرص التحسين ومراجعة الإجراءات","Propose 3 actionable improvements and implement 1 approved action with measured effect.","اقتراح 3 تحسينات قابلة للتنفيذ وتطبيق إجراء معتمد واحد وقياس أثره."],
FC12:["Role-specific Systems & Applied Technical Skills","أنظمة الوظيفة والمهارات الفنية التطبيقية","Role system sandbox, skills checklist and SME review","بيئة تدريب على نظام الوظيفة وقائمة مهارات ومراجعة خبير","Complete 3 role-system tasks independently against agreed accuracy and security checklist.","إنجاز 3 مهام على نظام الوظيفة باستقلالية وفق قائمة الدقة والأمان المتفق عليها."]
};
function plan(code,required,actual,ar,job){
 const d=gap(required,actual);if(d.gap===null||d.gap===0)return null;
 const p=plans[code],custom=[ "Role-specific skills workshop","ورشة مهارات متخصصة للوظيفة","Manager-approved checklist and evidence log","قائمة مراجعة وسجل أدلة معتمدان من المدير","Complete 3 observed tasks against agreed behavioral criteria.","إنجاز 3 مهام ملاحظة وفق المعايير السلوكية المتفق عليها."];
 const a=p||custom,i=ar?1:0;
 return {program:a[i],system:a[2+i],kpi:a[4+i],baseline:actual,target:required,owner:ar?"المدير المباشر + الموظف؛ خبير فني عند الحاجة":"Line manager + employee; SME where needed",time:d.gap>=2?90:60,review:ar?"إعادة تقييم المؤشر السلوكي عند المستوى المطلوب بأدلة جديدة ومقيّم مختص؛ لا يعد حضور التدريب نجاحًا.":"Reassess target-level behavior with new evidence and a qualified assessor; attendance alone is not success.",job:job||""};
}
const color=["#167a58","#c47d12","#b93439","#718096","#386ac7"];
function metrics(data){
 const projects=data.projects||[],people=projects.flatMap(p=>p.candidates||[]);
 const completed=people.filter(c=>c.total>0&&c.rated===c.total&&c.expected>0&&c.complete===c.expected);
 const status={"Ready":0,"Development":0,"Not Ready":0,"Pending":0};
 for(const c of people){let v=data.simulation?String(c.decision).replace("Pending — illustrative ",""):c.status==="Approved"?c.decision:"Pending";status[v in status?v:"Pending"]++;}
 const groups={};for(const p of projects){const group=groups[p.dept]||(groups[p.dept]={dept:p.dept,n:0,met:0,total:0,complete:0,expected:0});for(const c of p.candidates||[]){group.n++;group.met+=c.met||0;group.total+=c.rated||0;group.complete+=c.complete||0;group.expected+=c.expected||0;}}
 const gs={};for(const c of people)for(const r of c.rows||[]){const x=gap(r.required,r.actual);if(x.gap>0){const v=gs[r.code]||(gs[r.code]={code:r.code,en:r.en,ar:r.ar,count:0,sum:0});v.count++;v.sum+=x.gap;}}
 const scores=completed.map(c=>100*c.met/c.total),bins=Array(10).fill(0);for(const x of scores)bins[Math.min(9,Math.max(0,Math.floor(x/10)))]++;
 const mean=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null,sd=scores.length>1?Math.sqrt(scores.reduce((a,b)=>a+(b-mean)**2,0)/(scores.length-1)):0;
 const method={};for(const c of people)for(const m of c.methods||[]){const v=method[m.id]||(method[m.id]={id:m.id,rated:0,expected:0});v.rated+=m.rated||0;v.expected+=m.expected||0;}
 const line=projects.map((p,i)=>{const cs=p.candidates||[],n=cs.reduce((a,c)=>a+(c.expected||0),0);return {label:p.job,short:String(i+1),value:n?100*cs.reduce((a,c)=>a+(c.complete||0),0)/n:null};});
 return {jobs:projects.length,people:people.length,completed:completed.length,status,groups:Object.values(groups),gaps:Object.values(gs).sort((a,b)=>b.count-a.count||b.sum-a.sum),scores,bins,mean,sd,methods:Object.values(method),line};
}
const svg=(body,view="0 0 420 240")=>'<svg class="ac-chart" xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" role="img">'+body+'</svg>';
const txt=(x,y,s,extra="")=>'<text x="'+x+'" y="'+y+'" '+extra+' fill="#26384a" font-size="11">'+esc(s)+'</text>';
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="2" fill="'+c+'"/>';
function bars(items,ar,percent){
 if(!items.length)return '<p>—</p>';
 const H=24+items.length*29,max=percent?100:Math.max(1,...items.map(x=>x.value));let s="";
 items.forEach((v,i)=>{const y=18+i*29;s+=txt(5,y+13,v.label)+rect(135,y,220*v.value/max,17,"#386ac7")+txt(365,y+13,Math.round(v.value)+(percent?"%":""));});
 return svg(s,"0 0 420 "+H);
}
function pie(status,ar){
 const vals=Object.entries(status),n=vals.reduce((a,[,v])=>a+v,0);let s='<circle cx="96" cy="112" r="69" fill="none" stroke="#e5e7eb" stroke-width="34"/>',off=0;
 vals.forEach(([k,v],i)=>{if(n&&v){s+='<circle cx="96" cy="112" r="69" pathLength="100" transform="rotate(-90 96 112)" fill="none" stroke="'+color[i]+'" stroke-width="34" stroke-dasharray="'+(v/n*100)+' '+(100-v/n*100)+'" stroke-dashoffset="'+(-off)+'"/>';off+=v/n*100;}s+=rect(205,52+i*31,13,13,color[i])+txt(224,63+i*31,(ar?["جاهز","يحتاج تطويرًا","غير جاهز","غير معتمد"][i]:k)+": "+v+(n?" ("+Math.round(v/n*100)+"%)":""));});
 return svg(s+txt(96,116,n,'text-anchor="middle" font-weight="bold"'));
}
function axes(){let s='<path d="M38 20V190H402" fill="none" stroke="#9aa7b7"/>';for(const v of [0,25,50,75,100]){const y=190-v*1.6;s+='<path d="M38 '+y+'H402" stroke="#e1e6ed"/>'+txt(32,y+4,v+"%",'text-anchor="end"');}return s;}
function line(items){
 const val=items.filter(x=>x.value!==null),x=i=>38+(items.length<=1?180:i*364/(items.length-1)),y=v=>190-v*1.6;let s=axes(),prev=null;
 items.forEach((p,i)=>{if(p.value===null){prev=null;return;}if(prev)s+='<path d="M'+prev.x+' '+prev.y+'L'+x(i)+' '+y(p.value)+'" stroke="#386ac7" stroke-width="2" fill="none"/>';s+='<circle cx="'+x(i)+'" cy="'+y(p.value)+'" r="3.5" fill="#386ac7"><title>'+esc(p.label)+': '+p.value.toFixed(1)+'%</title></circle>';prev={x:x(i),y:y(p.value)};if(items.length<=15||i%10===0||i===items.length-1)s+=txt(x(i),208,p.short,'text-anchor="middle"');});
 return svg(s);
}
function distribution(m,ar){
 const n=m.scores.length,maxCount=Math.max(1,...m.bins);
 const ref=n>=5&&m.sd>0?Array.from({length:101},(_,i)=>n*10/(m.sd*Math.sqrt(2*Math.PI))*Math.exp(-.5*((i-m.mean)/m.sd)**2)):null;
 const max=Math.max(maxCount,...(ref||[])),y=v=>188-v/max*150,x=v=>38+v*3.62;
 let s='<path d="M38 20V188H400" fill="none" stroke="#9aa7b7"/>';
 for(let i=0;i<10;i++){const count=m.bins[i];s+=rect(x(i*10)+2,y(count),32,188-y(count),"#83a9e2");if(count)s+=txt(x(i*10+5),y(count)-5,count,'text-anchor="middle"');}
 for(let i=0;i<=100;i+=20)s+=txt(x(i),207,i+"%",'text-anchor="middle"');
 if(ref)s+='<polyline points="'+ref.map((v,i)=>x(i)+","+y(v)).join(" ")+'" fill="none" stroke="#c47d12" stroke-width="2.5" stroke-dasharray="5 3"/>';
 return {html:svg(s),reference:!!ref};
}
function dashboard(data,ar,deptName,exName){
 const m=metrics(data),b=(e,a)=>ar?a:e,wrap=(title,html,caption)=>'<section class="card ac-chart-card"><h3>'+esc(title)+'</h3>'+html+(caption?'<p class="q-ind">'+esc(caption)+'</p>':"")+'</section>';
 const pct=(a,n)=>n?100*a/n:0,d=distribution(m,ar);
 return '<p class="q-ind">'+esc(data.simulation?b("QA: fictional scores and decisions.","اختبار جودة: درجات وقرارات افتراضية."):b("Authorized live projects; unapproved outcomes remain pending.","المشروعات الفعلية المصرح بها؛ النتائج غير المعتمدة تظل معلقة."))+'</p>'+
 '<div class="kpis">'+[[m.jobs,b("Jobs","الوظائف")],[m.people,b("Candidates","المرشحون")],[m.completed,b("Fully assessed","تقييم مكتمل")],[m.mean===null?"—":m.mean.toFixed(1)+"%",b("Mean target attainment (complete only)","متوسط تحقيق المطلوب (المكتمل فقط)")]].map(([v,l])=>'<div class="kpi"><b>'+v+'</b><span>'+esc(l)+'</span></div>').join("")+'</div>'+
 '<div class="ac-dashboard-grid">'+
 wrap(b("Pie — readiness distribution","دائري — توزيع الجاهزية"),pie(m.status,ar),b("QA recommendations are illustrative; live readiness uses approved decisions only.","توصيات الاختبار افتراضية؛ الجاهزية الفعلية من القرارات المعتمدة فقط."))+
 wrap(b("Bar — competency attainment by department","أعمدة — تحقيق الكفاءات حسب الإدارة"),bars(m.groups.filter(x=>x.total).map(x=>({label:deptName(x.dept),value:pct(x.met,x.total)})),ar,true),b("Met / rated competency observations; not a ranking of departments.","المحققة ÷ الكفاءات المقيمة؛ ليست ترتيبًا للإدارات."))+
 wrap(b("Line — evidence coverage across jobs","خطي — تغطية الأدلة عبر الوظائف"),line(m.line),b("X-axis = job order, not time; not a performance trend.","المحور الأفقي ترتيب الوظائف وليس الزمن؛ ليس اتجاه أداء زمنيًا."))+
 wrap(b("Bell curve & observed histogram","المنحنى الجرسي والتوزيع الفعلي"),d.html,b("Completed assessments only; n="+m.scores.length+". "+(d.reference?"Dashed normal reference is illustrative, not fitted performance quotas.":"Normal reference unavailable (small or constant sample).")+" No forced distribution or cross-job ranking.","التقييمات المكتملة فقط؛ العدد "+m.scores.length+". "+(d.reference?"الخط المتقطع مرجع طبيعي توضيحي فقط وليس حصص أداء.":"لا يتاح المرجع الطبيعي لصغر العينة أو ثباتها.")+" لا توزيع إجباري ولا ترتيب بين الوظائف."))+
 wrap(b("Bar — most frequent development gaps","أعمدة — أكثر فجوات التطوير تكرارًا"),bars(m.gaps.slice(0,8).map(x=>({label:x.code,value:x.count})),ar,false),m.gaps.slice(0,8).map(x=>x.code+" "+(ar?x.ar:x.en)).join(" · "))+
 wrap(b("Bar — assessment method completion","أعمدة — اكتمال طرق التقييم"),bars(m.methods.filter(x=>x.expected).map(x=>({label:exName(x.id),value:pct(x.rated,x.expected)})),ar,true),b("Rated mapped slots / expected slots.","الخانات المقيمة ÷ الخانات المتوقعة."))+'</div>';
}
root.ACReportTools={gap,plan,metrics,dashboard,distribution};
})(typeof window!=="undefined"?window:globalThis);
