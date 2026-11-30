const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,".."),h=fs.readFileSync(path.join(root,"index.html"),"utf8"),w={};
new Function("window",fs.readFileSync(path.join(root,"report-enhancements.js"),"utf8"))(w);
const t=w.ACReportTools,q=JSON.parse(fs.readFileSync(path.join(root,"qa/ten-job-report.json"),"utf8"));
assert.deepEqual(t.gap(3,4),{gap:0,surplus:1});assert.deepEqual(t.gap(3,2),{gap:1,surplus:0});assert.deepEqual(t.gap(3,3),{gap:0,surplus:0});assert.deepEqual(t.gap(3,null),{gap:null,surplus:null});
assert.equal(t.plan("FC04",3,4,false),null);const p=t.plan("FC04",4,2,false);assert.ok(p.program&&p.system&&p.kpi&&p.owner&&p.review);assert.equal(p.target,4);assert.equal(p.time,90);
const m=t.metrics(q);assert.equal(m.jobs,10);assert.equal(m.people,10);assert.equal(m.completed,10);assert.equal(m.status.Ready,3);assert.equal(m.status.Development,6);assert.equal(m.status["Not Ready"],1);assert.equal(m.bins.reduce((a,b)=>a+b,0),10);assert.equal(m.methods.length,7);
const dash=t.dashboard(q,false,x=>x,x=>x);assert.ok(dash.includes("Bell curve")&&dash.includes("Line")&&dash.includes("Pie"));assert.ok(t.dashboard(q,true,x=>x,x=>x).includes("المنحنى الجرسي"));
assert.ok(h.includes('id="portfolioDashboard"')&&h.includes('id="portfolioPdf"')&&h.includes("w.print()"));assert.ok(!h.includes('id="portfolioCsv"'));
assert.equal(t.metrics({projects:[]}).mean,null);assert.equal(t.distribution(t.metrics({projects:[]})).reference,false);
assert.equal((dash.match(/How to read/g)||[]).length,6);
assert.equal((dash.match(/Current result/g)||[]).length,6);
assert.equal((dash.match(/Management action/g)||[]).length,6);
assert.ok(dash.includes("10 of 10 jobs have 100% coverage"));assert.ok(dash.includes("120 of 120 mapped slots scored"));
assert.ok(h.includes('frame.srcdoc=markup')&&h.includes('const printTitle="Assessment Center"')&&h.includes("disable Headers and footers"));
console.log("PASS gap/surplus, IDP, 10-job dashboard metrics, chart explanations and isolated PDF print wiring.");

const idpSource=h.slice(h.indexOf("function actionableIDP("),h.indexOf("function portfolioDetails("));
for(const lang of ["en","ar"]){
 const render=new Function("state","window","pb","esc","nm",idpSource+";return actionableIDP;")({lang},w,(en,ar)=>lang==="ar"?ar:en,String,x=>x);
 const html=render([{code:"FC04",required:4,actual:2},{code:"FC01",required:3,actual:4},{code:"FC02",required:3,actual:null}],"QA");
 assert.equal(html.split('class="ac-idp-proposal"').length-1,3);
 assert.equal(html.split('class="ac-idp"').length-1,1);
 assert.ok(html.includes("<b>L2</b>")&&html.includes("<b>L4</b>"));
 assert.ok(html.includes(lang==="ar"?"التنفيذ والمتابعة":"Implementation & follow-up"));
 assert.ok(!html.includes("FC01")&&!html.includes("FC02"));
}
assert.equal(h.split(".ac-idp-proposal{border-inline-start:3px solid #B08500;background:#FBF3DC").length-1,2);
console.log("PASS selective IDP highlights in English, Arabic and print CSS.");
