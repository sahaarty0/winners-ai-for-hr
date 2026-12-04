# HR by Logic – Beginners Challenge v2
Individual challenge. Choose exactly ONE of three fictional cases, enter name, submit a free-text solution. No group slots.

## Current status
GitHub Pages is a local preview until a new Apps Script web app is deployed. It does not send answers or generate grades. Do not share the preview as the live training link before deployment.

## Central deployment (new private spreadsheet)
1. Create a NEW Google spreadsheet; open Extensions > Apps Script.
2. Replace Code.gs with backend/Code.gs from this folder. Save.
3. In Project Settings > Script Properties, set GEMINI_API_KEY and GEMINI_MODEL using your existing valid Gemini configuration (the actual model must support generateContent and JSON schema output). Do not share or commit the key.
4. Run setupChallenge_ from the editor and authorize. It creates HR Beginners v2, an admin code in HR_BEGINNERS_ADMIN_CODE, and a one-minute processing trigger.
5. Deploy > New deployment > Web app; execute as owner; choose participant access permitted by your Google account. Share /exec with trainees; /exec?view=trainer is the instructor page.
6. Run a controlled test: choose one case, submit, confirm PENDING row in Sheets, check GRADED and validated five marks, check instructor view and CSV. If Gemini fails, check error/model/key/quota and use retry button. Existing games are not affected.

## Scoring
One case, 100 marks: diagnosis 25, HR reasoning 30, sequence 20, feasibility 15, avoid assumptions 10. The server validates each mark and the frontend sums them. Gemini receives the chosen scenario, its anchors, the rubric and answer (not name). It returns five integer marks and Arabic feedback. No automatic score if output is invalid. The score is formative, not a validated professional competency measure. Instructor can view answers and scores, export CSV, and requeue failed evaluations. The AI score is automatically displayed, no instructor approval step.

## Reliability
Submission is stored before grading. One-minute trigger processes up to four items per invocation; actual throughput depends on API limits, execution time, and number of submissions. Three attempts with backoff; error remains visible and can be retried. No fixed participant slots. A public link is not a high-stakes exam system; do not enter real employee details. Private spreadsheet and server-side secret required. Full live end-to-end test pending.
