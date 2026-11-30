/* Winners Assessment Center responsive navigation smoke test.
   Run: node assessment-center/tests/ui-layout.test.cjs
   Verifies source contracts and JavaScript syntax, not pixel-level visuals. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(source,'Application JavaScript exists');
new Function(source[1]);
const checks=[
 ['Sidebar wraps stage navigation and main content',/class="workspace-layout"[^>]*>[\s\S]*?<nav class="stepper" id="stepper"[\s\S]*?<main id="stage"/.test(html)],
 ['English flows left-to-right',html.includes('html[dir="ltr"] .workspace-layout {direction:ltr;}')],
 ['Arabic flows right-to-left',html.includes('html[dir="rtl"] .workspace-layout {direction:rtl;}')],
 ['Six distinct stage-specific gradient schemes',Array.from({length:6},(_,i)=>html.includes('.step:nth-child('+(i+1)+')')).every(Boolean)],
 ['Raised stage buttons',html.includes('0 4px 0 var(--step-edge)')],
 ['Raised action buttons',html.includes('0 4px 0 #997120')],
 ['Adaptable stage accent palette',Array.from({length:6},(_,i)=>html.includes('body[data-ac-stage="'+(i+1)+'"]')).every(Boolean)],
 ['Stage changes update color system',html.includes('document.body.dataset.acStage = String(state.stage || 1);')],
 ['Three-column tablet navigation',html.includes('grid-template-columns:repeat(3,minmax(0,1fr))')],
 ['Two-column mobile navigation',html.includes('grid-template-columns:repeat(2,minmax(0,1fr))')],
 ['Assessor-only view can expand when sidebar is hidden',html.includes('.workspace-layout:has(> .stepper.hidden) > #stage {grid-column:1;}')],
 ['Language switch retains assessor portal',html.includes('if (acRole === "assessor") acAssessorPortal(); else if(acRole==="candidate")acCandidatePortal(); else if(acRole==="line_manager")acManagerPortal(); else if(managerOpen)openManager(); else if(portfolioOpen)openPortfolio(); else render();')],
 ['Line Manager step sits before Reports with its own colour',html.includes('data-mgr')&&html.includes('.step:nth-child(7)')&&html.indexOf('i === 5 ? mgr')>0],
 ['Keyboard navigation keeps focus styles',html.includes('button:focus-visible')],
 ['Reduced motion option available',html.includes('@media(prefers-reduced-motion:reduce)')]
];
for(const [label,ok] of checks){assert.equal(ok,true,label);console.log('PASS '+label);}
console.log('PASS Application JavaScript parses');
console.log('Completed '+(checks.length+1)+' UI source checks.');
