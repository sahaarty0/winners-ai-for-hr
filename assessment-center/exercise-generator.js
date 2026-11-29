/* Winners Assessment Center — deterministic job-specific exercise authoring, v2.2.
   No external AI calls or candidate data. Manager review is not psychometric validation. */
(function(root){
"use strict";
const ids=["cbi","inbox","case","role","group","pres","fact"];
const scope={
1:["Follow a defined procedure with guidance; escalate exceptions.","اتّبع إجراءً محددًا مع التوجيه وصعّد الاستثناءات."],
2:["Handle routine tasks independently within defined limits; escalate non-routine exceptions.","نفّذ المهام المعتادة باستقلالية ضمن حدود محددة وصعّد الاستثناءات."],
3:["Resolve non-routine work problems; justify choices and coordinate stakeholders.","حل مشكلات العمل غير المعتادة وبرّر الاختيارات ونسّق مع الأطراف المعنية."],
4:["Prioritize competing team or cross-functional demands; allocate resources within authority and track outcomes.","رتّب مطالب الفرق والإدارات المتعارضة ووزّع الموارد ضمن الصلاحية وتابع النتائج."],
5:["Make or recommend strategic trade-offs across units; assess systemic risks, governance and measurable outcomes.","اتخذ أو اقترح مفاضلات استراتيجية عبر الوحدات وقيّم المخاطر النظامية والحوكمة والنتائج القابلة للقياس."]};
const task={
cbi:["Describe a real past situation, your own responsibility, actions, outcome and learning. Ask neutral follow-up questions; do not coach.","صف موقفًا حقيقيًا سابقًا ومسؤوليتك وإجراءاتك والنتيجة والتعلم. اطرح أسئلة متابعة محايدة دون توجيه."],
inbox:["Prioritize the eight items, give a written response or escalation for each, identify conflicting dependencies, and explain the decision within the role's authority.","رتّب البنود الثمانية، واكتب ردًا أو تصعيدًا لكل بند، وحدد التعارضات وبرّر القرار ضمن صلاحيات الدور."],
case:["Use the case data to distinguish evidence from hypotheses, compare options, recommend actions and define an outcome measure relevant to this role.","استخدم بيانات الحالة لتمييز الأدلة من الفرضيات وقارن البدائل واقترح إجراءات ومقياس نتيجة مرتبطًا بالدور."],
role:["Conduct the meeting, uncover the underlying concern, respond within your authority and agree an actionable next step. The role-player follows the same script for everyone.","أدر الاجتماع واكشف القلق الحقيقي واستجب ضمن صلاحيتك واتفق على خطوة قابلة للتنفيذ. يلتزم الممثل بالنص نفسه للجميع."],
group:["As a group, agree a prioritized plan under the stated constraint. Each participant explains their contribution, trade-offs and objections without dominating.","اتفقوا كمجموعة على خطة مرتبة في ظل القيد المحدد. يوضح كل مشارك مساهمته والمفاضلات والاعتراضات دون هيمنة."],
pres:["Deliver a structured recommendation for the role's stakeholders: evidence, alternatives, risks, decision or escalation, and success measure. Answer follow-up questions.","قدّم توصية منظمة لأطراف الدور: الأدلة والبدائل والمخاطر والقرار أو التصعيد ومقياس النجاح. أجب عن أسئلة المتابعة."],
fact:["Ask neutral questions to identify missing facts, test competing explanations, separate root causes from symptoms and recommend a next step within authority.","اطرح أسئلة محايدة لتحديد الحقائق الناقصة واختبر التفسيرات المتعارضة وافصل الأسباب الجذرية عن الأعراض واقترح خطوة ضمن صلاحياتك."]};
const anchors=[
["Only basic observable behavior at level 1; substantial guidance required.","سلوك أساسي قابل للملاحظة عند المستوى 1 مع توجيه كبير."],
["Routine behavior at level 2 with limited support.","سلوك معتاد عند المستوى 2 مع دعم محدود."],
["Independent, consistent behavior at level 3 in non-routine work.","سلوك مستقل ومتسق عند المستوى 3 في عمل غير معتاد."],
["Advanced behavior at level 4, including complex coordination and justified trade-offs.","سلوك متقدم عند المستوى 4 يشمل تنسيقًا معقدًا ومفاضلات مبررة."],
["Strategic, sustained behavior at level 5 with wider impact and sound governance.","سلوك استراتيجي ومستدام عند المستوى 5 بأثر أوسع وحوكمة سليمة."]];
function questionSet(c,job,lang,context,base){
 const ar=lang==="ar", name=ar?c.ar:c.en, scopeText=scope[c.level][ar?1:0];
 const focus=context? (ar?" ضمن المسؤوليات التالية: "+context:" within these responsibilities: "+context):"";
 const q=(ar? "احكِ عن موقف حقيقي في دور مماثل لـ "+job+" أظهرت فيه "+name+"،"+focus+" وكيف تعاملت مع نطاق المسؤولية التالي: "+scopeText:"Describe a real example in a role comparable to "+job+" where you demonstrated "+name+focus+". Address this scope: "+scopeText);
 const probe=ar?"ما صلاحيتك الفعلية؟ ما البدائل؟ ماذا فعلت أنت؟ وما الدليل على النتيجة؟":"What authority did you actually have, what alternatives did you consider, what did you personally do, and what evidence shows the outcome?";
 const q2=ar?"صف موقفًا لم تحقق فيه النتيجة المطلوبة في "+name+". ماذا غيّرت وماذا تعلمت؟":"Describe a time you fell short in "+name+". What did you change and learn?";
 const q3=ar?"كيف تعاملت مع موقف معقد مرتبط بـ "+name+" في مسؤوليات مشابهة؟ وضّح النطاق والقيود والنتائج.":"How did you handle a complex situation involving "+name+" in comparable responsibilities? Explain scope, constraints and results.";
 return [q+" "+probe,q2+" "+probe,q3+" "+probe];
}
function build(id,input,lang,base){
 if(!ids.includes(id)||!input||!input.competencies.length)return null;
 const ar=lang==="ar",b=(en,a)=>ar?a:en,n=ar?1:0,job=input.job,context=input.context||"",level=Math.max(...input.competencies.map(c=>c.level)), S=(h,items)=>({h,items});
 const profile=[b("Role: ","الدور: ")+job,b("Exercise challenge (not a job grade): L","درجة تحدي التمرين (ليست درجة الوظيفة): L")+level,scope[level][n],b("Role context supplied by designer: ","سياق الوظيفة الذي أضافه المصمم: ")+(context||b("Not supplied — adapt and review the role-specific brief before use.","غير مضاف — خصّص تعليمات الدور وراجعها قبل الاستخدام."))];
 const targets=input.competencies.map(c=> (ar?c.ar:c.en)+" (L"+c.level+") — "+scope[c.level][n]);
 const expected=input.competencies.flatMap(c=>[(ar?c.ar:c.en)+" · L"+c.level,...c.indicators.map(i=>b("Observe: ","لاحظ: ")+(ar?i.ar||i.en:i.en||i.ar))]);
 const rubric=[b("Do not infer a rating from keywords or the required level. Record actual evidence. Use Not Observed when evidence is insufficient.","لا تستنتج الدرجة من الكلمات أو المستوى المطلوب. سجّل دليلًا فعليًا واستخدم لم تتم الملاحظة عند عدم كفاية الدليل."),...anchors.map((x,i)=>(i+1)+" — "+x[n]),b("These generic anchors support calibration; validate against the competency's full level-specific behavioral definitions before operational use.","هذه أوصاف عامة للمعايرة؛ تحقّق منها مقابل التعريفات السلوكية الكاملة لكل مستوى قبل الاستخدام التشغيلي.")];
 const sections=[S(b("Job-specific brief","موجز خاص بالوظيفة"),profile),S(b("Candidate task & expected output","تكليف المرشح والمخرج المتوقع"),[task[id][n],...targets])];
 if(id==="cbi")sections.push(S(b("Assessor interview questions — confidential","أسئلة المقيم — سرية"),input.competencies.flatMap(c=>[(ar?c.ar:c.en)+" · L"+c.level,...questionSet(c,job,lang,context)])));
 else if(base)sections.push(...base.sections);
 sections.push(S(b("Assessor evidence checklist — confidential","قائمة الأدلة للمقيم — سرية"),expected),S(b("Scoring rubric — assessor only","معايير الدرجات — للمقيم فقط"),rubric));
 return {time:base?.time||b("45 min","45 دقيقة"),sections};
}
root.WinnersExerciseGenerator={ids,build,questionSet};
})(typeof window!=="undefined"?window:globalThis);
