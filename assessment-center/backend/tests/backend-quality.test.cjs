/* Offline QA only. Fake Google identity and in-memory Google Sheets.
 * Run: node assessment-center/backend/tests/backend-quality.test.cjs
 * These tests do NOT verify Apps Script deployment or Google authorization.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.resolve(__dirname, '../Code.gs'), 'utf8');
const db = {};
const H = {
  Projects:['project_id','name','company','saved_at','data_1','data_2','data_3','data_4','data_5','revision','status','updated_by','updated_at'],
  Access:['code_sha256','role','name','status','created_at','email','scope','last_seen_at','idp'],
  Audit_Log:['timestamp','action','entity','entity_id','actor','notes','request_id','before_hash','after_hash','context'],
  Project_Access:['project_id','user_email','project_role','status','granted_by','granted_at','expires_at'],
  Assessor_Assignments:['project_id','candidate_id','exercise_id','assessor_id','assessor_email','status','assigned_by','assigned_at'],
  Observations:['observation_id','project_id','candidate_id','exercise_id','competency_code','assessor_id','assessor_email','evidence','status','recorded_at'],
  Ratings:['rating_id','project_id','candidate_id','exercise_id','competency_code','assessor_id','assessor_email','rating','observation_id','recorded_at'],
  Decisions:['decision_id','project_id','candidate_id','decision','ratings_json','reason','approved_by','approved_at','evidence_count','mapping_version','status'],
  Project_Versions:['version_id','project_id','revision','changed_at','changed_by','sha256','data_1','data_2','data_3','data_4','data_5'],
  Exercise_Competencies:['project_id','exercise_id','competency_code','approved','approved_by','updated_at'],
  Jobs:['job_id','job_title_en','job_title_ar','department','job_family','source','status','added_at','job_analysis_ref','validated_by','validated_at','version'],
  Job_Competencies:['job_id','competency_code','required_level','weight','source','status','approved_by','approved_at','version','job_analysis_ref'],
  Competencies:['competency_id','code','name_en','name_ar','definition_en','source','version','status','added_at','added_by'],
  Indicators:['indicator_id','competency_code','level','indicator_en','indicator_ar','indicator_ar_alt_draft','source','status','added_at','arabic_review_status'],
  Questions:['question_id','competency_code','level','question_type','question_ar','question_en','positive_indicators','negative_indicators','source','status'],
  Training_Resources:['resource_id','competency_code','kind','text_en','text_ar','source','status','added_at'],
  System_Config:['key','value','status','owner','notes'],
  Indicator_Plans:['project_id','exercise_id','competency_code','indicator_key','indicator_id','indicator_en','indicator_ar','status','selected_by','selected_at'],
  Job_Profile_Proposals:['proposal_id','project_id','job_title','department','source_name','source_kind','competency_code','competency_name','suggested_level','matched_terms','status','created_by','created_at']
};
H.Team_Access=['project_id','candidate_id','manager_email','view_mode','assessor_ids','status','granted_by','granted_at'];
H.Personality_Responses=['submission_id','kind','name','email','lang','item_count','answers_json','scores_json','pcts_json','norm','device_id','submitted_at'];
Object.entries(H).forEach(([name,h])=>db[name]=[h]);
db.Access.push(['','admin','Admin','active','','owner@example.test'],
  ['','assessor','Assessor 1','active','','a1@example.test'],
  ['','assessor','Assessor 2','active','','a2@example.test'],
  ['','viewer','Viewer','active','','v@example.test']);
db.Competencies.push(['COMP-001','CC01','Client Focus','التركيز على العميل','Example definition','demo','1','active']);
for(let l=1;l<=3;l++)for(let i=0;i<5;i++)db.Indicators.push([
  'CC01-L'+l+'-'+(i+1),'CC01',l,'Example observable behavior '+l+'-'+i,
  'مثال سلوك قابل للملاحظة '+l+'-'+i,'','mock','active','','PENDING_SME_REVIEW'
]);
function sheet(name) {
  return {
    getDataRange(){return {getValues:()=>db[name].map(r=>[...r])};},
    appendRow(values){db[name].push([...values]);},
    getMaxColumns(){return 26;},insertColumnsAfter(){},setFrozenRows(){},
    getRange(row,col){
      return {
        setValue(value){db[name][row-1][col-1]=value;},
        setValues(matrix){matrix.forEach((values,i)=>values.forEach((value,j)=>{db[name][row+i-1][col+j-1]=value;}));}
      };
    }
  };
}
const ids={admin:'admin-'.repeat(18),a1:'a1-'.repeat(40),a2:'a2-'.repeat(40),viewer:'viewer-'.repeat(16)};
const emails={ [ids.admin]:'owner@example.test',[ids.a1]:'a1@example.test',[ids.a2]:'a2@example.test',[ids.viewer]:'v@example.test'};
let uuid=0;
const crypto = require('node:crypto');
const memCache = {};
const ctx={
  SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>db[n]?sheet(n):null,insertSheet:n=>{db[n]=[H[n]||[]];return sheet(n);}})},
  Utilities:{DigestAlgorithm:{SHA_256:'SHA_256'},Charset:{UTF_8:'UTF_8'},computeDigest:(_,s)=>Array.from(crypto.createHash('sha256').update(String(s)).digest()),getUuid:()=>('mock-'+(++uuid))},
  CacheService:{getScriptCache:()=>({get:k=>memCache[k]??null,put:(k,v)=>{memCache[k]=String(v);},remove:k=>{delete memCache[k];}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'test-client.apps.googleusercontent.com'})},
  UrlFetchApp:{fetch:url=>{const email=emails[decodeURIComponent(url.split('id_token=')[1]||'')];return {
    getResponseCode:()=>email?200:400,getContentText:()=>JSON.stringify({email,aud:'test-client.apps.googleusercontent.com',iss:'https://accounts.google.com',email_verified:true,exp:Math.floor(Date.now()/1000)+3600})
  };}},
  MailApp:{sendEmail:m=>{(ctx.__mail=ctx.__mail||[]).push(m);}},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  ContentService:{MimeType:{JSON:'application/json'},createTextOutput:text=>({text,setMimeType(){return this;}})}
};
vm.createContext(ctx); vm.runInContext(source,ctx);
const call=(user,action,rest={})=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({action,id_token:ids[user],...rest})}}).text);
let total=0;
function check(name,run){total++;try{run();console.log('PASS '+name);}catch(e){console.error('FAIL '+name+': '+e.message);process.exitCode=1;}}
check('Old shared code cannot log in',()=>assert.equal(JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({action:'ping',code:'legacy-code'})}}).text).error,'login_required'));
check('Viewer cannot write',()=>assert.equal(call('viewer','set',{id:'p1',data:'{}'}).error,'read_only'));
check('Approved catalog can be read',()=>assert.equal(call('admin','catalog').competencies.length,1));
const snapshot={company:'TEST',dept:'hr',title:'HR Manager',required:{CC01:3},candidates:[{id:'c1',name:'Demo Person'}],
 assessors:[{id:'a1',email:'a1@example.test'},{id:'a2',email:'a2@example.test'}],
 selComps:['CC01'],selEx:['cbi','role','case'],matrix:{'cbi|CC01':true,'role|CC01':true},
 sched:{'c1|cbi':'a1','c1|role':'a2','c1|case':'a2'},
 checks:{purpose:true,job:true,train:true,indep:true,consent:true,access:true,fair:true,data:true},
 ratings:{'c1|cbi|CC01|a1':5},notes:{fake:'not valid'},final:{'c1|CC01':5}};
check('Admin saves a versioned project',()=>assert.equal(call('admin','set',{id:'p1',name:'Demo',data:JSON.stringify(snapshot),expectedVersion:0}).revision,1));
check('Four selected indicators are saved per exercise',()=>assert.equal(db.Indicator_Plans.filter(r=>r[7]==='active').length,8));
check('Unverified browser scores are discarded',()=>assert.equal(Object.keys(JSON.parse(call('admin','get',{id:'p1'}).item.data).ratings).length,0));
check('Stale project versions are rejected',()=>assert.equal(call('admin','set',{id:'p1',name:'Demo',data:JSON.stringify(snapshot),expectedVersion:0}).error,'conflict_reload_project'));
check('Assessor only gets their assignment',()=>assert.equal(call('a1','assigned').assignments.length,1));
check('Assessor only receives 4 planned indicators',()=>{
  const ass=call('a1','assigned');assert.equal(ass.assignments[0].indicator_sets.CC01.length,4);
});
const tooMany={...snapshot,selComps:['CC01','CC02','CC03','CC04','CC05','FC01','FC02','FC03','FC04']};
check('More than 8 competencies allowed if exercises remain manageable',()=>assert.equal(
  call('admin','set',{id:'extended',name:'Extended scope',data:JSON.stringify(tooMany)}).ok,true));
const custom={code:'XC001',en:'Stakeholder Engagement',ar:'التعامل مع الأطراف المعنية',level:3,
  indicators:['Identifies key stakeholders and clarifies their needs clearly',
              'Documents agreed expectations and follows up on commitments',
              'Resolves conflicting requests with evidence and a neutral discussion']};
const customProject={...snapshot,selComps:['XC001'],required:{XC001:3},
  matrix:{'cbi|XC001':true,'role|XC001':true},
  customCompetencies:[custom],
  jobProposal:{applied:true,kind:'JA',sourceName:'role-analysis.txt',
    mappings:[{code:'XC001',name:'Stakeholder Engagement',level:3,hits:['stakeholders'],reason:'Draft review'}]}};
check('Custom competency and its three indicators save successfully',()=>assert.equal(
  call('admin','set',{id:'custom-project',name:'Custom scope',data:JSON.stringify(customProject)}).ok,true));
check('Custom indicator records appear in backend ledger',()=>assert.equal(
  db.Indicator_Plans.filter(r=>r[0]==='custom-project'&&r[7]==='active').length,6));
check('Job analysis suggestions remain DRAFT in audit ledger',()=>assert.equal(
  db.Job_Profile_Proposals.filter(r=>r[1]==='custom-project'&&r[10]==='DRAFT').length,1));
check('Empty custom behavior wording rejected',()=>assert.equal(
  call('admin','set',{id:'bad-custom',name:'Bad',data:JSON.stringify({...customProject,
    customCompetencies:[{...custom,indicators:['short','short2','short3']}]})}).error,'invalid_custom_indicators'));
const planTooShort={...snapshot,indicatorPlan:{'cbi|CC01':['3:0','3:1']}};
check('Under 3 indicators rejected by backend',()=>assert.equal(
  call('admin','set',{id:'bad-short',name:'Bad',data:JSON.stringify(planTooShort)}).error,'indicators_per_competency_out_of_range'));
const planTooLong={...snapshot,indicatorPlan:{'cbi|CC01':['3:0','3:1','3:2','3:3','3:4','2:0']}};
check('More than 5 indicators rejected by backend',()=>assert.equal(
  call('admin','set',{id:'bad-long',name:'Bad',data:JSON.stringify(planTooLong)}).error,'indicators_per_competency_out_of_range'));
const planUnknown={...snapshot,indicatorPlan:{'cbi|CC01':['3:0','3:1','3:2','9:0']}};
check('Unknown indicator ID rejected by backend',()=>assert.equal(
  call('admin','set',{id:'bad-code',name:'Bad',data:JSON.stringify(planUnknown)}).error,'invalid_indicator_selection'));
check('Assessor cannot read full project',()=>assert.equal(call('a1','get',{id:'p1'}).error,'access_denied'));
check('Assessor cannot rate unassigned exercise',()=>assert.equal(call('a2','submitRating',{project_id:'p1',candidate_id:'c1',exercise_id:'cbi',competency_code:'CC01',rating:3,evidence:'A detailed and concrete observed behavioral action with context.'}).error,'not_assigned'));
const verdict={project_id:'p1',candidate_id:'c1',decision:'Development',reason:'A documented and independently reviewed decision based on evidence.',finalRatings:{CC01:3}};
check('Decision blocked without job analysis',()=>assert.equal(call('admin','finalize',verdict).error,'job_mapping_missing'));
db.Jobs.push(['J1','HR Manager','','hr','','demo','approved','','approved-document-ref','','','1']);
db.Job_Competencies.push(['J1','CC01',2,1,'demo','approved','SME','','1','approved-document-ref']);
check('Approved job mapping must match required competency level',()=>assert.equal(call('admin','finalize',verdict).error,'job_competency_level_unapproved'));
db.Job_Competencies[1][2]=3;
check('Decision blocked without observed evidence',()=>assert.equal(call('admin','finalize',verdict).error,'evidence_incomplete'));
const observation='Observed specific actions by the candidate and a clear concrete outcome, written independently.';
check('Assessor one submits evidence',()=>assert.equal(call('a1','submitRating',{project_id:'p1',candidate_id:'c1',exercise_id:'cbi',competency_code:'CC01',rating:3,evidence:observation}).ok,true));
check('Assessor two submits evidence',()=>assert.equal(call('a2','submitRating',{project_id:'p1',candidate_id:'c1',exercise_id:'role',competency_code:'CC01',rating:4,evidence:observation}).ok,true));
check('Human-approved decision is saved',()=>assert.equal(call('admin','finalize',verdict).ok,true));
check('Approved decision is returned with source-controlled scores',()=>{const r=call('admin','get',{id:'p1'});assert.equal(r.item.decisions.c1.decision,'Development');assert.equal(Object.keys(JSON.parse(r.item.data).ratings).length,2);assert.equal(JSON.parse(r.item.data).final['c1|CC01'],3);});
check('Duplicate final approval is rejected',()=>assert.equal(call('admin','finalize',verdict).error,'already_finalized'));
check('Ratings are locked after final approval',()=>assert.equal(call('a1','submitRating',{project_id:'p1',candidate_id:'c1',exercise_id:'cbi',competency_code:'CC01',rating:4,evidence:observation}).error,'finalized_candidate_locked'));
check('Approved projects cannot be overwritten',()=>assert.equal(call('admin','set',{id:'p1',name:'Attempt',data:JSON.stringify(snapshot),expectedVersion:1}).error,'finalized_project_locked'));
check('Deleting a project archives rather than erases',()=>{assert.equal(call('admin','delete',{id:'p1'}).ok,true);assert.equal(db.Projects[1][10],'archived');});

const dynEx=['cbi','role','case'];
const dynBase={...snapshot,selEx:dynEx,matrix:Object.fromEntries(dynEx.map(e=>[e+'|CC01',true])),sched:{'c1|cbi':'a1','c1|role':'a2','c1|case':'a2'}};
const tinyPack={time:'30 minutes',sections:[{h:'Role brief',items:['Role']},{h:'Candidate task',items:['Task']},{h:'Evidence',items:['Evidence']},{h:'Rubric',items:['Rubric']}]};
const dynamic={version:1,job:dynBase.title,dept:dynBase.dept,context:'Role context',reviewed:false,packs:Object.fromEntries(dynEx.map(e=>[e,{en:tinyPack,ar:tinyPack}])),mapping:Object.fromEntries(dynEx.map(e=>[e,[{code:'CC01',level:3,keys:['3:0','3:1','3:2','3:3']}]]))};
const ds={...dynBase,exerciseDesign:dynamic};
check('Draft exercise packs are saved',()=>assert.equal(call('admin','set',{id:'dynamic',name:'Dynamic',data:JSON.stringify(ds)}).ok,true));
check('Draft packs cannot accept ratings',()=>assert.equal(call('a1','submitRating',{project_id:'dynamic',candidate_id:'c1',exercise_id:'cbi',competency_code:'CC01',rating:3,evidence:observation}).error,'exercise_review_required'));
check('Reviewed packs saved with six bilingual records',()=>{dynamic.reviewed=true;assert.equal(call('admin','set',{id:'dynamic',name:'Dynamic',data:JSON.stringify(ds),expectedVersion:1}).ok,true);assert.equal(db.Exercise_Packs.filter(r=>r[0]==='dynamic'&&r[6]==='REVIEWED').length,6);});
check('Assessor receives reviewed saved pack',()=>assert.equal(call('a1','assigned').assignments.find(a=>a.project_id==='dynamic').exercise_pack.en.time,'30 minutes'));
check('Dynamic design mismatch rejected',()=>{const bad=JSON.parse(JSON.stringify(ds));bad.exerciseDesign.mapping.cbi[0].level=5;assert.equal(call('admin','set',{id:'bad-dynamic',data:JSON.stringify(bad)}).error,'exercise_design_mapping_mismatch');});
check('Reviewed exercise accepts evidence',()=>assert.equal(call('a1','submitRating',{project_id:'dynamic',candidate_id:'c1',exercise_id:'cbi',competency_code:'CC01',rating:3,evidence:observation}).ok,true));
check('Exercise design locked after assessment',()=>{dynamic.context='Changed';assert.equal(call('admin','set',{id:'dynamic',name:'Dynamic',data:JSON.stringify(ds),expectedVersion:2}).error,'exercise_design_locked');});


check('Portfolio excludes assessors and respects viewer project access',()=>{
 assert.equal(call('a1','portfolio').error,'access_denied');assert.equal(call('viewer','portfolio').totalJobs,0);
 db.Project_Access.push(['dynamic','v@example.test','viewer','active','owner@example.test','']);
 assert.equal(call('viewer','portfolio').totalJobs,1);assert.equal(call('viewer','portfolio').projects[0].id,'dynamic');
});
check('Portfolio uses authenticated rating rows and never browser scores',()=>{
 const p=call('admin','portfolio').projects.find(x=>x.id==='dynamic');assert.ok(p);assert.equal(p.candidates[0].rows[0].actual,3);assert.equal(p.candidates[0].decision,'Pending');
});
check('Reject 21 candidates without modifying stored projects',()=>{
 const c=Array.from({length:21},(_,i)=>({id:'c'+i,name:'QA '+i}));
 assert.equal(call('admin','set',{id:'too-many',data:JSON.stringify({...snapshot,candidates:c})}).error,'candidate_limit_20');
});

check('V3 ten-job simulation through reviewed design, 120 ratings, calibration, weighted finalization and consolidated report',()=>{
 const q=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../qa/ten-job-report.json'),'utf8'));
 ids.a3='a3-'.repeat(40);emails[ids.a3]='a3@example.test';db.Access.push(['','assessor','Assessor 3','active','','a3@example.test']);
 for(const p of q.projects){
  const c=p.candidates[0],codes=c.rows.map(x=>x.code),exs=c.methods.map(x=>x.id),required=Object.fromEntries(c.rows.map(x=>[x.code,x.required])),matrix={};
  for(const x of c.rows){
   if(!db.Competencies.some(r=>r[1]===x.code))db.Competencies.push(['QA-'+x.code,x.code,x.en,x.ar,'QA definition','test','1','active']);
   for(let lv=1;lv<=5;lv++)if(!db.Indicators.some(r=>r[1]===x.code&&r[2]===lv))for(let k=0;k<5;k++)db.Indicators.push([x.code+'-L'+lv+'-'+(k+1),x.code,lv,'QA observable behavior '+lv+'-'+k,'QA behavior','','test','active','','review']);
   for(const ex of Object.keys(x.methods))matrix[ex+'|'+x.code]=true;
  }
  const sched=Object.fromEntries(c.evidence.map(e=>[c.id+'|'+e.id,e.assessor]));
  const o={...snapshot,title:p.job,dept:p.dept,company:'Synthetic QA',required,candidates:[{id:c.id,name:c.name}],assessors:['a1','a2','a3'].map(a=>({id:a,email:a+'@example.test'})),selComps:codes,selEx:exs,matrix,sched,ratings:{},notes:{},final:{}};
  const a=[1,2,3,4,5].map(n=>'Synthetic QA observable behavior L'+n),signature='QA-reviewed-'+p.id,sorted=codes.slice().sort(),sortedEx=exs.slice().sort(),pairs=sortedEx.flatMap(ex=>sorted.filter(code=>matrix[ex+'|'+code]).map(code=>ex+'|'+code));
  o.v=3;o.quality={version:1,weights:Object.fromEntries(codes.map((code,i)=>[code,Math.floor(100/codes.length)+(i<100%codes.length?1:0)])),critical:{},jobRef:'QA-only-analysis',scopeSignature:JSON.stringify([p.job,p.dept,sorted.map(code=>[code,required[code]])]),exerciseSignature:signature,policyReviewed:true,rubricReviewed:true,rubricRefs:Object.fromEntries(codes.map(code=>[code,a])),reviewSignature:JSON.stringify([sorted.map(code=>[code,required[code]]),sortedEx,pairs]),exerciseRubrics:Object.fromEntries(pairs.map(key=>[key,{en:a,ar:a}]))};
  const pack={time:'Synthetic test slot',sections:[{h:'For the candidate',items:['Synthetic prompt']},{h:'Materials',items:['Synthetic material']},{h:'Assessor key',items:['Synthetic evidence key']},{h:'Rubric',items:a}]};
  o.exerciseDesign={version:1,job:p.job,dept:p.dept,context:'Synthetic QA only',reviewed:true,signature,packs:Object.fromEntries(exs.map(ex=>[ex,{en:pack,ar:pack}])),mapping:Object.fromEntries(exs.map(ex=>[ex,codes.filter(code=>matrix[ex+'|'+code]).map(code=>({code,level:required[code],keys:[0,1,2,3].map(i=>required[code]+':'+i)}))]))};
  const save=call('admin','set',{id:p.id,name:p.job,data:JSON.stringify(o)});assert.equal(save.ok,true,JSON.stringify(save));
  for(const a of ['a1','a2','a3'])assert.equal(call('admin','qualityEvent',{project_id:p.id,kind:'calibration',status:'APPROVED',assessor_email:a+'@example.test',detail:'Synthetic QA reference comparison only',calibration_actual:[2,3,4,3,2],calibration_reference:[2,3,3,3,2]}).ok,true);
  const jobId='TEST-'+p.id;db.Jobs.push([jobId,p.job,p.jobAr,p.dept,'','test','approved','','QA-only-analysis','','','1']);
  for(const x of c.rows)db.Job_Competencies.push([jobId,x.code,x.required,1,'test','approved','QA reviewer','','1','QA-only-analysis']);
  for(const e of c.evidence)for(const rating of e.ratings)assert.equal(call(e.assessor,'submitRating',{project_id:p.id,candidate_id:c.id,exercise_id:e.id,competency_code:rating.code,rating:rating.rating,evidence:rating.evidence}).ok,true);
  const illustrative=c.decision.split('illustrative ')[1],finalRatings=Object.fromEntries(c.rows.map(x=>[x.code,x.actual]));
  assert.equal(call('admin','finalize',{project_id:p.id,candidate_id:c.id,decision:illustrative,reason:'Synthetic QA review decision in an isolated mock only.',finalRatings}).ok,true);
 }
 let offset=0,found=0;do{const page=call('admin','portfolio',{offset,limit:10});for(const p of page.projects.filter(p=>p.id.indexOf('QA-J')===0)){
  const want=q.projects.find(x=>x.id===p.id).candidates[0],actual=p.candidates[0];assert.equal(actual.status,'Approved');assert.equal(actual.complete,actual.expected);assert.equal(actual.quality.coverage,100);assert.ok(actual.quality.score>=1&&actual.quality.score<=5);
  for(const x of actual.rows){const y=want.rows.find(r=>r.code===x.code);assert.equal(x.actual,y.actual);assert.equal(x.gap,y.gap);}
  found++;
 }offset=page.nextOffset;}while(offset!==null);assert.equal(found,10);
});

check('V3 job policy rejects invalid reviewed weights',()=>{
 const o={...dynBase,v:3,quality:{version:1,weights:{CC01:99},critical:{},jobRef:'approved-document-ref',policyReviewed:true}};
 assert.equal(call('admin','set',{id:'qbad',data:JSON.stringify(o)}).error,'quality_policy_invalid');
});
const anchor=['L1 evidence','L2 evidence','L3 evidence','L4 evidence','L5 evidence'];
const qpack={time:'30 minutes',sections:[{h:'For the candidate',items:['Read this candidate task.']},{h:'Materials (fictional index data)',items:['Data available to candidate.']},{h:'Assessor key',items:['SECRET ANSWER']},{h:'Rubric',items:['SECRET RUBRIC']}]};
const qex=['cbi','role','case'],qmat=Object.fromEntries(qex.map(e=>[e+'|CC01',true]));
const qpolicy={version:1,weights:{CC01:100},critical:{CC01:3},jobRef:'approved-document-ref',scopeSignature:JSON.stringify(['HR Manager','hr',[['CC01',3]]]),exerciseSignature:'QA-reviewed-signature',policyReviewed:true,rubricReviewed:true,rubricRefs:{CC01:anchor},reviewSignature:JSON.stringify([[['CC01',3]],qex.slice().sort(),qex.slice().sort().map(e=>e+'|CC01')]),exerciseRubrics:Object.fromEntries(qex.map(e=>[e+'|CC01',{en:anchor,ar:anchor}]))};
const qobj={...dynBase,v:3,candidates:[{id:'c1',name:'QA Candidate',email:'candidate@example.test'}],matrix:qmat,quality:qpolicy,exerciseDesign:{...dynamic,context:'QA quality',signature:'QA-reviewed-signature',reviewed:true,packs:Object.fromEntries(qex.map(e=>[e,{en:qpack,ar:qpack}]))}};
ids.candidate='candidate-'.repeat(12);emails[ids.candidate]='candidate@example.test';db.Access.push(['','candidate','Candidate','active','','candidate@example.test']);
check('V3 reviewed policy and per-exercise rubrics persist',()=>assert.equal(call('admin','set',{id:'quality-v3',name:'V3',data:JSON.stringify(qobj)}).ok,true));
check('Candidate cannot access catalog or project, no tasks before release',()=>{
 assert.equal(call('candidate','catalog').error,'access_denied');assert.equal(call('candidate','get',{id:'quality-v3'}).error,'access_denied');assert.equal(call('candidate','candidateJobs').projects.find(p=>p.id==='quality-v3').exercises.length,0);
});
const ev=(kind,detail,rest={})=>call('admin','qualityEvent',{project_id:'quality-v3',kind,detail,...rest});
check('Release exposes candidate task and data, not confidential sections',()=>{
 assert.equal(ev('release','QA approved task release',{candidate_id:'c1',exercise_id:'case',status:'APPROVED'}).ok,true);
 const v=call('candidate','candidateJobs');const pack=v.projects.find(p=>p.id==='quality-v3').exercises[0].pack.en;assert.equal(pack.sections.length,2);assert.ok(!JSON.stringify(pack).includes('SECRET'));
});
check('Revocation hides release and prevents submission',()=>{
 assert.equal(ev('release','QA revocation of task access',{candidate_id:'c1',exercise_id:'case',status:'REVOKED'}).ok,true);
 assert.equal(call('candidate','candidateSubmit',{project_id:'quality-v3',candidate_id:'c1',exercise_id:'case',response:'A scripted response.'}).error,'submission_not_open');
});
check('Released candidate submits once; manager sees response; viewer without grant denied',()=>{
 assert.equal(ev('release','QA task release after review',{candidate_id:'c1',exercise_id:'case',status:'APPROVED'}).ok,true);
 const body={project_id:'quality-v3',candidate_id:'c1',exercise_id:'case',response:'A scripted candidate answer for quality assurance.'};
 assert.equal(call('candidate','candidateSubmit',body).ok,true);assert.equal(call('candidate','candidateSubmit',body).error,'submission_not_open');assert.equal(call('admin','qualityEvents',{project_id:'quality-v3'}).submissions.length,1);assert.equal(call('viewer','qualityEvents',{project_id:'quality-v3'}).error,'access_denied');
});
check('V3 assessor sees per-exercise BARS and evidence remains independently retrievable',()=>{
 const a=call('a1','assigned').assignments.find(a=>a.project_id==='quality-v3');assert.equal(a.exercise_rubrics.CC01.en.length,5);
 for(const [user,ex] of [['a1','cbi'],['a2','role'],['a2','case']])assert.equal(call(user,'submitRating',{project_id:'quality-v3',candidate_id:'c1',exercise_id:ex,competency_code:'CC01',rating:2,evidence:observation+' '+ex}).ok,true);
 const s=JSON.parse(call('admin','get',{id:'quality-v3'}).item.data);assert.equal(s.evidenceRecords.length,3);assert.ok(s.evidenceRecords.every(x=>x.observation_id&&x.competency_code));
});
const qdecision={...verdict,project_id:'quality-v3',decision:'Ready',finalRatings:{CC01:2}};
check('Finalization requires calibration of participating assessors',()=>assert.equal(call('admin','finalize',qdecision).error,'assessor_calibration_required'));
check('Calibration and unresolved conflict prevent Ready until conflict resolved',()=>{
 for(const e of ['a1@example.test','a2@example.test'])assert.equal(ev('calibration','QA reviewed practice calibration record',{assessor_email:e,status:'APPROVED',calibration_actual:[2,3,4,3,2],calibration_reference:[2,3,3,3,2]}).ok,true);
 assert.equal(ev('conflict','QA declared conflict pending review',{candidate_id:'c1',status:'OPEN'}).ok,true);
 assert.equal(call('admin','finalize',qdecision).error,'unresolved_conflict');
 assert.equal(ev('conflict','QA conflict reviewed and resolved',{candidate_id:'c1',status:'CLOSED'}).ok,true);
 assert.equal(call('admin','finalize',qdecision).error,'critical_competency_below_minimum');
});
check('Development decision approved with critical deficit, subsequent reassessment does not rewrite it',()=>{
 assert.equal(call('admin','finalize',{...qdecision,decision:'Development'}).ok,true);
 assert.equal(ev('idp_review','QA completed agreed development actions',{candidate_id:'c1',competency_code:'CC01',actual:2,status:'CLOSED'}).ok,true);
 assert.equal(ev('reassessment','QA independently observed target behavior',{candidate_id:'c1',competency_code:'CC01',actual:3,status:'APPROVED'}).ok,true);
 const s=JSON.parse(call('admin','get',{id:'quality-v3'}).item.data);assert.equal(s.final['c1|CC01'],2);
 const page=call('admin','portfolio',{offset:0,limit:10});const p=page.projects.find(x=>x.id==='quality-v3');assert.ok(p);assert.equal(p.candidates[0].quality.score,2);assert.equal(p.candidates[0].followup[0].reassessment.actual,3);
});

check('V3 second assessor assignment is independent and portfolio measures paired agreement',()=>{
 const obj={...qobj,candidates:[{id:'c1',name:'QA Pair'}],coSched:{'c1|cbi':'a2'}};
 assert.equal(call('admin','set',{id:'quality-pair',name:'Pair',data:JSON.stringify(obj)}).ok,true);
 assert.ok(call('a2','assigned').assignments.some(a=>a.project_id==='quality-pair'&&a.exercise_id==='cbi'));
 for(const [u,ex,v] of [['a1','cbi',2],['a2','cbi',3]])assert.equal(call(u,'submitRating',{project_id:'quality-pair',candidate_id:'c1',exercise_id:ex,competency_code:'CC01',rating:v,evidence:observation+' '+ex}).ok,true);
 const p=call('admin','portfolio',{offset:0,limit:10}).projects.find(x=>x.id==='quality-pair');assert.ok(p);assert.equal(p.agreement.pairs,1);assert.equal(p.agreement.exact,0);assert.equal(p.agreement.within1,1);assert.equal(p.agreement.cohorts.length,0);
});
check('Capacity 100 active projects with 20 candidates, paged report and job 101 rejected',()=>{
 db.Projects.slice(1).forEach(r=>r[10]='archived');
 const c=Array.from({length:20},(_,i)=>({id:'c'+i,name:'QA '+i}));
 const sched=Object.fromEntries(c.flatMap(x=>[[x.id+'|cbi','a1'],[x.id+'|role','a2'],[x.id+'|case','a1']]));
 const snap={...snapshot,candidates:c,sched};
 for(let i=0;i<100;i++)assert.equal(call('admin','set',{id:'capacity-'+i,name:'Capacity '+i,data:JSON.stringify(snap)}).ok,true);
 assert.equal(call('admin','list').items.length,100);
 assert.equal(call('admin','set',{id:'capacity-over',data:JSON.stringify(snap)}).error,'job_limit_100');
 let offset=0,n=0,people=0;
 do{const page=call('admin','portfolio',{offset,limit:10});assert.equal(page.totalJobs,100);n+=page.projects.length;people+=page.projects.reduce((s,p)=>s+p.candidates.length,0);offset=page.nextOffset;}while(offset!==null);
 assert.equal(n,100);assert.equal(people,2000);
});

// ---- self-registration + admin approval
ids.newbie='newbie-'.repeat(16);emails[ids.newbie]='newbie@example.test';
ids.evil='evil-'.repeat(20);emails[ids.evil]='evil@example.test';
check('Unknown Google user can sign in only to see state none',()=>{const r=call('newbie','ping');assert.equal(r.ok,true);assert.equal(r.role,'');assert.equal(r.state,'none');});
check('Unapproved user cannot read data',()=>{['catalog','list','assigned','accessList'].forEach(a=>assert.equal(call('newbie',a).error,'not_authorized'));});
check('Unapproved user cannot write or approve self',()=>{assert.equal(call('newbie','set',{id:'x',data:'{}'}).error,'not_authorized');assert.equal(call('newbie','accessDecide',{email:'newbie@example.test',decision:'approve',role:'admin'}).error,'not_authorized');});
check('User requests access and row is pending with no role',()=>{
  const r=call('newbie','requestAccess',{name:'  New <b>Tester</b>\n',note:'=HYPERLINK("x")'});assert.equal(r.state,'pending');
  const row=db.Access.filter(x=>x[5]==='newbie@example.test');assert.equal(row.length,1);assert.equal(row[0][3],'pending');assert.equal(row[0][1],'');assert.ok(!/[<>\n]/.test(row[0][2]));});
check('Pending user still gets no access and duplicate request does not add a row',()=>{
  assert.equal(call('newbie','ping').state,'pending');assert.equal(call('newbie','catalog').error,'not_authorized');
  call('newbie','requestAccess');assert.equal(db.Access.filter(x=>x[5]==='newbie@example.test').length,1);});
check('Non-admin cannot list or decide',()=>{
  assert.equal(call('viewer','accessList').error,'access_denied');assert.equal(call('a1','accessDecide',{email:'newbie@example.test',decision:'approve',role:'viewer'}).error,'access_denied');});
check('Admin sees pending request without secrets',()=>{
  const r=call('admin','accessList');const it=r.items.find(x=>x.email==='newbie@example.test');assert.equal(it.status,'pending');assert.ok(!('code_sha256' in it));});
check('Admin cannot grant admin, bad roles, or touch own/admin rows',()=>{
  assert.equal(call('admin','accessDecide',{email:'newbie@example.test',decision:'approve',role:'admin'}).error,'bad_request');
  assert.equal(call('admin','accessDecide',{email:'newbie@example.test',decision:'approve',role:'x'}).error,'bad_request');
  assert.equal(call('admin','accessDecide',{email:'owner@example.test',decision:'revoke'}).error,'access_denied');
  assert.equal(call('admin','accessDecide',{email:'ghost@example.test',decision:'approve',role:'viewer'}).error,'not_found');});
check('Admin approves as viewer, user can then read but not write',()=>{
  assert.equal(call('admin','accessDecide',{email:'newbie@example.test',decision:'approve',role:'viewer'}).status,'active');
  const r=call('newbie','ping');assert.equal(r.role,'viewer');assert.equal(call('newbie','catalog').ok!==false,true);assert.equal(call('newbie','set',{id:'p1',data:'{}'}).error,'read_only');});
check('Admin revokes and access stops; revoked user cannot re-request',()=>{
  assert.equal(call('admin','accessDecide',{email:'newbie@example.test',decision:'revoke'}).status,'revoked');
  assert.equal(call('newbie','catalog').error,'not_authorized');assert.equal(call('newbie','requestAccess').error,'access_denied');assert.equal(call('newbie','ping').state,'revoked');});
check('Rejected request stays rejected',()=>{
  call('evil','requestAccess',{name:'Evil'});assert.equal(call('admin','accessDecide',{email:'evil@example.test',decision:'reject'}).status,'rejected');
  assert.equal(call('evil','ping').state,'rejected');assert.equal(call('evil','list').error,'not_authorized');});
check('Approve/reject/request are audited',()=>{const a=db.Audit_Log.map(r=>r[1]);['access_requested','access_approve','access_revoke','access_reject'].forEach(x=>assert.ok(a.includes(x),x));});
check('Pending requests are capped',()=>{
  for(let i=0;i<100;i++){const k='bulk'+i;ids[k]=k.padEnd(90,'z');emails[ids[k]]=k+'@example.test';call(k,'requestAccess');}
  ids.over='over-'.repeat(20);emails[ids.over]='over@example.test';assert.equal(call('over','requestAccess').error,'too_many_requests');});

/* ---- Line manager (team results) ---- */
['mgr1','mgr2','mgr3'].forEach(k=>{ids[k]=k.padEnd(90,'m');emails[ids[k]]=k+'@example.test';db.Access.push(['','line_manager',k,'active','',k+'@example.test']);});
db.Projects.forEach(r=>{if(r[0]==='p1')r[10]='active';}); /* earlier tests archived p1; reactivate to test team access on its signed decision */
const team=(user)=>call(user,'team');
check('Line manager sees nothing before the admin assigns anyone',()=>assert.equal(team('mgr1').items.length,0));
check('Viewer and assessor cannot assign managers',()=>{
  assert.equal(call('viewer','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test']}).error,'read_only');
  assert.equal(call('a1','team').error,'access_denied');});
check('Admin assigns a direct manager (final result only)',()=>assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test'],view_mode:'final'}).ok,true));
check('Manager sees the approved decision, no assessor ratings',()=>{
  const it=team('mgr1').items;assert.equal(it.length,1);assert.equal(it[0].name,'Demo Person');
  assert.equal(it[0].final.decision,'Development');assert.equal(it[0].assessor_ratings,null);});
check('Manager without an assignment sees nobody',()=>assert.equal(team('mgr3').items.length,0));
check('Line manager is limited to the team action',()=>{
  ['list','catalog','teamSet','teamGet','finalize'].forEach(a=>assert.equal(call('mgr1',a,{project_id:'p1',candidate_id:'c1'}).error,'access_denied',a));});
check('View mode "all" shows every assessor rating without evidence text',()=>{
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test'],view_mode:'all'}).ok,true);
  const r=team('mgr1').items[0].assessor_ratings;assert.equal(r.length,2);
  assert.deepEqual(r.map(x=>x.rating).sort(),[3,4]);r.forEach(x=>assert.equal(Object.prototype.hasOwnProperty.call(x,'evidence'),false));});
check('View mode "selected" shows only the chosen assessors',()=>{
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test'],view_mode:'selected',assessor_ids:['a1']}).ok,true);
  const r=team('mgr1').items[0].assessor_ratings;assert.equal(r.length,1);assert.equal(r[0].rating,3);});
check('Invalid assessor, email or mode is rejected',()=>{
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test'],view_mode:'selected',assessor_ids:['ghost']}).error,'bad_request');
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['not-an-email'],view_mode:'final'}).error,'bad_request');
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test'],view_mode:'everything'}).error,'bad_request');
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'nobody',managers:['mgr1@example.test']}).error,'candidate_not_found');});
check('Manager\'s manager is assigned manually and sees the same person',()=>{
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr1@example.test','mgr2@example.test'],view_mode:'final'}).ok,true);
  assert.equal(team('mgr1').items.length,1);assert.equal(team('mgr2').items.length,1);});
check('Admin can read the assignments',()=>assert.equal(call('admin','teamGet',{project_id:'p1'}).items.length,2));
check('Admin pre-approves by email and sends invitation (admin only, validated)',()=>{
  assert.equal(call('viewer','accessInvite',{emails:'x@example.test',role:'viewer'}).error,'access_denied');
  assert.equal(call('admin','accessInvite',{emails:'bad',role:'viewer'}).error,'bad_request');
  assert.equal(call('admin','accessInvite',{emails:'x@example.test',role:'admin'}).error,'bad_request');
  const r=call('admin','accessInvite',{emails:'inv1@example.test, inv2@example.test;owner@example.test',role:'assessor',lang:'ar'});
  assert.equal(r.results.length,3);assert.equal(r.results[0].status,'active');assert.equal(r.results[0].mailed,true);assert.equal(r.results[2].status,'skipped');
  assert.equal((ctx.__mail||[]).length,2);assert.ok(ctx.__mail[0].body.includes('https://sahaarty0.github.io/'));
  const l=call('admin','accessList').items.find(x=>x.email==='inv1@example.test');assert.equal(l.status,'active');assert.equal(l.role,'assessor');
  const r2=call('admin','accessInvite',{email:'inv3@example.test',role:'viewer',send:false});assert.equal(r2.results[0].mailed,false);assert.equal((ctx.__mail||[]).length,2);
  assert.ok(db.Audit_Log.map(x=>x[1]).includes('access_invite'));});
check('Public email-only request: grants nothing, validated, deduped, enumeration-safe, token-scoped status',()=>{
  const pub=(a,r)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({action:a,...r})}}).text);
  assert.equal(pub('requestAccessPublic',{email:'bad'}).error,'bad_request');
  // Without matching status_token, arbitrary email status cannot be enumerated
  assert.equal(pub('accessStatus',{email:'pub1@example.test'}).state,'unknown');
  assert.equal(pub('accessStatus',{email:'owner@example.test'}).state,'unknown');
  db.Access.forEach((r,i)=>{if(i>0&&String(r[3])==='pending')r[3]='rejected';});
  const r1=pub('requestAccessPublic',{email:'Pub1@Example.test',name:'<b>P</b>'});
  assert.equal(r1.state,'pending');assert.ok(r1.status_token);
  assert.equal(pub('requestAccessPublic',{email:'pub1@example.test'}).state,'pending');
  assert.equal(db.Access.filter(r=>String(r[5]).toLowerCase()==='pub1@example.test').length,1);
  // Mismatched token cannot probe another email
  assert.equal(pub('accessStatus',{email:'owner@example.test',status_token:r1.status_token}).state,'unknown');
  // Matching token sees real state progression
  assert.equal(pub('accessStatus',{email:'pub1@example.test',status_token:r1.status_token}).state,'pending');
  assert.equal(call('admin','accessDecide',{email:'pub1@example.test',decision:'approve',role:'viewer'}).status,'active');
  assert.equal(pub('accessStatus',{email:'pub1@example.test',status_token:r1.status_token}).state,'active');
  // Uniform response hides whether owner@example.test already exists
  assert.equal(pub('requestAccessPublic',{email:'owner@example.test'}).state,'pending');
  assert.ok(!JSON.stringify(call('admin','accessList')).includes('<b>'));
  // Per-email rate limit blocks repeated spam (>2 / 10m)
  assert.equal(pub('requestAccessPublic',{email:'pub1@example.test'}).error,'too_many_requests');
  // Honeypot silently ignored without adding a row
  const before=db.Access.length;
  assert.equal(pub('requestAccessPublic',{email:'bot@example.test',hp:'spam'}).state,'pending');
  assert.equal(db.Access.length,before);
});
check('Public personality endpoints validate, deduplicate, audit, and align with SUBMIT_AT=50',()=>{
  const pub=(a,r)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({action:a,...r})}}).text);
  const ans50=Array(50).fill(4), ans20=Array(20).fill(3);
  assert.equal(pub('submitPersonalityPublic',{name:'Al',email:'bad',answers:ans50}).error,'bad_request');
  assert.equal(pub('submitPersonalityPublic',{name:'Ali',email:'ali@example.test',answers:ans20}).error,'bad_request');
  assert.equal(pub('submitPersonalityPublic',{name:'Ali',email:'ali@example.test',answers:Array(50).fill(9)}).error,'bad_request');
  assert.equal(pub('submitPersonalityPublic',{name:'Ali',email:'ali@example.test',answers:ans50,hp:'bot'}).ignored,true);
  const ok50=pub('submitPersonalityPublic',{name:'=Ali',email:'ali@example.test',lang:'ar',answers:ans50,scores:{E:4},pcts:{E:75},norm:'osp',ua:'dev1234567890123456'});
  assert.equal(ok50.ok,true);assert.ok(ok50.submission_id);
  assert.equal(db.Personality_Responses.length,2);
  assert.equal(db.Personality_Responses[1][2],"'=Ali"); // formula-safe
  assert.equal(pub('submitPersonalityPublic',{name:'Ali',email:'ali@example.test',answers:ans50}).duplicate,true);
  assert.equal(pub('submitPersonalityFreePublic',{name:'Sara',email:'sara@example.test',answers:ans20}).ok,true);
  assert.ok(db.Audit_Log.map(r=>r[1]).includes('personality_submitted'));
  const pSrc=fs.readFileSync(path.resolve(__dirname,'../../personality.js'),'utf8');
  assert.ok(/var SUBMIT_AT = 50;/.test(pSrc),'SUBMIT_AT must equal 50');
  assert.ok(/INFLIGHT\[key\] = 1;/.test(pSrc),'INFLIGHT must guard pending fetch');
});
check('Removing a manager revokes access',()=>{
  assert.equal(call('admin','teamSet',{project_id:'p1',candidate_id:'c1',managers:['mgr2@example.test'],view_mode:'final'}).ok,true);
  assert.equal(team('mgr1').items.length,0);assert.equal(team('mgr2').items.length,1);});
check('Team assignment and reads are audited',()=>{const a=db.Audit_Log.map(r=>r[1]);assert.ok(a.includes('team_set'));assert.ok(a.includes('team_read'));});
check('Backend URL is pinned to AC_DEF_URL and pdf.js uses 4.10.38 with SRI and isEvalSupported:false',()=>{
  const html=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');
  assert.ok(html.includes('const acValidBackendUrl = u => String(u || "").trim() === AC_DEF_URL;'));
  assert.ok(html.includes('Content-Security-Policy'));
  assert.ok(!html.includes('${c.code}</td>'));
  assert.ok(!html.includes('data-cell="${e.id}|${c.code}"'));
  const jd=fs.readFileSync(path.resolve(__dirname,'../../job-document.js'),'utf8');
  assert.ok(!jd.includes('3.11.174'));
  assert.ok(jd.includes('pdf.js/4.10.38/pdf.min.mjs'));
  assert.ok(jd.includes('pdf.js/4.10.38/pdf.worker.min.mjs'));
  assert.ok(jd.includes('isEvalSupported:false'));
  assert.ok(jd.includes('SRI_MAMMOTH')&&jd.includes('SRI_PDFJS')&&jd.includes('SRI_PDFJS_WORKER'));
});
check('Chunk budget, candidateJobs_ allowlist, parseJson_, and tokeninfo caching work',()=>{
  assert.equal(ctx.CHUNK,48000);
  assert.equal(ctx.parseJson_('{bad',null),null);
  assert.equal(JSON.stringify(ctx.parseJson_('{"a":1}',null)),'{"a":1}');
  const bg=fs.readFileSync(path.resolve(__dirname,'../Code.gs'),'utf8');
  assert.ok(bg.includes("'Job-specific brief'")&&bg.includes("'Candidate task & expected output'"));
  assert.ok(bg.includes("'موجز خاص بالوظيفة'")&&bg.includes("'تكليف المرشح والمخرج المتوقع'"));
  assert.ok(!bg.includes("'Assessor interview questions — confidential'"));
  assert.ok(bg.includes('exercise_design_too_large'));
  assert.ok(bg.includes("var tokKey='actok_'+hash_"));
});
check('groupSize partitions cohorts and job-document negation preserves qualified hits',()=>{
  const w={};new Function('window',fs.readFileSync(path.resolve(__dirname,'../../assessment-quality.js'),'utf8'))(w);
  const cands=Array.from({length:20},(_,i)=>({id:'c'+i})),exs=[{id:'group',min:45}],asgn=Object.fromEntries(cands.map((c,i)=>[c.id+'|group','a'+i%5]));
  const s4=w.ACQuality.schedule(cands,exs,asgn,5,540,4);
  assert.equal(s4.sessions.length,5); // 20 / 4 = 5 groups
  const s6=w.ACQuality.schedule(cands,exs,asgn,5,540,6);
  assert.equal(s6.sessions.length,4); // ceil(20/6) = 4 groups
  const jw={};new Function('window',fs.readFileSync(path.resolve(__dirname,'../../job-document.js'),'utf8'))(jw);
  const comps=[{code:'FC01',en:'Commercial',ar:'تجاري'}];
  const kept=jw.AssessmentJobTools.analyze('Responsibilities: Without compromising accuracy, manage the annual budget and forecast profit targets across business units.',comps,{},[],'Finance Lead');
  const skipped=jw.AssessmentJobTools.analyze('Responsibilities: This coordinator position does not manage the budget and has no budget authority in the current structure.',comps,{},[],'Coordinator');
  assert.ok(kept.mappings.some(x=>x.code==='FC01'),'Expected FC01 to be preserved on "Without compromising accuracy, manage the annual budget"');
  assert.equal(skipped.mappings.filter(x=>x.code==='FC01').length,0,'Expected FC01 to be skipped when negated');
});
console.log('Assessment Center backend mock checks completed: '+total+' tests.');
