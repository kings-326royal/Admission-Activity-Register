# School Promotional Activity Report

A mobile-friendly app for Sahrdaya College of Engineering and Technology, Office of the Dean of Admissions. Staff can complete the form, select multiple classes, record expenses, attach 3–10 photographs and optionally attach a school acknowledgement or attendance sheet. Combined attachment limit is 15 MB.

## Host on GitHub Pages

1. Extract this ZIP. Upload index.html and config.js to the root of your GitHub repository on the main branch. No build or dependencies are required. Keep the backend files for Google Apps Script setup.
2. In repository Settings → Pages, select “Deploy from a branch”, choose main and / (root), then save.
3. Open the site URL shown in Pages. In its default mode the app downloads a self-contained HTML report with supporting files. It also links directly to the original Google Form for official submission. The download does not submit or prefill that form. Opening the downloaded HTML allows reading, printing and saving its attachments.

## Enable direct institutional collection

This optional mode records reports in a dedicated Google Sheet and stores attachments in Google Drive. It is separate from the existing Google Form response history. Use a college Google Workspace account with institutional sign-in restrictions available.

1. While signed in to the college account, create a standalone project at https://script.google.com. Copy backend/Code.gs into Code.gs. Add an HTML file named Report and copy backend/Report.html into it.
2. Run setup_ once from the editor and approve the Google Sheet and Drive permissions. The execution log shows the new report spreadsheet URL. The script stores the spreadsheet and attachment folder IDs in Script Properties.
3. Choose Deploy → New deployment → Web app. Execute as the deploying college account. Limit access to users in your institution. If this audience is unavailable, keep the default download mode until an institutional administrator provides a suitable deployment. Share the spreadsheet and attachment folder only with the admissions team responsible for reviewing reports.
4. Copy the deployed /exec URL into REPORT_SERVICE in config.js and commit the change to GitHub. The Pages site will display the reporting app. The separate-tab link supports sign-in when the browser restricts embedded Google pages.
5. Verify using a staff account. Submit one clearly labelled test with three dummy photographs; match its reference in the Reports sheet and open its Drive folder. Check that a signed-out or outside account cannot submit. No live submission was performed during packaging.
6. After editing the form, keep index.html and backend/Report.html in sync. The backend copy omits the external config.js script tag. Update the Apps Script deployment to a new version after backend edits.

## Data handling

In download mode the browser processes the report locally and exports an HTML file on request. Reloading the input form clears unsubmitted entries. In direct collection mode the hosted Apps Script receives the fields and files when staff click Submit report. The submitted email is self-reported. GitHub stores the website source; keep staff responses, photographs and credentials out of the repository.
