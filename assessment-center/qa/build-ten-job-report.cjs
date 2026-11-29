/* Reproducible, isolated ten-job QA. No writes to the live backend. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8");
const h=read("index.html"),j=read("job-document.js"),g=read("exercise-generator.js"),specs=JSON.parse(read("qa/ten-job-fixtures.json"));
const cut=(s,a,z)=>{const i=s.indexOf(a),k=s.indexOf(z,i+a.length);assert.ok(i>=0&&k>i,a);return s.slice(i,k);};
const core=[cut(h,"const COMPS = [","const DEPTS = ["),cut(h,"const DEPTS = [","const SENIORITY = ["),cut(h,"const METHODS = {","// ============ STATE"),cut(h,"function autoMatrix()","function ensureDesign()"),cut(h,"function questionBankBase","// ============ RENDER"),cut(h,"const DCTX = {","// ============ ASSESSOR GUIDE"),cut(h,"const rkey =","function r4()"),cut(h,"function cellRatings(","function r5()"),cut(h,"function reportFor(cid)","function summaryText")].join("\n");
const win={};new Function("window","document",j)(win,{});new Function("window",g)(win);
const out=[];
for(let i=0;i<specs.length;i++){
 const spec=specs[i],cid="QA-C"+String(i+1).padStart(2,"0");
 const state={lang:"en",title:spec.job,dept:spec.dept,company:"Synthetic QA",exerciseContext:spec.scope,selComps:new Set(),selEx:new Set(spec.ex),required:{},matrix:{},indicatorPlan:{},ratings:{},final:{},notes:{},approvedDecisions:{},demoMode:true,assessors:[{id:"a1"},{id:"a2"},{id:"a3"}],candidates:[{id:cid,name:cid}]};
 const f=new Function("state","window","t","L","nm","esc",core+";return {COMPS,DEPTS,EX,WIND,WIND_AR,autoMatrix,validateDesign,matrixCodes,chosenIndicators,buildExerciseDesign,reportFor,candRatings};")(state,win,(k,...a)=>[k,...a].join(" "),o=>o[state.lang],x=>x,x=>String(x??""));
 const lib=Object.fromEntries(f.COMPS.map(c=>[c.code,Object.fromEntries([1,2,3,4,5].map(lv=>[lv,f.WIND[c.code].levels[lv].map((en,k)=>({en,ar:f.WIND_AR[c.code][lv][k]}))]))]));
 const suggested=win.AssessmentJobTools.analyze(spec.jd,f.COMPS,{},f.DEPTS.find(d=>d.id===spec.dept).key,spec.job,lib);
 const levels=spec.focus.map((c,k)=>{const m=suggested.mappings.find(x=>x.code===c);return {code:c,level:spec.required[k],suggested:m?.level??null,source:m?"synthetic_reviewer_adjusted":"synthetic_manual_addition"};});
 state.selComps=new Set(levels.map(x=>x.code));state.required=Object.fromEntries(levels.map(x=>[x.code,x.level]));f.autoMatrix();
 assert.equal(f.validateDesign().length,0,spec.job);const design=f.buildExerciseDesign(true);assert.equal(Object.keys(design.packs).length,3);
 const evidence=[];
 for(let k=0;k<spec.ex.length;k++){
  const ex=spec.ex[k],assessor="a"+(k+1),codes=f.matrixCodes(ex),[scenario,response]=spec.cases[k];
  const ratings=codes.map(code=>{const ix=spec.focus.indexOf(code),score=Math.max(1,Math.min(5,spec.ratings[ix]-(k===2&&ix%3===0?1:0)));
   state.ratings[[cid,ex,code,assessor].join("|")]=score;const ref=f.chosenIndicators(ex,code)[0];
   return {code,rating:score,indicatorReference:ref?.key||"",evidence:"Scripted assessor input; illustrative rating for "+code+". "+response};});
  state.notes[[cid,ex,assessor].join("|")]=response;
  evidence.push({id:ex,assessor,scenario,response,ratings});
 }
 const report=f.reportFor(cid);assert.equal(report.rows.length,spec.focus.length);
 const rows=report.rows.map(x=>{const c=f.COMPS.find(c=>c.code===x.code);return {code:x.code,en:c.en,ar:c.ar,required:x.req,actual:x.fin,gap:x.gap,methods:Object.fromEntries(f.candRatings(cid,x.code).map(v=>[v.ex,v.v]))};});
 const methods=spec.ex.map(ex=>{const vals=rows.map(x=>x.methods[ex]).filter(v=>v!==undefined);return {id:ex,average:vals.reduce((a,b)=>a+b,0)/vals.length,rated:vals.length,expected:f.matrixCodes(ex).length};});
 const expected=methods.reduce((n,m)=>n+m.expected,0),complete=methods.reduce((n,m)=>n+m.rated,0),met=rows.filter(x=>x.gap>=0).length;
 assert.equal(expected,complete);for(const x of rows)assert.ok(Object.keys(x.methods).length>=2);
 const illustrative=met===rows.length?"Ready":rows.some(x=>x.gap<=-2)?"Not Ready":"Development";
 out.push({id:"QA-J"+String(i+1).padStart(2,"0"),job:spec.job,jobAr:spec.jobAr,dept:spec.dept,company:"Synthetic QA",jd:spec.jd,scope:spec.scope,reviewedLevels:levels,candidates:[{id:cid,name:cid,status:"Simulation",decision:"Pending — illustrative "+illustrative,rated:rows.length,total:rows.length,met,complete,expected,rows,methods,evidence}]});
 console.log("PASS "+spec.job+" / 3 exercises / "+rows.length+" competencies / "+complete+" scores / "+illustrative);
}
assert.equal(out.length,10);assert.equal(new Set(out.flatMap(p=>p.candidates[0].methods.map(m=>m.id))).size,7);
const output={simulation:true,version:"2.5",totalJobs:out.length,offset:0,nextOffset:null,projects:out};
const filename=path.join(root,"qa/ten-job-report.json");
if(process.argv.includes("--write"))fs.writeFileSync(filename,JSON.stringify(output,null,2));
else assert.equal(JSON.stringify(JSON.parse(fs.readFileSync(filename,"utf8"))),JSON.stringify(output),"QA report out of date; regenerate with --write");
console.log("PASS 10 job reports, 30 exercise sessions, 7 method types, 120 rating slots.");
