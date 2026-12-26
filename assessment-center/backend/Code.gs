/**
 * Winners Assessment Center - Google Workspace Backend v2 (2026-11-29)
 * SECURITY: deploy only after configuring Script Property ASSESSMENT_GOOGLE_CLIENT_ID.
 * The Google ID token is verified by Google for every request. Legacy access codes are disabled.
 * Existing Projects, Competencies, Indicators, Questions and Training Resources are preserved.
 * Source code in GitHub is not automatically deployed to the bound Apps Script project.
 */
var AC_VERSION = '3.4.1';
var AC_MAX_JOBS=100, AC_MAX_CANDIDATES=20;
var CHUNK = 48000, MAXCH = 5;
var AC_HEADERS = {
  'Quality_Events':['event_id','project_id','revision','kind','candidate_id','exercise_id','competency_code','assessor_email','actual','detail','status','actor','recorded_at'],
  'Candidate_Submissions':['submission_id','project_id','candidate_id','exercise_id','email','response','submitted_at'],
  'Projects':['project_id','name','company','saved_at','data_1','data_2','data_3','data_4','data_5','revision','status','updated_by','updated_at'],
  'Access':['code_sha256','role','name','status','created_at','email','scope','last_seen_at','idp'],
  'Audit_Log':['timestamp','action','entity','entity_id','actor','notes','request_id','before_hash','after_hash','context'],
  'Project_Access':['project_id','user_email','project_role','status','granted_by','granted_at','expires_at'],
  'Assessor_Assignments':['project_id','candidate_id','exercise_id','assessor_id','assessor_email','status','assigned_by','assigned_at'],
  'Observations':['observation_id','project_id','candidate_id','exercise_id','competency_code','assessor_id','assessor_email','evidence','status','recorded_at'],
  'Ratings':['rating_id','project_id','candidate_id','exercise_id','competency_code','assessor_id','assessor_email','rating','observation_id','recorded_at'],
  'Decisions':['decision_id','project_id','candidate_id','decision','ratings_json','reason','approved_by','approved_at','evidence_count','mapping_version','status'],
  'Project_Versions':['version_id','project_id','revision','changed_at','changed_by','sha256','data_1','data_2','data_3','data_4','data_5'],
  'Exercise_Competencies':['project_id','exercise_id','competency_code','approved','approved_by','updated_at'],
  'Validation_Results':['test_id','stage','test_name','expected_result','observed_result','status','tested_by','tested_at'],
  'System_Config':['key','value','status','owner','notes'],
  'Assessor_Calibration':['session_id','assessor_email','training_date','exercise','agreement_metric','result','reviewed_by','status'],
  'Indicator_Plans':['project_id','exercise_id','competency_code','indicator_key','indicator_id','indicator_en','indicator_ar','status','selected_by','selected_at'],
  'Exercise_Packs':['project_id','revision','exercise_id','language','pack_json','mapping_json','status','reviewed_by','saved_at','generator_version'],
  'Team_Access':['project_id','candidate_id','manager_email','view_mode','assessor_ids','status','granted_by','granted_at'],
  'Job_Profile_Proposals':['proposal_id','project_id','job_title','department','source_name','source_kind','competency_code','competency_name','suggested_level','matched_terms','status','created_by','created_at'],
  'Personality_Responses':['Timestamp','Name','Email','Lang','E','A','C','ES','O','PctE','PctA','PctC','PctES','PctO','Norm','Norm4','AnswersJson','IpHash','UaHash'],
  'Personality_Free':['Timestamp','Name','Email','Lang','E','A','C','ES','O','PctE','PctA','PctC','PctES','PctO','Norm4','AnswersJson','UaHash']
};
function sheet_(name) {
  var ss=SpreadsheetApp.getActiveSpreadsheet(), sh=ss.getSheetByName(name);
  if (!sh) {
    if (!AC_HEADERS[name]) throw new Error('unknown_sheet');
    sh=ss.insertSheet(name); sh.getRange(1,1,1,AC_HEADERS[name].length).setValues([AC_HEADERS[name]]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function setup() {
  Object.keys(AC_HEADERS).forEach(function(name) {
    var sh=sheet_(name), headers=AC_HEADERS[name];
    if (sh.getMaxColumns()<headers.length) sh.insertColumnsAfter(sh.getMaxColumns(),headers.length-sh.getMaxColumns());
    sh.getRange(1,1,1,headers.length).setValues([headers]);
  });
  Logger.log('Backend schema ready. Set ASSESSMENT_GOOGLE_CLIENT_ID Script Property and provision Access.email.');
}
function safe_(value) {
  if (value===null||value===undefined) return '';
  if (typeof value==='number'||typeof value==='boolean'||Object.prototype.toString.call(value)==='[object Date]') return value;
  var s=String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'"+s : s;
}
function rows_(name) {
  var values=sheet_(name).getDataRange().getValues(), head=values[0]||[];
  return values.slice(1).map(function(v,i) {
    var item={_row:i+2};
    head.forEach(function(h,k){item[h]=v[k]===undefined?'':v[k];});
    return item;
  }).filter(function(x){return Object.keys(x).some(function(k){return k!=='_row'&&String(x[k]).trim()!=='';});});
}
function append_(name,fields) {
  var sh=sheet_(name), headers=AC_HEADERS[name];
  if (!headers) throw new Error('unsupported_table');
  sh.appendRow(headers.map(function(h){return safe_(fields[h]);}));
}
function now_(){return new Date().toISOString();}
function hash_(v) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(v),Utilities.Charset.UTF_8)
    .map(function(b){return ('0'+(b&255).toString(16)).slice(-2);}).join('');
}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function fail_(error){return {ok:false,error:error};}
function cleanId_(v){return /^[a-zA-Z0-9_-]{1,90}$/.test(String(v||''))?String(v):null;}
function validMail_(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v||''));}
function getConfig_(key,defaultVal) {
  var row=rows_('System_Config').filter(function(x){return x.key===key;})[0];
  return row ? String(row.value) : defaultVal;
}
function parseJson_(raw,fallback){try{return JSON.parse(raw);}catch(_){return fallback;}}
function auth_(token,soft) {
  var clientId=PropertiesService.getScriptProperties().getProperty('ASSESSMENT_GOOGLE_CLIENT_ID');
  if (!clientId) throw new Error('google_login_not_configured');
  if (!token||String(token).length<80||String(token).length>12000) throw new Error('login_required');
  var tokKey='actok_'+hash_(String(token)).slice(0,32),cache=null,p=null;
  try{cache=CacheService.getScriptCache();var hit=cache&&cache.get(tokKey);if(hit)p=parseJson_(hit,null);}catch(_){}
  if (!p) {
    var response=UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(token),{muteHttpExceptions:true});
    if (response.getResponseCode()!==200) throw new Error('invalid_login');
    p=parseJson_(response.getContentText(),null);
    if (!p) throw new Error('invalid_login');
    var expSec=Math.floor((Number(p.exp)*1000-Date.now())/1000)-10;
    if (cache&&expSec>=15&&String(p.aud)===String(clientId)&&(p.email_verified===true||p.email_verified==='true')) {
      try{cache.put(tokKey,JSON.stringify({iss:p.iss,aud:p.aud,email:p.email,email_verified:p.email_verified,exp:p.exp}),Math.min(300,expSec));}catch(_){}
    }
  }
  var email=String(p.email||'').trim().toLowerCase();
  var issuer=p.iss==='accounts.google.com'||p.iss==='https://accounts.google.com';
  var verified=p.email_verified===true||p.email_verified==='true';
  if (!issuer||String(p.aud)!==String(clientId)||!verified||Number(p.exp)*1000<Date.now()||!validMail_(email)) throw new Error('invalid_login');
  var mine=rows_('Access').filter(function(r){return String(r.email||'').trim().toLowerCase()===email;});
  var person=mine.filter(function(r){
    return String(r.status||'').toLowerCase()==='active' && ['admin','manager','assessor','viewer','candidate','line_manager'].indexOf(String(r.role||''))>=0;
  })[0];
  if (person) return {email:email,role:String(person.role),name:String(person.name||email),state:'active'};
  if (!soft) throw new Error('not_authorized');
  var last=mine.length?String(mine[mine.length-1].status||'').toLowerCase():'';
  var state=!mine.length?'none':(last==='pending'?'pending':(last==='rejected'?'rejected':'revoked'));
  return {email:email,role:'',name:String(p.name||email).slice(0,80),state:state};
}
var AC_REQUESTABLE_ROLES = ['manager','assessor','viewer','candidate','line_manager'];
var AC_MAX_PENDING = 100;
var AC_MAX_PUBLIC_REQ_10M = 15;
function cleanText_(v,n){return String(v||'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);}
function pubCache_(){try{return CacheService.getScriptCache();}catch(_){return null;}}
function pubHash_(v){return hash_(String(v||''));}
function pubRateOk_(key,limit,ttl){
  var c=pubCache_();if(!c)return true;
  var cur=Number(c.get(key)||0);if(cur>=limit)return false;
  c.put(key,String(cur+1),ttl);return true;
}
function pubStatusToken_(email){
  var tok=Utilities.getUuid()+Utilities.getUuid().slice(0,8);
  var c=pubCache_();if(c)c.put('st_'+pubHash_(email+'|'+tok).slice(0,32),'1',3600);
  return tok;
}
// Public (no Google token): enumeration-safe, rate-limited email-only access request. It grants nothing.
function requestAccessPublic_(b) {
  if (b.hp!==undefined&&String(b.hp||'').trim()!=='') return {ok:true,state:'pending'};
  var email=String(b.email||'').trim().toLowerCase();
  if (!validMail_(email)||email.length>120) return fail_('bad_request');
  var eh=pubHash_(email).slice(0,20);
  if (!pubRateOk_('req_'+eh,2,600)) return fail_('too_many_requests');
  var all=rows_('Access');
  var rows=all.filter(function(r){return String(r.email||'').trim().toLowerCase()===email;});
  var last=rows.length?String(rows[rows.length-1].status||'').toLowerCase():'';
  if (!last) {
    if (!pubRateOk_('reqg',AC_MAX_PUBLIC_REQ_10M,600)) return fail_('too_many_requests');
    if (all.filter(function(r){return String(r.status||'').toLowerCase()==='pending';}).length>=AC_MAX_PENDING) return fail_('too_many_requests');
    var name=cleanText_(b.name,80)||email, note=cleanText_(b.note,200);
    append_('Access',{code_sha256:'',role:'',name:name,status:'pending',created_at:now_(),email:email,scope:'',last_seen_at:'',idp:'google'});
    audit_('access_requested','access',{email:email,role:''},'public; name='+name+(note?'; note='+note:''),'','');
  }
  return {ok:true,state:'pending',status_token:pubStatusToken_(email)};
}
function accessStatusPublic_(b) {
  var email=String(b.email||'').trim().toLowerCase();
  var tok=String(b.status_token||'').trim();
  if (!validMail_(email)||email.length>120) return fail_('bad_request');
  var c=pubCache_();
  if (!tok||!c||!c.get('st_'+pubHash_(email+'|'+tok).slice(0,32))) return {ok:true,state:'unknown'};
  var rows=rows_('Access').filter(function(r){return String(r.email||'').trim().toLowerCase()===email;});
  var last=rows.length?String(rows[rows.length-1].status||'').toLowerCase():'';
  return {ok:true,state:last==='active'?'active':(last==='pending'?'pending':(last?'denied':'none'))};
}
function requestAccess_(u,b) {
  if (u.role) return {ok:true,state:'active',role:u.role};
  if (u.state==='pending') return {ok:true,state:'pending'};
  if (u.state!=='none') return fail_('access_denied');
  var rows=rows_('Access');
  if (rows.filter(function(r){return String(r.status||'').toLowerCase()==='pending';}).length>=AC_MAX_PENDING) return fail_('too_many_requests');
  var name=String(b.name||u.name||u.email).replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,80)||u.email;
  var note=String(b.note||'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,200);
  append_('Access',{code_sha256:'',role:'',name:name,status:'pending',created_at:now_(),email:u.email,scope:'',last_seen_at:'',idp:'google'});
  audit_('access_requested','access',u,'name='+name+(note?'; note='+note:''),'','');
  return {ok:true,state:'pending'};
}
function accessList_(u) {
  if (u.role!=='admin') return fail_('access_denied');
  var items=rows_('Access').filter(function(r){return String(r.email||'').trim()!=='';}).map(function(r){
    return {email:String(r.email).toLowerCase(),name:String(r.name||''),role:String(r.role||''),status:String(r.status||'').toLowerCase(),created_at:String(r.created_at||'')};
  });
  return {ok:true,items:items.slice(-300)};
}
var AC_SITE_URL = 'https://sahaarty0.github.io/winners-ai-for-hr/assessment-center/';
var AC_MAX_INVITES_PER_CALL = 20;
function accessInvite_(u,b) {
  if (u.role!=='admin') return fail_('access_denied');
  var role=String(b.role||'');
  if (AC_REQUESTABLE_ROLES.indexOf(role)<0) return fail_('bad_request');
  var raw=String(b.emails||b.email||'').split(/[\s,;]+/).map(function(x){return x.trim().toLowerCase();}).filter(Boolean);
  var seen={}, list=raw.filter(function(x){if(seen[x])return false;seen[x]=1;return true;});
  if (!list.length||list.length>AC_MAX_INVITES_PER_CALL) return fail_('bad_request');
  for (var i=0;i<list.length;i++) if(!validMail_(list[i])) return fail_('bad_request');
  var send=b.send!==false, lang=String(b.lang||'ar')==='en'?'en':'ar';
  var H=AC_HEADERS.Access, sh=sheet_('Access'), results=[];
  var byEmail={};rows_('Access').forEach(function(r){var em=String(r.email||'').trim().toLowerCase();if(em)byEmail[em]=r;});
  list.forEach(function(email){
    if (email===u.email) {results.push({email:email,status:'skipped',reason:'self'});return;}
    var row=byEmail[email];
    if (row&&String(row.role)==='admin') {results.push({email:email,status:'skipped',reason:'admin'});return;}
    if (row) {
      sh.getRange(row._row,H.indexOf('status')+1).setValue('active');
      sh.getRange(row._row,H.indexOf('role')+1).setValue(role);
      row.status='active';row.role=role;
    } else {
      append_('Access',{code_sha256:'',role:role,name:email,status:'active',created_at:now_(),email:email,scope:'',last_seen_at:'',idp:'google'});
      byEmail[email]={email:email,role:role,status:'active'};
    }
    audit_('access_invite','access',u,email+' -> active/'+role,'','');
    var mailed=false;
    if (send) mailed=inviteMail_(email,role,lang);
    results.push({email:email,status:'active',role:role,mailed:mailed});
  });
  return {ok:true,results:results};
}
function inviteMail_(email,role,lang) {
  try {
    var ar=lang==='ar';
    var subject=ar?'دعوة للدخول إلى Next-Gen: Assessment Center Tool':'Invitation: Next-Gen Assessment Center Tool';
    var body=ar
      ?'تمت الموافقة على وصولك إلى أداة Next-Gen: Assessment Center Tool (الدور: '+role+').\n\nافتح الرابط وسجّل الدخول بحساب Google بهذا الإيميل ('+email+'):\n'+AC_SITE_URL+'\n\nWinners Business Consultation & Training Services'
      :'You have been granted access to the Next-Gen: Assessment Center Tool (role: '+role+').\n\nOpen the link and sign in with Google using this email ('+email+'):\n'+AC_SITE_URL+'\n\nWinners Business Consultation & Training Services';
    MailApp.sendEmail({to:email,subject:subject,body:body,name:'Winners Business Consultation'});
    return true;
  } catch(e) { return false; }
}
// Run once from the Apps Script editor to grant the "send email" permission.
function authorizeMail() { MailApp.getRemainingDailyQuota(); }
function accessDecide_(u,b) {
  if (u.role!=='admin') return fail_('access_denied');
  var email=String(b.email||'').trim().toLowerCase(), decision=String(b.decision||'');
  if (!validMail_(email)||['approve','reject','revoke'].indexOf(decision)<0) return fail_('bad_request');
  if (email===u.email) return fail_('access_denied');
  var role=String(b.role||'');
  if (decision==='approve'&&AC_REQUESTABLE_ROLES.indexOf(role)<0) return fail_('bad_request');
  var rows=rows_('Access').filter(function(r){return String(r.email||'').trim().toLowerCase()===email;});
  var row=rows[rows.length-1];
  if (!row) return fail_('not_found');
  if (String(row.role)==='admin') return fail_('access_denied');
  var H=AC_HEADERS.Access, sh=sheet_('Access'), prev=String(row.status||'')+'/'+String(row.role||'');
  var status=decision==='approve'?'active':(decision==='reject'?'rejected':'revoked');
  sh.getRange(row._row,H.indexOf('status')+1).setValue(status);
  if (decision==='approve') sh.getRange(row._row,H.indexOf('role')+1).setValue(role);
  audit_('access_'+decision,'access',u,email+' '+prev+' -> '+status+(decision==='approve'?'/'+role:''),'','');
  return {ok:true,email:email,status:status,role:decision==='approve'?role:String(row.role||'')};
}
function audit_(action,id,u,notes,before,after) {
  append_('Audit_Log',{timestamp:now_(),action:action,entity:'assessment_project',entity_id:id,actor:u.email,
    notes:notes||'',request_id:Utilities.getUuid(),before_hash:before||'',after_hash:after||'',context:AC_VERSION});
}
function mutate_(fn) {
  var lock=LockService.getScriptLock();lock.waitLock(25000);
  try {return fn();} finally {lock.releaseLock();}
}
function proj_(id){return rows_('Projects').filter(function(x){return String(x.project_id)===String(id);})[0]||null;}
function projectGranted_(u,id,write) {
  if(u.role==='candidate')return false;
  if (u.role==='admin') return true;
  var p=proj_(id), own=Boolean(p&&String(p.updated_by||'').toLowerCase()===u.email);
  if (u.role==='manager'&&own) return true;
  var allowed=rows_('Project_Access').some(function(r){
    return String(r.project_id)===id&&String(r.user_email).toLowerCase()===u.email&&String(r.status)==='active'
      && (!r.expires_at||new Date(r.expires_at).getTime()>Date.now())
      && (write?String(r.project_role)==='manager':['manager','viewer'].indexOf(String(r.project_role))>=0);
  });
  return allowed;
}
function indicatorOptions_(o,code){
  var custom=(o.customCompetencies||[]).filter(function(x){return x.code===code;})[0];
  if(custom){
    var cl=Math.max(1,Math.min(5,Number((o.required||{})[code])||Number(custom.level)||3));
    return (custom.indicators||[]).map(function(v,i){
      return {key:cl+':'+i,id:code+'-L'+cl+'-'+(i+1),lv:cl,en:String(v||''),ar:String(v||'')};
    });
  }
  var r=Math.max(1,Math.min(5,Number((o.required||{})[code])||1));
  var levels=r===1?[1]:[r-1,r];
  var counters={};
  return rows_('Indicators').filter(function(x){return String(x.competency_code)===code&&levels.indexOf(Number(x.level))>=0;})
    .map(function(x){
      var lv=Number(x.level),index=counters[lv]||0;counters[lv]=index+1;
      return {key:lv+':'+index,id:String(x.indicator_id||''),lv:lv,en:String(x.indicator_en||''),ar:String(x.indicator_ar||'')};
    });
}
function customCompetencyError_(o){
  var entries=o.customCompetencies||[];
  if(!Array.isArray(entries)||entries.length>30)return 'invalid_custom_competencies';
  var ids={};
  for(var i=0;i<entries.length;i++){
    var c=entries[i];
    if(!c||!/^XC[0-9]{3,5}$/.test(String(c.code||''))||ids[c.code])return 'invalid_custom_competencies';
    ids[c.code]=true;
    if(String(c.en||'').length>140||String(c.ar||'').length>140||!String(c.ar||c.en||'').trim())return 'invalid_custom_competencies';
    if(!Number.isInteger(Number(c.level))||Number(c.level)<1||Number(c.level)>5)return 'invalid_custom_competencies';
    if(!Array.isArray(c.indicators)||c.indicators.length<3||c.indicators.length>5||
       c.indicators.some(function(x){return typeof x!=='string'||x.trim().length<12||x.length>320;}))return 'invalid_custom_indicators';
  }
  var keys=o.selComps||[];
  if(keys.some(function(k){return String(k).indexOf('XC')===0&&!ids[k];}))return 'unknown_custom_competency';
  return null;
}
function indicatorSelection_(o,ex,code) {
  var all=indicatorOptions_(o,code),r=Math.max(1,Math.min(5,Number((o.required||{})[code])||1));
  var planned=(o.indicatorPlan||{})[ex+'|'+code];
  if(Array.isArray(planned))return all.filter(function(i){return planned.indexOf(i.key)>=0;});
  var current=all.filter(function(i){return i.lv===r;});
  return (current.length>=3?current:all).slice(0,4);
}
function indicatorLoadError_(o){
  var comps=o.selComps||[],exs=o.selEx||[];
  if(comps.length>40||new Set(comps).size!==comps.length)return 'invalid_project_competencies';
  var customProblem=customCompetencyError_(o);if(customProblem)return customProblem;
  var matrix=o.matrix||{},plans=o.indicatorPlan||{};
  for(var e=0;e<exs.length;e++){
    var ex=exs[e],active=comps.filter(function(c){return matrix[ex+'|'+c];}),total=0;
    if(active.length>5)return 'max_exercise_competencies';
    for(var c=0;c<active.length;c++){
      var code=active[c],keys=plans[ex+'|'+code];
      if(keys!==undefined&&(!Array.isArray(keys)||new Set(keys).size!==keys.length))return 'invalid_indicator_selection';
      var chosen=indicatorSelection_(o,ex,code);
      if(keys&&chosen.length!==keys.length)return 'invalid_indicator_selection';
      if(chosen.length<3||chosen.length>5)return 'indicators_per_competency_out_of_range';
      total+=chosen.length;
    }
    if(total>30)return 'exercise_indicators_over_30';
  }
  return null;
}
function snapshot_(p){return [p.data_1,p.data_2,p.data_3,p.data_4,p.data_5].join('');}
function snapshotChunks_(v){var a=[];for(var i=0;i<MAXCH;i++)a.push(v.slice(i*CHUNK,(i+1)*CHUNK));return a;}
function catalog_() {
  return {ok:true,version:AC_VERSION,
    competencies:rows_('Competencies').filter(function(x){return x.status==='active';})
      .map(function(x){return {code:String(x.code),en:x.name_en,ar:x.name_ar,definition:x.definition_en,version:x.version};}),
    indicators:rows_('Indicators').map(function(x){return {code:String(x.competency_code),level:Number(x.level),en:String(x.indicator_en||''),ar:String(x.indicator_ar||''),ar_review:String(x.arabic_review_status||'PENDING_SME_REVIEW')};}),
    questions:rows_('Questions').map(function(x){return {id:String(x.question_id),code:String(x.competency_code),level:x.level,en:x.question_en,ar:x.question_ar,status:x.status};}),
    training:rows_('Training_Resources').map(function(x){return {id:x.resource_id,code:String(x.competency_code),en:x.text_en,ar:x.text_ar,status:x.status};}),
    jobs:rows_('Jobs').map(function(x){return {id:x.job_id,en:x.job_title_en,ar:x.job_title_ar,department:x.department,status:x.status,job_analysis_ref:x.job_analysis_ref||'',version:x.version||''};}),
    jobMappings:rows_('Job_Competencies').map(function(x){return {job_id:x.job_id,code:x.competency_code,level:Number(x.required_level),weight:Number(x.weight)||0,status:x.status,approved_by:x.approved_by||'',job_analysis_ref:x.job_analysis_ref||''};}),
    notice:'Arabic translations, questions and training resources require SME review; no validated job profile loaded unless mapped and approved.'};
}
function list_(u) {
  var items=rows_('Projects').filter(function(p){return p.status!=='archived'&&projectGranted_(u,String(p.project_id),false);})
    .map(function(p){return {id:String(p.project_id),name:String(p.name),company:String(p.company),savedAt:Number(p.saved_at)||0,revision:Number(p.revision)||0};});
  return {ok:true,items:items};
}
function get_(u,id) {
  if (!id||!projectGranted_(u,id,false)) return fail_('access_denied');
  if (u.role==='assessor') return fail_('use_assigned_work');
  var p=proj_(id);
  if (!p||p.status==='archived') return fail_('not_found');
  var snap=snapshot_(p), o;
  try {o=JSON.parse(snap);}catch(_){return fail_('corrupt_project');}
  // Never treat user-editable snapshot ratings as authenticated ratings.
  o.ratings={};o.notes={};o.final={};o.evidenceRecords=[];
  var activeAssignments=assignmentRows_(id);
  var latest={};rows_('Ratings').filter(function(r){return r.project_id===id&&activeAssignments.some(function(a){
    return a.candidate_id===r.candidate_id&&a.exercise_id===r.exercise_id&&String(a.assessor_email)===String(r.assessor_email);
  });})
    .forEach(function(r){var key=[r.candidate_id,r.exercise_id,r.competency_code,r.assessor_id].join('|');latest[key]=r;});
  Object.keys(latest).forEach(function(k){var v=Number(latest[k].rating);if(v>=1&&v<=5&&String(latest[k].rating)!=='')o.ratings[k]=v;});
  var observations={};rows_('Observations').filter(function(r){return r.project_id===id;}).forEach(function(r){observations[r.observation_id]=r;});
  Object.keys(latest).forEach(function(k){var r=latest[k],ob=observations[r.observation_id];if(!ob)return;
    var entry={candidate_id:r.candidate_id,exercise_id:r.exercise_id,competency_code:r.competency_code,assessor_id:r.assessor_id,assessor_email:r.assessor_email,evidence:ob.evidence,status:ob.status,rating:r.rating,recorded_at:ob.recorded_at,observation_id:ob.observation_id};
    o.evidenceRecords.push(entry);var key=[r.candidate_id,r.exercise_id,r.assessor_id].join('|');o.notes[key]=(o.notes[key]?o.notes[key]+'\n':'')+r.competency_code+' ['+ob.status+']: '+ob.evidence;});
  var decisions={};rows_('Decisions').filter(function(d){return d.project_id===id&&d.status==='approved';})
    .forEach(function(d){decisions[d.candidate_id]={decision:d.decision,approved_by:d.approved_by,approved_at:d.approved_at};try{var signed=JSON.parse(d.ratings_json);Object.keys(signed).forEach(function(code){o.final[d.candidate_id+'|'+code]=Number(signed[code]);});}catch(_){}});
  audit_('project_read',id,u,'project details opened','','');
  return {ok:true,item:{id:id,name:p.name,company:p.company,savedAt:Number(p.saved_at),revision:Number(p.revision)||0,data:JSON.stringify(o),decisions:decisions}};
}
function assignmentRows_(id){return rows_('Assessor_Assignments').filter(function(r){return String(r.project_id)===id&&String(r.status)==='active';});}
function storeAssignments_(u,id,o) {
  var assignments=sheet_('Assessor_Assignments'),sc=sheet_('Exercise_Competencies'),ip=sheet_('Indicator_Plans');
  // Old assignments are deactivated, preserving history in audit records.
  assignmentRows_(id).forEach(function(r){assignments.getRange(r._row,6).setValue('replaced');});
  rows_('Exercise_Competencies').filter(function(r){return String(r.project_id)===id&&String(r.approved)==='yes';})
    .forEach(function(r){sc.getRange(r._row,4).setValue('replaced');});
  rows_('Indicator_Plans').filter(function(r){return String(r.project_id)===id&&String(r.status)==='active';})
    .forEach(function(r){ip.getRange(r._row,8).setValue('replaced');});
  var assessors=(o.assessors||[]).filter(function(a){return a&&a.id&&validMail_(a.email);});
  var selected=(o.selComps||[]),exs=(o.selEx||[]);
  Object.keys(o.matrix||{}).forEach(function(pair){
    if (!o.matrix[pair]) return;var pts=pair.split('|');if(pts.length!==2||exs.indexOf(pts[0])<0||selected.indexOf(pts[1])<0)return;
    append_('Exercise_Competencies',{project_id:id,exercise_id:pts[0],competency_code:pts[1],approved:'yes',approved_by:u.email,updated_at:now_()});
    indicatorSelection_(o,pts[0],pts[1]).forEach(function(ind){
      append_('Indicator_Plans',{project_id:id,exercise_id:pts[0],competency_code:pts[1],indicator_key:ind.key,
        indicator_id:ind.id,indicator_en:ind.en,indicator_ar:ind.ar,status:'active',selected_by:u.email,selected_at:now_()});
    });
  });
  [o.sched||{},o.coSched||{}].forEach(function(assignmentsMap){Object.keys(assignmentsMap).forEach(function(pair){
    var pts=pair.split('|'),ass=assessors.filter(function(a){return a.id===assignmentsMap[pair];})[0];
    if(!ass||pts.length!==2)return;
    append_('Assessor_Assignments',{project_id:id,candidate_id:pts[0],exercise_id:pts[1],assessor_id:ass.id,
      assessor_email:String(ass.email).trim().toLowerCase(),status:'active',assigned_by:u.email,assigned_at:now_()});
  });});
}
function recordJobProposals_(u,id,o){
  if(!o.jobProposal||!o.jobProposal.applied||!Array.isArray(o.jobProposal.mappings))return;
  var tab=sheet_('Job_Profile_Proposals');
  rows_('Job_Profile_Proposals').filter(function(r){return String(r.project_id)===id&&String(r.status)==='DRAFT';})
    .forEach(function(r){tab.getRange(r._row,11).setValue('SUPERSEDED');});
  var doc=o.jobProposal;
  doc.mappings.slice(0,40).forEach(function(row){
    if(!row||!cleanId_(row.code)||!(Number(row.level)>=1&&Number(row.level)<=5))return;
    append_('Job_Profile_Proposals',{proposal_id:Utilities.getUuid(),project_id:id,job_title:String(o.title||''),
      department:String(o.dept||''),source_name:String(doc.sourceName||'pasted text').slice(0,200),
      source_kind:String(doc.kind||'JD'),competency_code:row.code,competency_name:String(row.name||'').slice(0,140),
      suggested_level:Number(row.level),matched_terms:String((row.hits||[]).join(', ')).slice(0,320),
      status:'DRAFT',created_by:u.email,created_at:now_()});
  });
}

function exerciseDesignError_(o){
  var d=o.exerciseDesign;if(!d)return null; // Legacy projects remain readable and usable.
  if(d.version!==1||typeof d.reviewed!=='boolean'||d.job!==String(o.title||'').trim()||d.dept!==o.dept||
     typeof d.context!=='string'||d.context.length>800||!d.packs||!d.mapping)return 'invalid_exercise_design';
  var exs=o.selEx||[],selected=o.selComps||[],known=['cbi','inbox','case','role','group','pres','fact'];
  if(exs.length>7||new Set(exs).size!==exs.length||exs.some(function(e){return known.indexOf(e)<0;}))return 'invalid_exercise_id';
  if(Object.keys(d.packs).some(function(e){return exs.indexOf(e)<0;}))return 'invalid_exercise_design';
  for(var i=0;i<exs.length;i++){
    var ex=exs[i],codes=selected.filter(function(c){return (o.matrix||{})[ex+'|'+c];}),m=d.mapping[ex],p=d.packs[ex];
    if(!codes.length){if(d.reviewed)return 'invalid_exercise_design';continue;}
    if(!Array.isArray(m)||m.length!==codes.length||!p)return 'invalid_exercise_design';
    if(new Set(m.map(function(x){return x.code;})).size!==codes.length)return 'invalid_exercise_design';
    for(var j=0;j<m.length;j++){
      var x=m[j],keys=indicatorSelection_(o,ex,x.code).map(function(k){return k.key;}).sort();
      if(codes.indexOf(x.code)<0||Number(x.level)!==Number((o.required||{})[x.code])||!Array.isArray(x.keys)||
         JSON.stringify(x.keys.slice().sort())!==JSON.stringify(keys))return 'exercise_design_mapping_mismatch';
    }
    for(var lang of ['en','ar']){
      var pack=p[lang];
      if(!pack||typeof pack.time!=='string'||!Array.isArray(pack.sections)||pack.sections.length<4||
        JSON.stringify(pack).length>36000||pack.sections.some(function(s){return !s||typeof s.h!=='string'||!Array.isArray(s.items)||!s.items.length||s.items.some(function(t){return typeof t!=='string'||!t.trim()||t.length>4000;});}))return 'invalid_exercise_pack';
    }
  }
  if(JSON.stringify(d).length>(CHUNK*MAXCH-40000))return 'exercise_design_too_large';
  return null;
}
function recordExercisePacks_(u,id,o,rev){
  var d=o.exerciseDesign;if(!d)return;
  var sh=sheet_('Exercise_Packs');
  rows_('Exercise_Packs').filter(function(r){return r.project_id===id&&['DRAFT','REVIEWED'].indexOf(r.status)>=0;})
    .forEach(function(r){sh.getRange(r._row,7).setValue('SUPERSEDED');});
  Object.keys(d.packs).forEach(function(ex){['en','ar'].forEach(function(lang){
    append_('Exercise_Packs',{project_id:id,revision:rev,exercise_id:ex,language:lang,pack_json:JSON.stringify(d.packs[ex][lang]),
      mapping_json:JSON.stringify(d.mapping[ex]),status:d.reviewed?'REVIEWED':'DRAFT',reviewed_by:d.reviewed?u.email:'',saved_at:now_(),generator_version:'2.2'});
  });});
}

function set_(u,b) {
  if (['admin','manager'].indexOf(u.role)<0) return fail_('read_only');
  var id=cleanId_(b.id), data=String(b.data||'');
  if(!id||data.length>CHUNK*MAXCH||data.length<2)return fail_('invalid_project_data');
  var obj;try{obj=JSON.parse(data);}catch(_){return fail_('invalid_json');}
  if (!obj||typeof obj!=='object'||!Array.isArray(obj.candidates)||!Array.isArray(obj.assessors)
    ||!Array.isArray(obj.selComps)||!Array.isArray(obj.selEx)||!obj.matrix)return fail_('invalid_project_schema');
  var qp=qualityError_(obj);if(qp)return fail_(qp);
  if(obj.candidates.length>AC_MAX_CANDIDATES)return fail_('candidate_limit_20');
  if(obj.assessors.length>60||obj.selComps.length>40)return fail_('too_many_items');
  if(obj.candidates.some(function(c){return !c||!cleanId_(c.id)||!String(c.name||'').trim()||String(c.name).length>160;})||new Set(obj.candidates.map(function(c){return c.id;})).size!==obj.candidates.length)return fail_('invalid_candidates');
  var customProblem=customCompetencyError_(obj);if(customProblem)return fail_(customProblem);
  if(obj.jobProposal){
    if(typeof obj.jobProposal!=='object'||(obj.jobProposal.mappings||[]).length>40||
       String(obj.jobProposal.sourceName||'').length>200)return fail_('invalid_job_proposal');
  }
  var designProblem=indicatorLoadError_(obj);
  if(designProblem)return fail_(designProblem);
  var exerciseProblem=exerciseDesignError_(obj);if(exerciseProblem)return fail_(exerciseProblem);
  var p=proj_(id);
  if(!p&&rows_('Projects').filter(function(x){return x.status!=='archived';}).length>=AC_MAX_JOBS)return fail_('job_limit_100');
  if(p&&!projectGranted_(u,id,true))return fail_('access_denied');
  if(p&&p.status==='archived')return fail_('archived_project');
  if(p){var prev=parseJson_(snapshot_(p),null);if(!prev)return fail_('corrupt_project');if(Number(prev.v||2)>=3&&Number(obj.v||2)<3)return fail_('schema_downgrade');}
  if(p&&rows_('Decisions').some(function(d){return d.project_id===id&&d.status==='approved';}))return fail_('finalized_project_locked');
  if(p&&(rows_('Ratings').some(function(r){return r.project_id===id;})||rows_('Candidate_Submissions').some(function(r){return r.project_id===id;}))){var prior=parseJson_(snapshot_(p),null);if(!prior)return fail_('corrupt_project');if(JSON.stringify(prior.exerciseDesign||null)!==JSON.stringify(obj.exerciseDesign||null))return fail_('exercise_design_locked');if(prior.exerciseDesign&&['title','dept','selComps','selEx','required','matrix','indicatorPlan','quality','candidates','assessors','sched','coSched'].some(function(k){return JSON.stringify(prior[k]||null)!==JSON.stringify(obj[k]||null);}))return fail_('exercise_design_locked');}
  var expected=Number(b.expectedVersion||0),oldRev=p?Number(p.revision)||0:0;
  if(p&&oldRev!==expected)return fail_('conflict_reload_project');
  // Discard client-provided ratings and approvals. Only authenticated submissions count.
  obj.notes={};obj.ratings={};obj.final={};delete obj.approvedDecisions;delete obj.evidenceRecords;
  data=JSON.stringify(obj);
  if(data.length>CHUNK*MAXCH)return fail_('too_large');
  var old=p?snapshot_(p):'',oldHash=old?hash_(old):'',parts=snapshotChunks_(data),updated=now_(),rev=oldRev+1;
  if(p) {
    append_('Project_Versions',{version_id:Utilities.getUuid(),project_id:id,revision:oldRev,changed_at:updated,changed_by:u.email,
      sha256:oldHash,data_1:p.data_1,data_2:p.data_2,data_3:p.data_3,data_4:p.data_4,data_5:p.data_5});
    sheet_('Projects').getRange(p._row,1,1,13).setValues([[id,safe_(b.name||p.name),safe_(b.company||p.company),Date.now()].concat(parts,[rev,'active',u.email,updated])]);
  } else {
    append_('Projects',{project_id:id,name:String(b.name||''),company:String(b.company||''),saved_at:Date.now(),
      data_1:parts[0],data_2:parts[1],data_3:parts[2],data_4:parts[3],data_5:parts[4],revision:rev,status:'active',updated_by:u.email,updated_at:updated});
    append_('Project_Access',{project_id:id,user_email:u.email,project_role:'manager',status:'active',granted_by:u.email,granted_at:updated});
  }
  storeAssignments_(u,id,obj);
  recordJobProposals_(u,id,obj);
  recordExercisePacks_(u,id,obj,rev);
  audit_('project_saved',id,u,'revision '+rev,oldHash,hash_(data));
  return {ok:true,id:id,revision:rev,savedAt:Date.now()};
}
function delete_(u,id) {
  if(u.role!=='admin')return fail_('admin_only');
  var p=proj_(id);if(!p)return fail_('not_found');
  sheet_('Projects').getRange(p._row,11).setValue('archived');
  audit_('project_archived',id,u,'soft archive','',hash_(snapshot_(p)));
  return {ok:true};
}
function assigned_(u) {
  if(u.role!=='assessor')return fail_('assessor_only');
  var out=rows_('Assessor_Assignments').filter(function(r){return String(r.status)==='active'&&String(r.assessor_email).toLowerCase()===u.email;});
  var comps=rows_('Exercise_Competencies').filter(function(x){return x.approved==='yes';});
  return {ok:true,assignments:out.map(function(r){
    var p=proj_(String(r.project_id));
    var active=comps.filter(function(c){return String(c.project_id)===String(r.project_id)&&String(c.exercise_id)===String(r.exercise_id);})
      .map(function(c){return String(c.competency_code);});
    var indicatorSets={},exercisePack=null;
    if(p){try{var snap=JSON.parse(snapshot_(p));if(snap.exerciseDesign&&snap.exerciseDesign.reviewed)exercisePack=snap.exerciseDesign.packs[String(r.exercise_id)]||null;active.forEach(function(code){indicatorSets[code]=indicatorSelection_(snap,String(r.exercise_id),code);});}catch(_){}}
    return {project_id:String(r.project_id),project_name:p?p.name:'',
      candidate_id:String(r.candidate_id),exercise_id:String(r.exercise_id),assessor_id:String(r.assessor_id),
      competencies:active,indicator_sets:indicatorSets,exercise_pack:exercisePack,rubric_refs:(p&&snap&&snap.quality&&snap.quality.rubricRefs)||{},exercise_rubrics:active.reduce(function(o,c){var q=p&&snap&&snap.quality;if(q&&q.exerciseRubrics&&q.exerciseRubrics[r.exercise_id+'|'+c])o[c]=q.exerciseRubrics[r.exercise_id+'|'+c];return o;},{})};
  })};
}
function submitRating_(u,b) {
  if(u.role!=='assessor')return fail_('assessor_only');
  var id=cleanId_(b.project_id),cand=cleanId_(b.candidate_id),ex=cleanId_(b.exercise_id),code=cleanId_(b.competency_code);
  if(!id||!cand||!ex||!code)return fail_('invalid_rating_key');
  var assignment=assignmentRows_(id).filter(function(r){return r.candidate_id===cand&&r.exercise_id===ex&&String(r.assessor_email).toLowerCase()===u.email;})[0];
  if(!assignment||!proj_(id)||proj_(id).status==='archived')return fail_('not_assigned');
  if(rows_('Decisions').some(function(d){return d.project_id===id&&d.candidate_id===cand&&d.status==='approved';}))return fail_('finalized_candidate_locked');
  var mapped=rows_('Exercise_Competencies').some(function(c){return c.project_id===id&&c.exercise_id===ex&&c.competency_code===code&&c.approved==='yes';});
  if(!mapped)return fail_('competency_not_in_exercise');
  var projectObj;try{projectObj=JSON.parse(snapshot_(proj_(id)));}catch(_){return fail_('invalid_snapshot');}
  if(projectObj.exerciseDesign&&!projectObj.exerciseDesign.reviewed)return fail_('exercise_review_required');
  if((projectObj.v>=3||projectObj.quality)&&(!projectObj.quality||!projectObj.quality.rubricReviewed||qualityError_(projectObj)))return fail_('quality_review_required');
  var ind=indicatorSelection_(projectObj,ex,code);
  if(ind.length<3||ind.length>5)return fail_('indicator_plan_unapproved');
  var rating=b.rating===null||b.rating===''?null:Number(b.rating),evidence=String(b.evidence||'').trim();
  if(rating!==null&&(!Number.isInteger(rating)||rating<1||rating>5))return fail_('invalid_rating');
  if(evidence.length<(rating===null?10:25))return fail_('describe_observed_behavior');
  var oid=Utilities.getUuid(),stamp=now_(),status=rating===null?'NOT_OBSERVED':'OBSERVED';
  append_('Observations',{observation_id:oid,project_id:id,candidate_id:cand,exercise_id:ex,competency_code:code,
    assessor_id:assignment.assessor_id,assessor_email:u.email,evidence:evidence,status:status,recorded_at:stamp});
  append_('Ratings',{rating_id:Utilities.getUuid(),project_id:id,candidate_id:cand,exercise_id:ex,competency_code:code,
    assessor_id:assignment.assessor_id,assessor_email:u.email,rating:rating===null?'':rating,observation_id:oid,recorded_at:stamp});
  audit_('assessor_evidence_submitted',id,u,'candidate '+cand+'; exercise '+ex+'; competency '+code,'','');
  return {ok:true,status:status};
}
function jobApproval_(o) {
  var title=String(o.title||'').trim().toLowerCase(),dept=String(o.dept||'').trim().toLowerCase();
  var jobs=rows_('Jobs');
  var job=jobs.filter(function(j){return String(j.job_title_en||'').trim().toLowerCase()===title ||
    String(j.job_title_ar||'').trim().toLowerCase()===title;})
    .filter(function(j){return String(j.department||'').toLowerCase()===dept && ['approved','active'].indexOf(String(j.status||'').toLowerCase())>=0&&j.job_analysis_ref;})[0];
  if(!job)return null;
  var all=rows_('Job_Competencies').filter(function(m){return String(m.job_id)===String(job.job_id)&&String(m.status).toLowerCase()==='approved'
    &&m.approved_by&&m.job_analysis_ref;});
  return all.length?{job:job,mappings:all}:null;
}
function finalize_(u,b) {
  if(['admin','manager'].indexOf(u.role)<0)return fail_('manager_only');
  var id=cleanId_(b.project_id),cand=cleanId_(b.candidate_id);
  if(!id||!cand||!projectGranted_(u,id,true))return fail_('access_denied');
  var p=proj_(id);if(!p)return fail_('not_found');
  var o;try{o=JSON.parse(snapshot_(p));}catch(_){return fail_('invalid_snapshot');}
  if(!(o.candidates||[]).some(function(c){return c.id===cand;}))return fail_('candidate_not_found');
  if(rows_('Decisions').some(function(d){return d.project_id===id&&d.candidate_id===cand&&d.status==='approved';}))return fail_('already_finalized');
  if(o.exerciseDesign&&!o.exerciseDesign.reviewed)return fail_('exercise_review_required');
  var job=jobApproval_(o);if(!job)return fail_('job_mapping_missing');
  if((o.v>=3||o.quality)&&(!o.quality||!o.quality.policyReviewed||!o.quality.rubricReviewed||qualityError_(o)))return fail_('quality_review_required');
  if(o.quality&&String(job.job.job_analysis_ref)!==String(o.quality.jobRef))return fail_('job_reference_mismatch');
  var selected=o.selComps||[],exs=o.selEx||[];
  if(selected.length<1||exs.length<3)return fail_('assessment_design_incomplete');
  var approved=job.mappings.map(function(m){return m.competency_code;});
  if(selected.some(function(c){return approved.indexOf(c)<0;}))return fail_('job_competency_unapproved');
  if(selected.some(function(c){
    var m=job.mappings.filter(function(x){return x.competency_code===c;})[0];
    return !m||Number(m.required_level)!==Number((o.required||{})[c]);
  }))return fail_('job_competency_level_unapproved');
  var checklist=['purpose','job','train','indep','consent','access','fair','data'];
  if(checklist.some(function(k){return !o.checks||o.checks[k]!==true;}))return fail_('checklist_incomplete');
  var matrix=o.matrix||{};
  var countByEx={};
  selected.forEach(function(c){var count=0;exs.forEach(function(ex){if(matrix[ex+'|'+c]){count++;countByEx[ex]=(countByEx[ex]||0)+1;}});if(count<2)countByEx._missing=true;});
  if(countByEx._missing||exs.some(function(ex){return (countByEx[ex]||0)>5;}))return fail_('exercise_coverage_incomplete');
  var currentAssignments=assignmentRows_(id);
  var latest={},ratingRows=rows_('Ratings').filter(function(r){return r.project_id===id&&r.candidate_id===cand&&currentAssignments.some(function(a){
    return a.candidate_id===r.candidate_id&&a.exercise_id===r.exercise_id&&String(a.assessor_email)===String(r.assessor_email);
  });});
  ratingRows.forEach(function(r){latest[[r.exercise_id,r.competency_code,r.assessor_email].join('|')]=r;});
  var votes=Object.keys(latest).map(function(k){return latest[k];}).filter(function(r){return r.rating!==''&&Number(r.rating)>=1&&Number(r.rating)<=5;});
  for(var i=0;i<selected.length;i++){
    var code=selected[i],evs=exs.filter(function(ex){return matrix[ex+'|'+code];});
    var scored=evs.filter(function(ex){return votes.some(function(v){return v.exercise_id===ex&&v.competency_code===code;});});
    var assessorSet={};votes.filter(function(v){return v.competency_code===code&&evs.indexOf(v.exercise_id)>=0;})
      .forEach(function(v){assessorSet[String(v.assessor_email)]=true;});
    if(scored.length<evs.length||scored.length<2||Object.keys(assessorSet).length<2)return fail_('evidence_incomplete');
  }
  if(o.quality){
    var events=rows_('Quality_Events').filter(function(r){return r.project_id===id;});
    var currentCal={},conflicts={};
    events.forEach(function(r){if(r.kind==='calibration')currentCal[String(r.assessor_email).toLowerCase()]=r;
      if(r.kind==='conflict')conflicts[(r.candidate_id||'')+'|'+(r.assessor_email||'')]=r;});
    if(votes.some(function(v){var r=currentCal[String(v.assessor_email).toLowerCase()];return !r||r.status!=='APPROVED';}))return fail_('assessor_calibration_required');
    if(Object.keys(conflicts).some(function(k){var r=conflicts[k];return r.status==='OPEN'&&(!r.candidate_id||r.candidate_id===cand);}))return fail_('unresolved_conflict');
  }
  if(o.coSched&&Object.keys(o.coSched).some(function(k){var pts=k.split('|');if(pts[0]!==cand)return false;var ex=pts[1];return selected.some(function(c){return matrix[ex+'|'+c]&&currentAssignments.filter(function(a){return a.candidate_id===cand&&a.exercise_id===ex;}).some(function(a){return !votes.some(function(v){return v.exercise_id===ex&&v.competency_code===c&&String(v.assessor_email).toLowerCase()===String(a.assessor_email).toLowerCase();});});});}))return fail_('second_assessor_evidence_required');
  var finals=b.finalRatings||{};
  if(selected.some(function(c){return !Number.isInteger(Number(finals[c]))||Number(finals[c])<1||Number(finals[c])>5;}))return fail_('final_ratings_incomplete');
  var decision=String(b.decision||''),reason=String(b.reason||'').trim();
  if(['Ready','Development','Not Ready'].indexOf(decision)<0||reason.length<20)return fail_('human_decision_required');
  var qualityScore=qualityScore_(o,finals);if(decision==='Ready'&&qualityScore&&qualityScore.critical.length)return fail_('critical_competency_below_minimum');
  append_('Decisions',{decision_id:Utilities.getUuid(),project_id:id,candidate_id:cand,decision:decision,ratings_json:JSON.stringify(finals),
    reason:reason,approved_by:u.email,approved_at:now_(),evidence_count:votes.length,mapping_version:job.job.version||'',
    status:'approved'});
  audit_('final_decision_approved',id,u,'candidate '+cand+'; decision '+decision,'',hash_(JSON.stringify(finals)));
  return {ok:true,candidate_id:cand,decision:decision,approved_by:u.email};
}

/* Authorized portfolio, paginated by job. Never trusts client-supplied scores. */
function portfolio_(u,b){
 if(['admin','manager','viewer'].indexOf(u.role)<0)return fail_('access_denied');
 var grants={};
 if(u.role!=='admin')rows_('Project_Access').forEach(function(a){if(String(a.user_email).toLowerCase()===u.email&&a.status==='active'&&(!a.expires_at||new Date(a.expires_at).getTime()>Date.now())&&['manager','viewer'].indexOf(String(a.project_role))>=0)grants[String(a.project_id)]=true;});
 var all=rows_('Projects').filter(function(p){return p.status!=='archived'&&(u.role==='admin'||grants[String(p.project_id)]||(u.role==='manager'&&String(p.updated_by||'').toLowerCase()===u.email));});
 all.sort(function(a,b){return Number(b.saved_at)-Number(a.saved_at)||String(a.project_id).localeCompare(String(b.project_id));});
 var offset=Math.max(0,Math.min(all.length,Math.floor(Number(b.offset)||0))),limit=Math.min(10,Math.max(1,Math.floor(Number(b.limit)||10))),page=all.slice(offset,offset+limit),wanted={};
 page.forEach(function(p){wanted[String(p.project_id)]=true;});
 var active={},latest={},decisions={},catalog={},development={};
 rows_('Quality_Events').forEach(function(r){if(wanted[r.project_id]&&['idp_review','reassessment'].indexOf(r.kind)>=0)development[[r.project_id,r.candidate_id,r.competency_code,r.kind].join('|')]=r;});
 rows_('Assessor_Assignments').forEach(function(a){if(wanted[a.project_id]&&a.status==='active')active[[a.project_id,a.candidate_id,a.exercise_id,a.assessor_id,String(a.assessor_email).toLowerCase()].join('|')]=true;});
 rows_('Ratings').forEach(function(r){if(wanted[r.project_id]&&active[[r.project_id,r.candidate_id,r.exercise_id,r.assessor_id,String(r.assessor_email).toLowerCase()].join('|')])latest[[r.project_id,r.candidate_id,r.exercise_id,r.competency_code,r.assessor_id].join('|')]=r;});
 rows_('Decisions').forEach(function(d){if(wanted[d.project_id]&&d.status==='approved')decisions[d.project_id+'|'+d.candidate_id]=d;});
 rows_('Competencies').forEach(function(c){catalog[c.code]={en:c.name_en,ar:c.name_ar};});
 var projects=page.map(function(p){
  var id=String(p.project_id),o;
  try{o=JSON.parse(snapshot_(p));}catch(_){return {id:id,job:String(p.name),dept:'',error:'corrupt_project',candidates:[]};}
  var codes=o.selComps||[],exs=o.selEx||[],matrix=o.matrix||{},names=Object.assign({},catalog);
  (o.customCompetencies||[]).forEach(function(c){names[c.code]={en:c.en,ar:c.ar};});
  var agreement={pairs:0,exact:0,within1:0,cohorts:[]},pairGroups={};
  var candidates=(o.candidates||[]).map(function(c){
   var d=decisions[id+'|'+c.id],signed={};if(d)try{signed=JSON.parse(d.ratings_json);}catch(_){}
   var methodScores={},complete=0,expected=0,rows=codes.map(function(code){
    var required=Number((o.required||{})[code])||null,methodValues={};
    exs.forEach(function(ex){
     if(!matrix[ex+'|'+code])return;expected++;
     var votes=(o.assessors||[]).map(function(a){return latest[[id,c.id,ex,code,a.id].join('|')];}).filter(function(r){return r&&r.rating!==''&&Number(r.rating)>=1&&Number(r.rating)<=5;});
     if(!votes.length)return;
     var need=1+((o.coSched||{})[c.id+'|'+ex]?1:0);if(votes.length>=need)complete++;
     if(votes.length===2){var ordered=votes.slice().sort(function(a,b){return String(a.assessor_id).localeCompare(String(b.assessor_id));}),x=Number(ordered[0].rating),y=Number(ordered[1].rating),key=[ex,code,ordered[0].assessor_id,ordered[1].assessor_id].join('|');agreement.pairs++;if(x===y)agreement.exact++;if(Math.abs(x-y)<=1)agreement.within1++;(pairGroups[key]||(pairGroups[key]=[])).push([x,y]);}
     var avg=votes.reduce(function(s,r){return s+Number(r.rating);},0)/votes.length;
     methodValues[ex]=avg;(methodScores[ex]||(methodScores[ex]=[])).push(avg);
    });
    var vals=Object.keys(methodValues).map(function(e){return methodValues[e];});
    var actual=d&&Number(signed[code])>=1&&Number(signed[code])<=5?Number(signed[code]):vals.length?Math.round(vals.reduce(function(s,v){return s+v;},0)/vals.length):null;
    return {code:code,en:(names[code]||{}).en||code,ar:(names[code]||{}).ar||code,required:required,actual:actual,gap:actual===null||required===null?null:actual-required,methods:methodValues};
   });
   var rated=rows.filter(function(r){return r.actual!==null;}),met=rated.filter(function(r){return r.gap!==null&&r.gap>=0;}).length;
   var quality=qualityScore_(o,Object.fromEntries(rows.filter(function(x){return x.actual!==null;}).map(function(x){return [x.code,x.actual];})));var followup=rows.map(function(x){var rev=development[[id,c.id,x.code,'idp_review'].join('|')],re=development[[id,c.id,x.code,'reassessment'].join('|')];return {code:x.code,baseline:x.actual,target:x.required,review:rev?{status:rev.status,actual:rev.actual,date:rev.recorded_at}:null,reassessment:re?{status:re.status,actual:re.actual,date:re.recorded_at}:null};}).filter(function(x){return x.review||x.reassessment;});return {quality:quality,followup:followup,id:String(c.id),name:String(c.name),decision:d?String(d.decision):'Pending',status:d?'Approved':complete?'In progress':'Not assessed',rated:rated.length,total:codes.length,met:met,complete:complete,expected:expected,rows:rows,methods:exs.map(function(ex){var v=methodScores[ex]||[];return {id:ex,average:v.length?v.reduce(function(s,x){return s+x;},0)/v.length:null,rated:v.length,expected:codes.filter(function(code){return matrix[ex+'|'+code];}).length};})};
  });
  Object.keys(pairGroups).forEach(function(k){var v=pairGroups[k],n=v.length;if(n<10)return;var xs=[0,0,0,0,0],ys=[0,0,0,0,0],obs=0;v.forEach(function(t){xs[t[0]-1]++;ys[t[1]-1]++;obs+=(t[0]-t[1])**2;});var exp=0;for(var i=0;i<5;i++)for(var j=0;j<5;j++)exp+=xs[i]*ys[j]*(i-j)**2/n;if(exp>0)agreement.cohorts.push({scope:k,n:n,qwk:1-obs/exp});});
  return {agreement:agreement,id:id,company:String(p.company||o.company||''),job:String(o.title||p.name||''),dept:String(o.dept||''),revision:Number(p.revision)||0,candidates:candidates};
 });
 return {ok:true,totalJobs:all.length,offset:offset,nextOffset:offset+page.length<all.length?offset+page.length:null,projects:projects,maxJobs:AC_MAX_JOBS,maxCandidates:AC_MAX_CANDIDATES};
}


/* v3 policy and evidence workflow. Legacy snapshots remain readable. */
function qualitySignature_(o){
 var c=(o.selComps||[]).slice().sort(),e=(o.selEx||[]).slice().sort(),m=o.matrix||{};
 return JSON.stringify([c.map(function(k){return [k,Number((o.required||{})[k])];}),e,e.reduce(function(a,x){return a.concat(c.filter(function(k){return m[x+'|'+k];}).map(function(k){return x+'|'+k;}));},[])]);
}
function qualityError_(o){
 var q=o.quality;if(!q)return null;
 var co=o.coSched||{},ass=o.assessors||[];if(Object.keys(co).some(function(k){var a=ass.find(function(x){return x.id===co[k];}),p=ass.find(function(x){return x.id===(o.sched||{})[k];});return !a||!p||a.id===p.id||!validMail_(a.email)||!validMail_(p.email)||String(a.email).toLowerCase()===String(p.email).toLowerCase();}))return 'invalid_second_assessor';var codes=o.selComps||[],w=q.weights||{},cr=q.critical||{};
 if(q.version!==1||Object.keys(w).some(function(c){return codes.indexOf(c)<0;})||Object.keys(cr).some(function(c){return codes.indexOf(c)<0||!Number.isInteger(cr[c])||cr[c]<1||cr[c]>Number((o.required||{})[c]);}))return 'quality_policy_invalid';
 if(q.policyReviewed&&(codes.length!==Object.keys(w).length||codes.some(function(c){return !Number.isInteger(w[c])||w[c]<1;})||codes.reduce(function(s,c){return s+w[c];},0)!==100||String(q.jobRef||'').trim().length<5))return 'quality_policy_invalid';
 if(q.policyReviewed&&q.scopeSignature!==JSON.stringify([String(o.title||'').trim(),o.dept,codes.slice().sort().map(function(c){return [c,(o.required||{})[c]];})]))return 'quality_policy_invalid';
 if(q.rubricReviewed){
  var valid=function(a){return Array.isArray(a)&&a.length===5&&a.every(function(x){return typeof x==='string'&&x.trim()&&x.length<=500;});};
  if(!q.policyReviewed||q.reviewSignature!==qualitySignature_(o)||!o.exerciseDesign||q.exerciseSignature!==o.exerciseDesign.signature||!q.exerciseRubrics||codes.some(function(c){return !valid((q.rubricRefs||{})[c]);}))return 'rubric_review_invalid';
  var pairs=(o.selEx||[]).reduce(function(a,e){return a.concat(codes.filter(function(c){return (o.matrix||{})[e+'|'+c];}).map(function(c){return e+'|'+c;}));},[]);
  if(Object.keys(q.exerciseRubrics).length!==pairs.length||pairs.some(function(k){var p=q.exerciseRubrics[k];return !p||!valid(p.en)||!valid(p.ar);}))return 'rubric_review_invalid';
 }
 if((o.candidates||[]).some(function(c){return c.email&&!validMail_(c.email);}))return 'invalid_candidate_email';
 var emails=(o.candidates||[]).filter(function(c){return c.email;}).map(function(c){return String(c.email).toLowerCase();});if(new Set(emails).size!==emails.length)return 'duplicate_candidate_email';
 if(q.roomCount!==undefined&&(!Number.isInteger(q.roomCount)||q.roomCount<1||q.roomCount>20))return 'room_count_invalid';
 return null;
}
function qualityScore_(o,finals){
 var q=o.quality;if(!q||!q.policyReviewed)return null;var codes=o.selComps||[],w=q.weights;
 var missing=codes.filter(function(c){return !Number.isInteger(Number(finals[c]))||Number(finals[c])<1||Number(finals[c])>5;});
 var coverage=codes.filter(function(c){return missing.indexOf(c)<0;}).reduce(function(s,c){return s+w[c];},0);
 var sum=codes.reduce(function(s,c){return s+(missing.indexOf(c)<0?w[c]*Number(finals[c]):0);},0);
 return {score:coverage?sum/coverage:null,coverage:coverage,critical:Object.keys(q.critical||{}).filter(function(c){return missing.indexOf(c)<0&&Number(finals[c])<q.critical[c];}),missing:missing};
}
function candidateJobs_(u){
 if(u.role!=='candidate')return fail_('candidate_only');
 var released={};rows_('Quality_Events').filter(function(r){return r.kind==='release';}).forEach(function(r){released[r.project_id+'|'+r.candidate_id+'|'+r.exercise_id]=r;});
 var submissions=rows_('Candidate_Submissions').filter(function(r){return String(r.email).toLowerCase()===u.email;}),out=[];
 rows_('Projects').filter(function(p){return p.status!=='archived';}).forEach(function(p){
  var o;try{o=JSON.parse(snapshot_(p));}catch(_){return;}
  var c=(o.candidates||[]).find(function(x){return String(x.email||'').toLowerCase()===u.email;});
  if(!c)return;
  var exs=(o.selEx||[]).filter(function(ex){var r=released[p.project_id+'|'+c.id+'|'+ex];return r&&r.status==='APPROVED'&&Number(r.revision)===Number(p.revision);}).map(function(ex){
   var packs=o.exerciseDesign&&o.exerciseDesign.reviewed&&o.exerciseDesign.packs[ex];if(!packs)return null;
   var safe={};['en','ar'].forEach(function(lang){var pack=packs[lang];if(!pack)return;
    var sections=pack.sections.filter(function(s){return ['For the candidate','For all participants','Materials (fictional index data)','Materials: 8 items','Job-specific brief','Candidate task & expected output','للمرشح','لكل المشاركين','المواد (مؤشرات وهمية)','المواد: 8 بنود','موجز خاص بالوظيفة','تكليف المرشح والمخرج المتوقع'].indexOf(s.h)>=0;});
    if(ex==='cbi')sections=[{h:lang==='ar'?'تعليمات المقابلة':'Interview instructions',items:[lang==='ar'?'استعد لعرض أمثلة حقيقية من خبرتك دون كشف معلومات سرية.':'Prepare real examples from your experience without disclosing confidential information.']}];
    safe[lang]={time:pack.time,sections:sections};});
   return {id:ex,pack:safe,submitted:submissions.some(function(s){return s.project_id===p.project_id&&s.candidate_id===c.id&&s.exercise_id===ex;})};
  }).filter(Boolean);
  out.push({id:p.project_id,job:o.title,candidate_id:c.id,exercises:exs});
 });
 return {ok:true,projects:out};
}
function candidateSubmit_(u,b){
 if(u.role!=='candidate')return fail_('candidate_only');
 var id=cleanId_(b.project_id),cid=cleanId_(b.candidate_id),ex=cleanId_(b.exercise_id),text=String(b.response||'').trim();
 if(!id||!cid||!ex||text.length<10||text.length>16000)return fail_('invalid_candidate_submission');
 var job=candidateJobs_(u).projects.find(function(p){return p.id===id&&p.candidate_id===cid;});
 if(!job||!job.exercises.some(function(e){return e.id===ex&&!e.submitted;}))return fail_('submission_not_open');
 append_('Candidate_Submissions',{submission_id:Utilities.getUuid(),project_id:id,candidate_id:cid,exercise_id:ex,email:u.email,response:text,submitted_at:now_()});
 audit_('candidate_submission',id,u,'candidate '+cid+'; exercise '+ex,'','');return {ok:true};
}
function qualityEvents_(u,b){
 var id=cleanId_(b.project_id);if(!id||!projectGranted_(u,id,false)||['admin','manager','viewer'].indexOf(u.role)<0)return fail_('access_denied');
 return {ok:true,events:rows_('Quality_Events').filter(function(r){return r.project_id===id;}),submissions:rows_('Candidate_Submissions').filter(function(r){return r.project_id===id;})};
}
function qualityEvent_(u,b){
 var id=cleanId_(b.project_id),kind=String(b.kind||''),cid=cleanId_(b.candidate_id)||'',ex=cleanId_(b.exercise_id)||'',code=cleanId_(b.competency_code)||'',text=String(b.detail||'').trim();
 if(!id||!projectGranted_(u,id,true)||['admin','manager'].indexOf(u.role)<0)return fail_('access_denied');
 var p=proj_(id);if(!p||p.status==='archived')return fail_('not_found');
 var o=parseJson_(snapshot_(p),null);if(!o)return fail_('corrupt_project');
 var allowed=['release','calibration','conflict','accommodation','consent','retention_review','appeal','validation','idp_review','reassessment'];
 if(allowed.indexOf(kind)<0||text.length<10||text.length>3000)return fail_('invalid_quality_event');
 if(cid&&!(o.candidates||[]).some(function(c){return c.id===cid;}))return fail_('candidate_not_found');
 if(code&&(o.selComps||[]).indexOf(code)<0)return fail_('invalid_competency');
 var status=String(b.status||'RECORDED');if(['RECORDED','APPROVED','OPEN','CLOSED','REVOKED'].indexOf(status)<0)return fail_('invalid_status');
 if(kind==='release'&&(!cid||!ex||(o.selEx||[]).indexOf(ex)<0||!o.exerciseDesign||!o.exerciseDesign.reviewed||!o.quality||!o.quality.rubricReviewed||qualityError_(o)||['APPROVED','REVOKED'].indexOf(status)<0))return fail_('release_not_ready');
 if(kind==='calibration'&&(!validMail_(b.assessor_email)||(o.assessors||[]).every(function(a){return String(a.email||'').toLowerCase()!==String(b.assessor_email).toLowerCase();})))return fail_('assessor_not_found');
 if(kind==='calibration'&&status==='APPROVED'){var a=b.calibration_actual,r=b.calibration_reference;if(!Array.isArray(a)||!Array.isArray(r)||a.length<5||a.length>100||a.length!==r.length||a.concat(r).some(function(x){return !Number.isInteger(x)||x<1||x>5;}))return fail_('calibration_samples_required');var exact=a.filter(function(x,i){return x===r[i];}).length,within=a.filter(function(x,i){return Math.abs(x-r[i])<=1;}).length; text+=' | n='+a.length+'; exact='+exact+'/'+a.length+'; within1='+within+'/'+a.length+'; assessor='+a.join(',')+'; reference='+r.join(',');}
 if(['idp_review','reassessment','appeal','consent','accommodation'].indexOf(kind)>=0&&!cid)return fail_('candidate_required');
 if(['idp_review','reassessment'].indexOf(kind)>=0&&(!code||!Number.isInteger(Number(b.actual))||Number(b.actual)<1||Number(b.actual)>5))return fail_('reassessment_evidence_required');
 if(kind==='reassessment'&&!rows_('Decisions').some(function(d){return d.project_id===id&&d.candidate_id===cid&&d.status==='approved';}))return fail_('baseline_approval_required');
 append_('Quality_Events',{event_id:Utilities.getUuid(),project_id:id,revision:p.revision,kind:kind,candidate_id:cid,exercise_id:ex,competency_code:code,assessor_email:String(b.assessor_email||'').toLowerCase(),actual:b.actual||'',detail:text,status:status,actor:u.email,recorded_at:now_()});
 audit_('quality_'+kind,id,u,'status '+status,'','');return {ok:true};
}

var AC_VIEW_MODES = ['final','selected','all'];
function teamSet_(u,b) {
  if(['admin','manager'].indexOf(u.role)<0)return fail_('read_only');
  var id=cleanId_(b.project_id),cand=cleanId_(b.candidate_id);
  if(!id||!cand||!projectGranted_(u,id,true))return fail_('access_denied');
  var p=proj_(id);if(!p||p.status==='archived')return fail_('not_found');
  var o;try{o=JSON.parse(snapshot_(p));}catch(_){return fail_('invalid_snapshot');}
  if(!(o.candidates||[]).some(function(c){return c.id===cand;}))return fail_('candidate_not_found');
  var mode=String(b.view_mode||'final');if(AC_VIEW_MODES.indexOf(mode)<0)return fail_('bad_request');
  var emails=(Array.isArray(b.managers)?b.managers:[]).map(function(x){return String(x||'').trim().toLowerCase();}).filter(function(x){return x;});
  if(emails.length>5||emails.some(function(x){return !validMail_(x)||x.length>120;}))return fail_('bad_request');
  var uniq={};emails=emails.filter(function(x){if(uniq[x])return false;uniq[x]=true;return true;});
  var ids=(Array.isArray(b.assessor_ids)?b.assessor_ids:[]).map(String);
  var known={};(o.assessors||[]).forEach(function(a){known[String(a.id)]=true;});
  if(mode==='selected'&&(!ids.length||ids.some(function(x){return !known[x];})))return fail_('bad_request');
  if(mode!=='selected')ids=[];
  var H=AC_HEADERS.Team_Access,sh=sheet_('Team_Access'),col=H.indexOf('status')+1;
  rows_('Team_Access').forEach(function(r){
    if(String(r.project_id)===id&&String(r.candidate_id)===cand&&String(r.status)==='active')sh.getRange(r._row,col).setValue('revoked');
  });
  emails.forEach(function(m){append_('Team_Access',{project_id:id,candidate_id:cand,manager_email:m,view_mode:mode,assessor_ids:ids.join(','),status:'active',granted_by:u.email,granted_at:now_()});});
  audit_('team_set',id,u,'candidate '+cand+'; managers '+emails.length+'; mode '+mode,'','');
  return {ok:true,managers:emails,view_mode:mode};
}
function teamGet_(u,b) {
  if(['admin','manager'].indexOf(u.role)<0)return fail_('read_only');
  var id=cleanId_(b.project_id);if(!id||!projectGranted_(u,id,false))return fail_('access_denied');
  var items=rows_('Team_Access').filter(function(r){return String(r.project_id)===id&&String(r.status)==='active';})
    .map(function(r){return {candidate_id:String(r.candidate_id),manager:String(r.manager_email),view_mode:String(r.view_mode),assessor_ids:String(r.assessor_ids||'').split(',').filter(String)};});
  return {ok:true,items:items};
}
function teamResults_(u) {
  if(['line_manager','admin'].indexOf(u.role)<0)return fail_('access_denied');
  var grants=rows_('Team_Access').filter(function(r){return String(r.status)==='active'&&String(r.manager_email||'').trim().toLowerCase()===u.email;});
  var byProject={};grants.forEach(function(g){(byProject[String(g.project_id)]=byProject[String(g.project_id)]||[]).push(g);});
  var out=[];
  Object.keys(byProject).forEach(function(id){
    var p=proj_(id);if(!p||p.status==='archived')return;
    var o;try{o=JSON.parse(snapshot_(p));}catch(_){return;}
    var names={};(o.assessors||[]).forEach(function(a){names[String(a.id)]=String(a.name||'').slice(0,80);});
    var assigns=assignmentRows_(id),allRatings=rows_('Ratings').filter(function(r){return r.project_id===id;});
    var decisions=rows_('Decisions').filter(function(d){return d.project_id===id&&d.status==='approved';});
    byProject[id].forEach(function(g){
      var cand=(o.candidates||[]).filter(function(c){return c.id===String(g.candidate_id);})[0];if(!cand)return;
      var mode=AC_VIEW_MODES.indexOf(String(g.view_mode))>=0?String(g.view_mode):'final';
      var allowed={};String(g.assessor_ids||'').split(',').forEach(function(x){if(x)allowed[x]=true;});
      var dec=decisions.filter(function(d){return d.candidate_id===cand.id;})[0],final=null;
      if(dec){var rj={};try{rj=JSON.parse(dec.ratings_json);}catch(_){}final={decision:String(dec.decision),approved_at:String(dec.approved_at),ratings:rj};}
      var latest={};
      allRatings.filter(function(r){return r.candidate_id===cand.id&&assigns.some(function(a){return a.candidate_id===r.candidate_id&&a.exercise_id===r.exercise_id&&String(a.assessor_email)===String(r.assessor_email);});})
        .forEach(function(r){latest[[r.exercise_id,r.competency_code,r.assessor_id].join('|')]=r;});
      var ar=null;
      if(mode!=='final'){
        ar=Object.keys(latest).map(function(k){return latest[k];}).filter(function(r){
          var v=Number(r.rating);return r.rating!==''&&v>=1&&v<=5&&(mode==='all'||allowed[String(r.assessor_id)]);
        }).map(function(r){return {assessor:names[String(r.assessor_id)]||String(r.assessor_id),exercise:String(r.exercise_id),code:String(r.competency_code),rating:Number(r.rating)};});
      }
      var req={};(o.selComps||[]).forEach(function(c){if(o.required&&o.required[c]!==undefined)req[c]=Number(o.required[c]);});
      out.push({project_id:id,project:String(p.name),job:String(o.title||''),candidate_id:cand.id,name:String(cand.name),view_mode:mode,required:req,final:final,assessor_ratings:ar});
    });
  });
  audit_('team_read','team',u,'viewed '+out.length+' people','','');
  return {ok:true,items:out};
}
/* ===== Public personality submissions (no Google token) =====
 * The ONLY write actions that work without a Google id_token. Each is fully validated on the server,
 * writes one row to its own sheet and one row to Audit_Log, and touches nothing else.
 *   submitPersonalityPublic     -> Personality_Responses  (50 answers, full test)
 *   submitPersonalityFreePublic -> Personality_Free       (first 20 answers, free version: name + email register of who tried it)
 * Apps Script does not expose the visitor IP or headers, so limits use the email and a client-sent UA hash.
 * Script Property PERSONALITY_SALT is created automatically on first use (keep it; changing it resets hashes). */
var AC_PERS_NORM = 'osp_ipip50_2018_n874434', AC_PERS_NORM4 = 'osp_ipip50_2018_n874434_four';
var AC_PERS_TRAITS = ['E','A','C','ES','O'];
var AC_PERS_KEY = '10001010101010101010101010100010101010011110001101'; // item i -> trait TRAITS[i%5]; 1 = positive, 0 = reverse scored (matches personality.js)
var AC_PERS_BLOCKED = ['example.com','test.com','mailinator.com','guerrillamail.com','10minutemail.com','tempmail.com','yopmail.com'];
var AC_PERS_MODES = {
  full:{action:'submitPersonalityPublic',sheet:'Personality_Responses',n:50,needNorm:true},
  free:{action:'submitPersonalityFreePublic',sheet:'Personality_Free',n:20,needNorm:false}
};
var AC_PERS_LIMITS = {emailPerDay:3, uaPerHour:5, totalPerDay:2000, rejectLogPerHour:60, maxBody:4000, scanRows:2100};
function persValidate_(b,bodyLen,mode) {
  var m=AC_PERS_MODES[mode], per=m.n/5;
  if (bodyLen>AC_PERS_LIMITS.maxBody) return {error:'too_large'};
  if (b.hp!==undefined&&b.hp!==null&&b.hp!=='') return {error:'bad_request',honeypot:true};
  var rawName=typeof b.name==='string'?b.name.trim():'';
  if (rawName.length<2||rawName.length>80) return {error:'invalid_name'};
  var name=cleanText_(rawName,80);
  if (name.length<2) return {error:'invalid_name'};
  var email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
  if (!email||email.length>120||!validMail_(email)) return {error:'invalid_email'};
  var domain=email.split('@')[1];
  if (AC_PERS_BLOCKED.some(function(d){return domain===d||domain.slice(-(d.length+1))==='.'+d;})) return {error:'invalid_email'};
  if (b.lang!=='ar'&&b.lang!=='en') return {error:'invalid_lang'};
  var a=b.answers;
  if (!Array.isArray(a)||a.length!==m.n||a.some(function(x){return typeof x!=='number'||!isFinite(x)||Math.floor(x)!==x||x<1||x>5;})) return {error:'invalid_answers'};
  if (b.norm4!==AC_PERS_NORM4||(m.needNorm&&b.norm!==AC_PERS_NORM)) return {error:'invalid_norm'};
  var ok=function(o,lo,hi){return o&&typeof o==='object'&&!Array.isArray(o)&&AC_PERS_TRAITS.every(function(t){return typeof o[t]==='number'&&isFinite(o[t])&&o[t]>=lo&&o[t]<=hi;});};
  if (!ok(b.scores,1,5)) return {error:'invalid_scores'};
  if (!ok(b.pcts,0,100)) return {error:'invalid_pcts'};
  // The client is not a trusted source: recompute each trait mean (reverse keyed) from the answers.
  var sums={E:0,A:0,C:0,ES:0,O:0};
  a.forEach(function(v,i){sums[AC_PERS_TRAITS[i%5]]+=AC_PERS_KEY.charAt(i)==='1'?v:6-v;});
  var scores={};
  for (var i=0;i<5;i++){var t=AC_PERS_TRAITS[i];scores[t]=sums[t]/per;if(Math.abs(scores[t]-b.scores[t])>0.011)return {error:'scores_mismatch'};}
  var ua=typeof b.ua==='string'?b.ua.slice(0,300):'';
  return {clean:{name:name,email:email,lang:b.lang,answers:a,scores:scores,pcts:b.pcts,ua:ua}};
}
function persAudit_(mode,result,id) {
  append_('Audit_Log',{timestamp:now_(),action:AC_PERS_MODES[mode].action,entity:'personality',entity_id:id||'',actor:'public',
    notes:result,request_id:Utilities.getUuid(),before_hash:'',after_hash:'',context:AC_VERSION});
}
function persRejectAudit_(mode,code) { // capped per hour so a flood cannot grow Audit_Log without limit
  try {
    var cache=CacheService.getScriptCache(), key='pers_rej_'+Math.floor(Date.now()/3600000), n=Number(cache.get(key)||0);
    if (n>=AC_PERS_LIMITS.rejectLogPerHour) return;
    cache.put(key,String(n+1),3600);
    persAudit_(mode,'rejected:'+code,'');
  } catch(_) {}
}
function persWrite_(c,mode) {
  var m=AC_PERS_MODES[mode];
  var props=PropertiesService.getScriptProperties(), salt=props.getProperty('PERSONALITY_SALT');
  if (!salt){salt=Utilities.getUuid()+Utilities.getUuid();props.setProperty('PERSONALITY_SALT',salt);}
  var uaHash=c.ua?hash_(salt+'|ua|'+c.ua):'', ipHash='';
  var sh=sheet_(m.sheet), last=sh.getLastRow(), nowMs=Date.now(), total=0, mine=0;
  // Daily counts come from the sheet itself (CacheService entries live at most 6h and can be evicted early).
  if (last>1) {
    var start=Math.max(2,last-AC_PERS_LIMITS.scanRows+1);
    sh.getRange(start,1,last-start+1,3).getValues().forEach(function(r){
      var t=new Date(r[0]).getTime();
      if (isNaN(t)||nowMs-t>86400000) return;
      total++;
      if (String(r[2]).replace(/^'/,'').toLowerCase()===c.email) mine++;
    });
  }
  if (total>=AC_PERS_LIMITS.totalPerDay) return fail_('capacity_reached');
  if (mine>=AC_PERS_LIMITS.emailPerDay) return fail_('too_many_requests');
  var cache=CacheService.getScriptCache(), ukey='persua_'+mode+'_'+uaHash, uaState=null;
  if (uaHash) {
    var raw=String(cache.get(ukey)||'').split('|'), exp=Number(raw[1]);
    uaState=(raw.length===2&&exp>nowMs)?{n:Number(raw[0])||0,exp:exp}:{n:0,exp:nowMs+3600000};
    if (uaState.n>=AC_PERS_LIMITS.uaPerHour) return fail_('too_many_requests');
  }
  var s=c.scores, p=c.pcts;
  // append_ writes only the columns each sheet defines (the free sheet has no Norm or IpHash column).
  append_(m.sheet,{Timestamp:now_(),Name:c.name,Email:c.email,Lang:c.lang,E:s.E,A:s.A,C:s.C,ES:s.ES,O:s.O,
    PctE:p.E,PctA:p.A,PctC:p.C,PctES:p.ES,PctO:p.O,Norm:AC_PERS_NORM,Norm4:AC_PERS_NORM4,AnswersJson:JSON.stringify(c.answers),IpHash:ipHash,UaHash:uaHash});
  var id=String(sh.getLastRow());
  if (uaState) cache.put(ukey,(uaState.n+1)+'|'+uaState.exp,Math.max(1,Math.ceil((uaState.exp-nowMs)/1000)));
  return {ok:true,id:id};
}
function submitPersonality_(mode,b,bodyLen) {
  var v=persValidate_(b,bodyLen,mode);
  if (v.error) {persRejectAudit_(mode,v.honeypot?'honeypot':v.error);return fail_(v.error);}
  var res;
  try {res=mutate_(function(){var r=persWrite_(v.clean,mode);persAudit_(mode,r.ok?'ok':'rejected:'+r.error,r.ok?r.id:'');return r;});}
  catch(err) {persRejectAudit_(mode,'server_error');return fail_('request_failed');}
  return res;
}
function doPost(e){
  try {
    if(!e||!e.postData||!e.postData.contents)return out_(fail_('empty_request'));
    var b=JSON.parse(e.postData.contents);
    var act0=String(b.action||'');
    if(act0==='submitPersonalityPublic')return out_(submitPersonality_('full',b,e.postData.contents.length));
    if(act0==='submitPersonalityFreePublic')return out_(submitPersonality_('free',b,e.postData.contents.length));
    if(act0==='requestAccessPublic')return out_(mutate_(function(){return requestAccessPublic_(b);}));
    if(act0==='accessStatus')return out_(accessStatusPublic_(b));
    var u=auth_(b.id_token,true),act=String(b.action||'');
    if(act==='ping')return out_({ok:true,role:u.role,state:u.state,name:u.name,email:u.email,backend:AC_VERSION,maxJobs:AC_MAX_JOBS,maxCandidates:AC_MAX_CANDIDATES});
    if(act==='requestAccess')return out_(mutate_(function(){return requestAccess_(u,b);}));
    if(!u.role)throw new Error('not_authorized');
    if(act==='accessList')return out_(accessList_(u));
    if(act==='accessDecide')return out_(mutate_(function(){return accessDecide_(u,b);}));
    if(act==='accessInvite')return out_(mutate_(function(){return accessInvite_(u,b);}));
    if(act==='candidateJobs')return out_(candidateJobs_(u));
    if(act==='candidateSubmit')return out_(mutate_(function(){return candidateSubmit_(u,b);}));
    if(u.role==='candidate')return out_(fail_('access_denied'));
    if(act==='team')return out_(teamResults_(u));
    if(u.role==='line_manager')return out_(fail_('access_denied'));
    if(act==='teamSet')return out_(mutate_(function(){return teamSet_(u,b);}));
    if(act==='teamGet')return out_(teamGet_(u,b));
    if(act==='qualityEvents')return out_(qualityEvents_(u,b));
    if(act==='qualityEvent')return out_(mutate_(function(){return qualityEvent_(u,b);}));
    if(act==='catalog')return out_(catalog_());
    if(act==='list')return out_(list_(u));
    if(act==='portfolio')return out_(portfolio_(u,b));
    if(act==='get')return out_(get_(u,cleanId_(b.id)));
    if(act==='assigned')return out_(assigned_(u));
    if(act==='set')return out_(mutate_(function(){return set_(u,b);}));
    if(act==='delete')return out_(mutate_(function(){return delete_(u,cleanId_(b.id));}));
    if(act==='submitRating')return out_(mutate_(function(){return submitRating_(u,b);}));
    if(act==='finalize')return out_(mutate_(function(){return finalize_(u,b);}));
    return out_(fail_('unsupported_action'));
  }catch(err){
    var msg=String(err&&err.message||'error');
    var permitted=['google_login_not_configured','login_required','invalid_login','not_authorized','access_denied',
      'too_many_requests','bad_request','not_found','conflict_reload_project','too_large','not_assigned','incomplete','read_only'];
    return out_(fail_(permitted.indexOf(msg)>=0?msg:'request_failed'));
  }
}
function doGet(){return out_({ok:true,service:'Winners Assessment Center',version:AC_VERSION,login:'google_identity_required'});}
