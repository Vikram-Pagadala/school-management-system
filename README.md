# Bellgrove · School Management System

Organize a school day from one browser-local workspace. [Open Bellgrove](https://vikram-pagadala.github.io/school-management-system/) and select **Fill account details**, then **Open sample workspace**. Public sample account: `admin@bellgrove.com` / `Admin#9999`; this local entry screen does not use secure server authentication.

- Dashboard: enrollment, today's attendance, pending and collected fees, upcoming meetings.
- Student directory: synthetic student IDs, aliases, class and status; referential checks.
- Classes: teacher labels, classrooms and capacity.
- Attendance: one mark per learner and date, with edits and removal.
- Timetable: class and room collision checks.
- Assignments and grades: due dates, scores and status.
- Fees: monthly sample ledger and status, no payment processing.
- Announcements and parent meetings: local records; scheduled class/time conflicts.
- WhatsApp drafts: opt-in links for generic reminders. Select only a fixed template, review the message, then choose whether to open WhatsApp, select recipients and send. No personal data, phone numbers, auto-send or delivery tracking.

Theme selection remembers your settings. Quick guide highlights actual controls. On phones record tables become cards. All sample records remain in local browser storage; reset removes your local changes.

## Run and test

Use Node 22+ and any local static server. For example: `python -m http.server 8000`, then open http://localhost:8000. Run `node --test model.test.mjs` and `node --check app.mjs`.

## Privacy and scope

No secure sign-in, database, real student, attendance, or financial records, parent contact fields, payment services, email, or messaging API. Use sample aliases, never real children's or guardian information. WhatsApp links contain fixed generic text only; clicking opens an external service. This is a local learning workspace, not a production school system.

## Contribute

Share ideas in [GitHub Discussions](https://github.com/Vikram-Pagadala/school-management-system/discussions). Read CONTRIBUTING.md before a focused pull request. MIT.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Shared sample account

Open the homepage and sign in with `admin@bellgrove.com` / `Admin#9999`, or select **Fill account details**. This only opens the browser-local sample workspace; it is not secure authentication. Never use real credentials.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.

### Reports & exports
Open **Reports & exports** (or the existing Reports section), select the relevant register and filter by its stored date or month where available. Download CSV or choose **Print / Save as PDF** to open the native browser print dialog. Report totals use the matching local sample records; INR amounts preserve their original units. Export files do not include login details. Avoid using real personal information in this sample workspace.
