# HR by Logic – Beginners Challenge
Individual training game. All participants use the same URL, complete three fictional cases, and write their own solutions. No groups or fixed participant slots.

## GitHub Pages
- Trainee: https://sahaarty0.github.io/winners-ai-for-hr/hr-beginners-challenge/
- Trainer: https://sahaarty0.github.io/winners-ai-for-hr/hr-beginners-challenge/?view=trainer

The static version saves drafts locally and exports JSON. Trainers import multiple files, score manually, and export CSV. No remote transmission or automatic text grading. Trainer data stays in the browser; export CSV to retain a copy of scores.

## Scoring
Each case: diagnosis 25, HR reasoning 30, sequence/priorities 20, feasibility 15, avoiding unsupported assumptions 10. Final score = arithmetic mean of all three case scores. Suggested training bands: under 50 foundational support; 50–under 70 beginner; 70–under 85 proficient beginner; 85–100 ready for next training level. These are formative, not psychometrically validated.

Trainer anchors:
- Recruitment: test workload, territory allocation, targets and delivery bottlenecks before approving hiring. Do not assume headcount is the sole cause.
- Personnel: verify attendance and assignments, hear employee and supervisor, check applicable rules and authority, document and escalate before sanctions. Do not prescribe a penalty without facts.
- Performance: compare like-for-like work and quality, establish goals and coaching, define a review period and measurable improvement criteria. Do not assume dismissal is justified.
- For each criterion, award zero for absent or contradicted reasoning, approximately half for partial evidence, and full marks for coherent case-grounded evidence. Accept defensible alternatives.

## Optional centralized deployment
Create a NEW private Google spreadsheet, open Extensions > Apps Script, paste backend/Code.gs, save, run setupChallenge and authorize. Copy HR_BEGINNERS_ADMIN_CODE from Project Settings > Script Properties privately. Deploy as Web app, execute as owner, set access as appropriate for participants. Share the deployed /exec URL, not the static GitHub page, for central submission. Add ?view=trainer to the /exec URL for trainer review. Avoid real employee data. Never publish the admin code or sheet. There is no fixed participant cap in code, but Google service quotas apply. The backend is not deployed or end-to-end tested yet. No Gemini grading is configured.

## Checks
JavaScript source parses; scores 0, 100, mixed 66.7, invalid out-of-range and all level boundaries checked. Live deployment and full browser interaction require separate verification.
