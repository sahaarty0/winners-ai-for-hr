/* Assessment quality v3.0 — reviewable policy, schedule, anchored scoring and workflow. */
(function(root){"use strict";
function equalWeights(codes){return Object.fromEntries(codes.map((c,i)=>[c,Math.floor(100/codes.length)+(i<100%codes.length?1:0)]));}
function policyErrors(p,codes,required){
 if(!p||p.version!==1)return ["policy_missing"];
 const w=p.weights||{},critical=p.critical||{},errors=[];
 if(!codes.length||Object.keys(w).length!==codes.length||codes.some(c=>!Number.isInteger(w[c])||w[c]<1)||codes.reduce((s,c)=>s+(w[c]||0),0)!==100)errors.push("weights_total");
 if(Object.keys(critical).some(c=>!codes.includes(c)||!Number.isInteger(critical[c])||critical[c]<1||critical[c]>5||critical[c]>Number(required[c])))errors.push("critical_threshold");
 if(!p.jobRef||String(p.jobRef).trim().length<5)errors.push("job_reference");
 if(!p.policyReviewed)errors.push("policy_review");
 return errors;
}
function policySignature(codes,required,matrix,exerciseIds){
 const c=codes.slice().sort(),e=exerciseIds.slice().sort();
 return JSON.stringify([c.map(k=>[k,Number(required[k])]),e,e.flatMap(x=>c.filter(k=>matrix[x+"|"+k]).map(k=>x+"|"+k))]);
}
function weighted(codes,required,ratings,p){
 if(!p||policyErrors(p,codes,required).length)return null;
 const scored=codes.filter(c=>Number.isInteger(ratings[c])&&ratings[c]>=1&&ratings[c]<=5);
 const coverage=scored.reduce((a,c)=>a+p.weights[c],0),sum=scored.reduce((a,c)=>a+p.weights[c]*ratings[c],0);
 const attained=scored.reduce((a,c)=>a+(ratings[c]>=required[c]?p.weights[c]:0),0);
 const critical=Object.entries(p.critical||{}).filter(([c,v])=>scored.includes(c)&&ratings[c]<v).map(([c])=>c);
 return {score:coverage?sum/coverage:null,attainment:coverage?100*attained/coverage:null,coverage,complete:scored.length===codes.length,critical,missing:codes.filter(c=>!scored.includes(c))};
}
function schedule(candidates,exercises,assignments,roomCount,start,groupSize=5,dayEnd=1020,coSched={}){
 const rooms=Array(Math.max(1,Math.min(20,roomCount||1))).fill(start),as={},cs={},out=[],errors=[];
 if(!Number.isFinite(start)||start<0||start>=dayEnd||dayEnd>1440)return {sessions:[],errors:["invalid_daily_window"],end:start};
 const fit=(t,min)=>{let day=Math.floor(t/1440),local=Math.max(start,t%1440);if(local<780&&local+min>720)local=780;if(local+min>dayEnd){day++;local=start;if(local<780&&local+min>720)local=780;}return day*1440+local;};
 const place=(ex,group)=>{
  const aids=[...new Set(group.flatMap(c=>[assignments[c.id+"|"+ex.id],coSched[c.id+"|"+ex.id]].filter(Boolean)))];
  if(group.some(c=>!assignments[c.id+"|"+ex.id])||!aids.length){errors.push("missing_assessor:"+ex.id);return;}
  const earliest=Math.max(start,...group.map(c=>cs[c.id]||start),...aids.map(a=>as[a]||start));
  if(ex.min>Math.max(Math.max(0,720-start),Math.max(0,dayEnd-Math.max(start,780)))){errors.push("exercise_exceeds_day:"+ex.id);return;}
  const room=rooms.map((v,i)=>({i,t:fit(Math.max(v,earliest),ex.min)})).sort((a,b)=>a.t-b.t||a.i-b.i)[0],end=room.t+ex.min;
  out.push({ex:ex.id,candidates:group.map(c=>c.id),assessors:aids,room:room.i+1,start:room.t,end});
  rooms[room.i]=end+10;group.forEach(c=>cs[c.id]=end+10);aids.forEach(a=>as[a]=end+10);
 };
 for(const ex of exercises){if(ex.id==="group"){let n=candidates.length;if(n<4){errors.push("group_minimum_4");continue;}let target=Math.max(4,Math.min(6,Math.round(Number(groupSize)||5)));let k=Math.max(1,Math.ceil(n/target));if(Math.floor(n/k)<4)k=Math.max(1,Math.ceil(n/6));if(Math.floor(n/k)<4){errors.push("group_size_infeasible");continue;}let off=0;for(let i=0;i<k;i++){let size=Math.floor(n/k)+(i<n%k?1:0);place(ex,candidates.slice(off,off+size));off+=size;}}else for(const c of candidates)place(ex,[c]);}
 return {sessions:out.sort((a,b)=>a.start-b.start||a.room-b.room),errors,end:out.length?Math.max(...out.map(x=>x.end)):start};
}
function conflict(sessions){for(let i=0;i<sessions.length;i++)for(let j=i+1;j<sessions.length;j++){const a=sessions[i],b=sessions[j];if(a.start<b.end&&b.start<a.end&&(a.room===b.room||a.assessors.some(x=>b.assessors.includes(x))||a.candidates.some(x=>b.candidates.includes(x))))return true;}return false;}
function bars(code,levels,ar){return [1,2,3,4,5].map(n=>({level:n,items:(levels?.[n]||[]).map(x=>ar?(x.ar||x.en):x.en).filter(Boolean)}));}
function calibration(actual,reference){if(!Array.isArray(actual)||!Array.isArray(reference)||actual.length!==reference.length||actual.length<5||actual.concat(reference).some(x=>!Number.isInteger(x)||x<1||x>5))return null;return {n:actual.length,exact:actual.filter((x,i)=>x===reference[i]).length/actual.length,within1:actual.filter((x,i)=>Math.abs(x-reference[i])<=1).length/actual.length,mae:actual.reduce((s,x,i)=>s+Math.abs(x-reference[i]),0)/actual.length};}
root.ACQuality={equalWeights,policyErrors,policySignature,weighted,schedule,conflict,bars,calibration};
})(typeof window!=="undefined"?window:globalThis);
