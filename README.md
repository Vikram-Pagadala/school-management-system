# Bellgrove · School Management System

Organize a school day from one browser-local workspace. [Open Bellgrove](https://vikram-pagadala.github.io/school-management-system/) and choose **Open sample workspace** (public sample account: admin@bellgrove.com). No password or server authentication is used.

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
