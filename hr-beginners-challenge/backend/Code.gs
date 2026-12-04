// WINNERS HR by Logic – individual challenge. Bind this script to a NEW private spreadsheet.
const HEADERS=['ID','Name','Answers','SubmittedAt','Token','Grades','Feedback'];
const LIMITS=[25,30,20,15,10];
function setupChallenge(){
 const ss=SpreadsheetApp.getActiveSpreadsheet();if(!ss)throw Error('Run from a spreadsheet-bound Apps Script project.');
 const p=PropertiesService.getScriptProperties();p.setProperty('HR_BEGINNERS_SHEET_ID',ss.getId());
 if(!p.getProperty('HR_BEGINNERS_ADMIN_CODE'))p.setProperty('HR_BEGINNERS_ADMIN_CODE',Utilities.getUuid().replace(/-/g,'').slice(0,20));
 let sh=ss.getSheetByName('HR Beginners');if(!sh){sh=ss.insertSheet('HR Beginners');sh.appendRow(HEADERS);sh.setFrozenRows(1);}
 // Admin code is kept in Script Properties; do not publish it.
}
function doGet(e){
 const url='https://raw.githubusercontent.com/sahaarty0/winners-ai-for-hr/main/hr-beginners-challenge/index.html';
 const response=UrlFetchApp.fetch(url,{muteHttpExceptions:true});if(response.getResponseCode()!==200)throw Error('Unable to load interface.');
 const app=ScriptApp.getService().getUrl();let html=response.getContentText().replace('<head>','<head><base target="_top">').replace('href="?view=trainer"','href="'+app+'?view=trainer"').replace('href="?"','href="'+app+'"').replace('$("trainerLink").href=LIVE?"?view=trainer":"?view=trainer";','$("trainerLink").href='+JSON.stringify(app+'?view=trainer')+';');
 return HtmlService.createHtmlOutput(html).setTitle('Winners | HR by Logic – Beginners');
}
function sheet_(){const id=PropertiesService.getScriptProperties().getProperty('HR_BEGINNERS_SHEET_ID');if(!id)throw Error('Run setupChallenge first.');return SpreadsheetApp.openById(id).getSheetByName('HR Beginners');}
function admin_(code){const expected=PropertiesService.getScriptProperties().getProperty('HR_BEGINNERS_ADMIN_CODE');if(!expected||typeof code!=='string'||code!==expected)throw Error('كود المحاضر غير صحيح.');}
function safeText_(s){return /^[=+@\-]/.test(s)?"'"+s:s;}
function row_(sh,id){const last=sh.getLastRow();if(last<2)return 0;const cell=sh.getRange(2,1,last-1,1).createTextFinder(id).matchEntireCell(true).matchCase(true).findNext();return cell?cell.getRow():0;}
function validId_(id){return typeof id==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(id);}
function submitChallenge(r){
 if(!r||r.schema!=='winners-hr-beginners-v1'||!validId_(r.id)||typeof r.name!=='string'||r.name.trim().length<2||r.name.length>100||!Array.isArray(r.answers)||r.answers.length!==3||!r.answers.every(a=>typeof a==='string'&&a.trim().length>=20&&a.length<=3500))throw Error('بيانات التسليم غير صالحة.');
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{const sh=sheet_(),row=row_(sh,r.id);if(row){const old=sh.getRange(row,1,1,7).getValues()[0];if(old[1]!==r.name.trim()||old[2]!==JSON.stringify(r.answers))throw Error('رقم تسليم مستخدم من قبل.');return {token:old[4]};}
 const token=Utilities.getUuid()+Utilities.getUuid();sh.appendRow([r.id,safeText_(r.name.trim()),JSON.stringify(r.answers),new Date().toISOString(),token,'','']);SpreadsheetApp.flush();return {token};}finally{lock.releaseLock();}
}
function gradeValid_(g){return Array.isArray(g)&&g.length===3&&g.every(a=>Array.isArray(a)&&a.length===5&&a.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=LIMITS[i]));}
function listSubmissions(code){admin_(code);const sh=sheet_();if(sh.getLastRow()<2)return [];return sh.getRange(2,1,sh.getLastRow()-1,7).getValues().map(r=>({schema:'winners-hr-beginners-v1',id:String(r[0]),name:String(r[1]),answers:JSON.parse(r[2]),submittedAt:String(r[3]),grades:r[5]?JSON.parse(r[5]):null,feedback:String(r[6]||'')}));}
function gradeSubmission(code,id,grades,feedback){admin_(code);if(!validId_(id)||!gradeValid_(grades)||typeof feedback!=='string'||feedback.length>5000)throw Error('التقييم غير صالح.');const lock=LockService.getScriptLock();lock.waitLock(15000);try{const sh=sheet_(),row=row_(sh,id);if(!row)throw Error('التسليم غير موجود.');sh.getRange(row,6,1,2).setValues([[JSON.stringify(grades),safeText_(feedback)]]);SpreadsheetApp.flush();return {ok:true};}finally{lock.releaseLock();}}
function getMyGrade(id,token){if(!validId_(id)||typeof token!=='string'||token.length>100)throw Error('بيانات الاستعلام غير صالحة.');const sh=sheet_(),row=row_(sh,id);if(!row)throw Error('التسليم غير موجود.');const r=sh.getRange(row,1,1,7).getValues()[0];if(token!==r[4])throw Error('بيانات الاستعلام غير صالحة.');return {grades:r[5]?JSON.parse(r[5]):null,feedback:String(r[6]||'')};}
