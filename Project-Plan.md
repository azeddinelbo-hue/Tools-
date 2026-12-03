# Client & Lead Manager — Complete Project Plan (all stages)

Local-first Windows CRM for visual identity design prospects and clients.
Two builds: **HTML prototype** (validation) → **Windows app** (final, only after validation).
Scope is frozen to this document. New ideas go to the Parking Lot (end).

## Roadmap at a glance

| Stage | Goal | Effort | Output | Gate to pass |
|---|---|---|---|---|
| 0 Definition | Approve what gets built | 1–2 h | 5 reference docs + mockups | You approve interface, data, boundaries |
| 1 Prototype | Working `CRM.html` | 6–10 h | `CRM.html`, example backup | Every MVP feature present |
| 2 Validation | Prove it helps in real use | 1–2 h tests + real use | Validation report | Critical tests pass; less prep time; clearer next actions |
| 3 Windows app | Installable final product | TBD after Stage 2 | App, installer, guide | Reliable, offline, no fees |

Estimate before real-world validation: 8–14 h (planning figure, not a commitment).

---

## Stage 0 — Product definition

**Status:** documents written (spec, schemas, instructions, checklist). Mockups and approval pending.

- [x] `Product-Specification.md` — workspace, profile, statuses, communication, scope
- [x] `Data-Schema.json` — database, company, interaction, schemaVersion
- [x] `Exchange-Schema.json` — ChatGPT format (facts / sources / observations / hypotheses / opportunities / why-now)
- [x] `ChatGPT-Instructions.md` — base rules + discovery, research, update, outreach, follow-up, proposal prompts
- [x] `Test-Checklist.md` — T01–T20 + protection checks
- [ ] Low-fidelity mockups: main workspace, company profile, import preview
- [ ] **GATE 0:** user approval

Decisions already made (redirect if wrong): UUID IDs · fixed channel list (email, phone, meeting, LinkedIn, Instagram, other) · logos stored as embedded images inside the database.

---

## Stage 1 — HTML prototype (`CRM.html`)

Single standalone file; no network needed.

### 1.1 Foundation
- [ ] Inline HTML/CSS/JS, runs offline
- [ ] Persistent browser storage with `schemaVersion`
- [ ] UUIDs for companies and interactions
- [ ] Input validation, error handling
**Done when:** records survive closing and reopening the browser.

### 1.2 Main workspace
- [ ] Table: Company, Status, Last contact, Next action, Follow-up date
- [ ] Search (names + profile data)
- [ ] Status filter; follow-up filter (overdue / today / upcoming)
- [ ] Sort by company, status, dates
- [ ] New company (name only required)
- [ ] Open profile from table
- [ ] Empty states (no records / no results)
**Done when:** any company and its next action is found within seconds.

### 1.3 Company profile
- [ ] Edit identity, links, contact, research, manual notes
- [ ] Optional logo (stored locally, included in backups)
- [ ] Status, next action, follow-up date
- [ ] Client folder field (local path or Google Drive URL)
- [ ] Read-only system info (ID, created, modified)
**Done when:** everything about a company is managed from one profile.

### 1.4 Communication and follow-ups
- [ ] Add interaction (date/time, channel, summary, outcome)
- [ ] Chronological history
- [ ] Edit / delete with confirmation
- [ ] Last contact auto-calculated
- [ ] Overdue / upcoming detection
- [ ] Status changes never touch history; follow-up independent of status
**Done when:** history stays intact through the whole sales process.

### 1.5 ChatGPT exchange (clipboard only)
- [ ] Paste screen: paste → validate → compare → preview → confirm → report
- [ ] Accept one company or a list
- [ ] Duplicate detection: ID → website domain → social account → name
- [ ] Name-only match = manual review, never auto-merge
- [ ] Preview classes: New / Duplicate / Update / Conflict / Invalid
- [ ] Protected from import: status, history, notes, next action, follow-up date, folder, logo
- [ ] Empty imported fields never erase data
- [ ] Copy-to-ChatGPT: choose fields; private notes, personal contact, history excluded by default
**Done when:** data moves both ways with no reformatting, duplicates or unintended loss.

### 1.6 Data management
- [ ] Autosave
- [ ] Full JSON export (incl. logos, interactions)
- [ ] Dated backup file
- [ ] Restore with validation; reject corrupted/incompatible files, database unchanged
- [ ] Auto-backup before any replacement + confirmation
**Done when:** a full export restores completely in another browser.

### 1.7 Client conversion and folder link
- [ ] Status → Client keeps same profile and ID
- [ ] Folder reference saved (prototype stores it only; no opening, no creation)
**Done when:** a prospect becomes a client with no duplicate and no data loss.

### 1.8 Quality pass
- [ ] UI consistency; form validation; empty/bad inputs
- [ ] Persistence, duplicate detection, backup/restore, offline
- [ ] Usable at several desktop window sizes
- [ ] Produce example database backup
- [ ] **GATE 1:** every MVP feature present

---

## Stage 2 — Testing and validation

### 2.1 Acceptance tests (T01–T20, see `Test-Checklist.md`)
Create company · import 5 · reimport identical · import updates · import conflicts · malformed JSON · empty fields · edit profile · logo · add communication · schedule follow-up · search/filter · change status · copy fields · convert to client · link folder · restart · export · restore · offline.
- [ ] Run all, record results, fix failures, rerun

### 2.2 Real-world trial (5 genuine opportunities)
- [ ] Research through ChatGPT → import → complete profiles
- [ ] Prepare outreach; record real communication
- [ ] Schedule follow-ups; retrieve info during later interactions
- [ ] Test lead→client conversion (real, or a separate test record)

### 2.3 Measure vs current method
- [ ] Time to prepare an opportunity (before / with prototype)
- [ ] Time to retrieve company information
- [ ] Follow-up clarity, organization, communication completeness, AI-exchange friction, ease of use

### 2.4 Triage
Critical defects · workflow obstacles · usability improvements · non-essential requests.
- [ ] Fix critical and workflow obstacles first
- [ ] Non-essential items → Parking Lot (MVP does not grow)

### 2.5 Decision (write the validation report)
| Result | Action |
|---|---|
| Functional and useful | Proceed to Stage 3 |
| Functional but inconvenient | Improve prototype |
| Data reliability problems | Stop and fix |
| No meaningful improvement | Reevaluate the design |

**GATE 2:** all critical tests pass AND real use shows less prep time and clearer next actions. Stage 3 does not start before this.

---

## Stage 3 — Windows desktop application (conditional on Gate 2)

### 3.1 Choose architecture
- [ ] Compare options on: Windows fit, install size, performance, data reliability, native folder access, maintenance, reuse of prototype code, no recurring cost
- [ ] Pick the simplest reliable one; record why

### 3.2 Permanent storage
- [ ] Application data directory
- [ ] Reliable local database, versioning and migrations, safe writes
- [ ] Backup/restore preserved; data protected from updates

### 3.3 Migrate prototype data
- [ ] Import the prototype export: profiles, IDs, logos, research, contacts, statuses, communication, follow-ups, notes, folder references

### 3.4 Native Windows features
- [ ] Open existing local folders; select folder via Windows dialog
- [ ] Open website and Google Drive links
- [ ] Native import/export dialogs; sensible window behavior
- [ ] Missing/renamed/inaccessible folder handled without crash; still no folder creation

### 3.5 Packaging
- [ ] Name, icon, version info, executable, installer, shortcut, uninstall
- [ ] Updates and uninstall never silently delete user data
- [ ] Basic user guide

### 3.6 Windows acceptance tests (real or representative Windows)
Clean install · offline launch · app restart · computer restart · open existing folder · invalid folder message · clipboard exchange · prototype migration · backup restore · update keeps records · uninstall handles data.
- [ ] **GATE 3:** reliable installable app, no mandatory external service or fee

---

## Deliverables by stage

| Deliverable | Stage |
|---|---|
| Product-Specification.md, Data-Schema.json, Exchange-Schema.json, ChatGPT-Instructions.md, Test-Checklist.md, mockups | 0 |
| CRM.html, example database backup | 1 |
| Test results, validation report | 2 |
| Windows source code, installer, installation and user guide | 3 |

## Risks and safeguards

| Risk | Safeguard |
|---|---|
| Browser storage loss | Regular JSON backups |
| Duplicate companies | Duplicate detection, manual review |
| AI inaccuracies | Sources, separate hypotheses, user validation |
| Unintended overwrites | Protected fields, import preview |
| Private data disclosure | Selective export to ChatGPT |
| Broken folder references | Validation, clear errors |
| Migration failure | Backups, migration tests |
| Windows install restrictions | Test packaging on Windows |
| Scope creep | Fixed MVP, validation gates |

## Out of scope
Automated discovery · ChatGPT API · local AI · cloud sync · automated email/outreach · external CRM integrations · multi-user · multiple projects per company · project management · invoicing/accounting · sales analytics · automatic folder creation.

## Definition of done
Windows app installs and works offline · central table with editable profiles · history preserved · clear follow-ups · safe ChatGPT import/export · no duplicates or unintended overwrites · lead→client without loss · client folders reachable · full backup/restore · no subscription or paid API · real use shows measurable improvement.

## Immediate next action
Approve Stage 0 (or request changes) → begin Stage 1.1.

## Parking Lot
_Empty. Add ideas here; revisit only if real use shows a clear need._
