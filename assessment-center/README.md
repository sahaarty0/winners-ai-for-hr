# Winners Assessment Center (prototype)

Bilingual (EN/AR, RTL) competency-based Assessment Center prototype.

- `index.html`: single-file prototype (6 stages: profile, design, people, assessment, integration, reports). Open in a browser. Persistence (db), AI suggestions and downloads work only when hosted as a Claude artifact; otherwise they fall back gracefully.
- `Winners_Assessment_Library.xlsx`: library workbook (competencies, indicators, jobs, questions, training resources, audit log).
- `indicators_ar_deepl.json`: Arabic indicators (DeepL machine translation, draft).
- `training_resources.json`: suggested training topics per competency (EN/AR pairs, draft).

Status: all content (Arabic translations, questions, exercises, thresholds, training topics) is draft pending SME review. Privacy notes mention Egypt PDPL 151/2020 and require legal review.

## Optional Google Sheet backend (v15)

`backend/Code.gs` is an Apps Script web app that stores projects in your Google Sheet and gives three roles via access codes (admin, assessor, viewer).

1. Open the Google Sheet, then Extensions > Apps Script, paste `Code.gs`.
2. Run `setup()` once and authorise. The first admin code is printed in the execution log (shown once, store it).
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
4. Open `index.html` (host it, for example on GitHub Pages), expand "Backend (Google Sheet)" in stage 1, paste the web app URL and your code, press Connect.
5. Add users by running `addUser_('assessor','Name')` and reading the code from the log.

Limits: access codes are shared secrets over HTTPS, not full authentication. Use sample names only until data-protection review (Egypt PDPL 151/2020) is done. Tested only against a mocked backend, not a live Apps Script deployment.

## Status (2026-11-29)
Apps Script backend deployed and tested (ping, list, get, set with 50 KB payload, delete, role checks). Library imported into the Sheet via `importLibrary()` (reads `library_import.json` from this branch). Access codes are shared secrets and are not stored in this repo.
