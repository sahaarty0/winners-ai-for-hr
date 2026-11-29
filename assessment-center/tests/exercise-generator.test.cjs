
/* Offline deterministic checks for seven exercise types. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.resolve(__dirname,"../exercise-generator.js"),"utf8"),w={};
new Function("window",src)(w);
const g=w.WinnersExerciseGenerator;
const input={job:"HR Specialist",context:"Recruitment screening; recommend, do not approve hiring",competencies:[{code:"FC04",en:"Analyzing Information",ar:"تحليل المعلومات",level:2,indicators:[{key:"2:0",en:"Checks data",ar:"يراجع البيانات"}]}]};
const base={time:"30 min",sections:[{h:"Scenario",items:["Original domain scenario"]}]};
for(const id of g.ids)for(const lang of ["en","ar"]){
 const pack=g.build(id,input,lang,id==="cbi"?null:base);
 assert.ok(pack.sections.length>=5);assert.ok(JSON.stringify(pack).includes(input.job));assert.ok(JSON.stringify(pack).includes("L2"));assert.ok(JSON.stringify(pack).includes(lang==="en"?"Checks data":"يراجع البيانات"));
 const next={...input,job:"HR Director",competencies:[{...input.competencies[0],level:5}]};
 assert.notEqual(JSON.stringify(g.build(id,next,lang,base)),JSON.stringify(pack));
}
assert.equal(g.build("unknown",input,"en",base),null);
console.log("PASS seven exercises × two languages, role, level, indicators, changed profiles and unknown exercise.");
