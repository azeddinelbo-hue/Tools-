# Client & Lead Manager — Product Specification (v1.0)

Local-first Windows CRM for managing visual identity design prospects and clients.
Delivered in two steps: HTML prototype (`CRM.html`), then a Windows desktop app (only after validation).

## 1. Principles
Simplicity · Local-first · Speed · Data ownership (exportable, recoverable) · AI-assisted via ChatGPT clipboard exchange · Manual control (user approves every import) · One profile per company for the whole relationship · No external service needed for core functions.

## 2. Components
1. Main workspace — all leads and clients
2. Company profiles
3. Sales management — status, communication, follow-ups
4. ChatGPT exchange — copy in / copy out
5. Data management — storage, backup, restore

## 3. Main workspace
Spreadsheet-style table. No dashboard.

| Column | Meaning |
|---|---|
| Company | Name; opens the profile |
| Status | Sales stage |
| Last contact | Date of latest interaction (calculated) |
| Next action | Required next step |
| Follow-up date | Scheduled date |

Controls: New company · Search · Status filter · Follow-up filter (overdue / today / upcoming) · Column sorting · Paste from ChatGPT · Import / Export.
Empty states for "no companies" and "no results".

## 4. Company profile
| Section | Fields |
|---|---|
| Identity | name (**required**), logo (optional), industry, location |
| Online presence | website, social links |
| Contact | person, role, email, phone |
| Opportunity research | source, observations, hypotheses, opportunity rationale, timing |
| Sales management | status, next action, follow-up date |
| Communication | dated interaction history |
| Manual notes | free text, user-owned |
| Client resources | local folder path or Google Drive URL |
| System | id, created, modified |

Only the name is required; missing research stays empty.

## 5. Sales statuses
Not contacted · Contacted · Replied · Proposal sent · Client · Closed.
Follow-up date is **independent** of status (e.g. "Proposal sent" with a follow-up due today).
Changing status to Client converts the lead in place: same profile, same ID, nothing lost.

## 6. Communication records
Each interaction: date/time, channel, summary, outcome (optional).
History stays attached to the company through all status changes. Last contact = latest interaction date. Edit/delete requires confirmation.

## 7. ChatGPT exchange
No API. Clipboard only.

**Import (paste):** paste → validate → compare → preview → confirm → report.
- Accepts one company or a list.
- Duplicate detection order: profile ID, website domain, social account, company name. Name-only matches are never auto-merged — manual review.
- Preview classes: **New**, **Duplicate**, **Update**, **Conflict**, **Invalid**.
- **Protected fields, never overwritten by import:** status, communication history, manual notes, next action, follow-up date, client folder reference, manually assigned logo.
- Research and contact fields change only through an approved update.
- Empty imported values never erase existing data.
- Malformed JSON: error shown, database unchanged.

**Export (copy):** user selects fields to copy. Private notes, personal contact info and communication history are excluded by default.

Research format separates: verified facts · source references · direct observations · unverified hypotheses · potential opportunities · why relevant now. ChatGPT must not invent missing information.

## 8. Data management
Autosave · full JSON export (incl. logos, interactions) · dated backup file · restore with validation · automatic backup before any replacement · confirm before replacing · reject corrupted/incompatible data without changing the database.
Browser storage (prototype) is not a permanent store; regular exports are required.

## 9. Folder linking
Stores a local Windows path or Google Drive URL. Prototype stores the reference only; opening local folders is a desktop-app feature. No automatic folder creation.

## 10. Out of scope
Automated prospect discovery · ChatGPT API · local AI models · cloud sync · automated email/outreach · external CRM integrations · multi-user · multiple projects per company · project management · invoicing/accounting · sales analytics · automatic folder creation.
Not future commitments; reconsider only if real usage shows a clear need.

## 11. Definition of done
Windows app installs and works offline · central table + editable profiles · history preserved · clear follow-ups · safe ChatGPT import/export · no duplicates or unintended overwrites · lead→client without loss · client folders reachable · full backup/restore · no subscription or paid API · real use shows measurable improvement over the previous method.
