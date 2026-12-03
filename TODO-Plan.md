# Client & Lead Manager — To-Do Plan

Legend: `[ ]` open · `[x]` done · **GATE** = must pass before moving on.
Scope is frozen to the spec. New ideas go to the Parking Lot at the bottom, not into the plan.

---

## Phase 0 — Product definition (1–2 h)

### 0.1 Product specification
- [ ] Write `Product-Specification.md` (workspace, profile, statuses, communication, scope exclusions)
- [ ] Define the main table columns: Company, Status, Last contact, Next action, Follow-up date
- [ ] Define workspace controls: New, Search, Status filter, Follow-up filter, Sort, Paste, Import/Export
- [ ] Define the 6 statuses (Not contacted, Contacted, Replied, Proposal sent, Client, Closed)
- [ ] State the rule: follow-up date is independent of status
- [ ] State the rule: last contact is calculated from communication records
- [ ] List protected fields (status, history, notes, next action, follow-up date, folder, logo)

### 0.2 Data schema
- [ ] Write `Data-Schema.json`: `database` (schemaVersion), `company`, `interaction`
- [ ] Company: id, name (only required field), logo, industry, location, links, contact, research, sales, notes, clientResources, createdAt, updatedAt
- [ ] Interaction: id, companyId, datetime, channel, summary, outcome
- [ ] Decide ID format (UUID)

### 0.3 Exchange schema
- [ ] Write `Exchange-Schema.json`: accepts one company or a list
- [ ] Research split: verified_facts, sources, observations, hypotheses, potential_opportunities, relevance_reasons
- [ ] Optional fields may be empty; no invented values
- [ ] Add one valid example and one invalid example

### 0.4 ChatGPT instructions
- [ ] Write `ChatGPT-Instructions.md`: discovery prompt
- [ ] Research prompt for a named company
- [ ] Rules: sources required, facts vs hypotheses separated, never invent, JSON only
- [ ] Add prompts for outreach, follow-up, and proposal (used with the Copy-to-ChatGPT export)

### 0.5 Test checklist and mockups
- [ ] Write `Test-Checklist.md` with T01–T20 (id, steps, expected, pass/fail)
- [ ] Sketch the workspace and profile layouts (low-fidelity is enough)

**GATE 0:** You approve interface, workflow, data structure and boundaries.

---

## Phase 1 — HTML prototype `CRM.html` (6–10 h)

### 1.1 Foundation
- [ ] Single standalone HTML file (inline CSS and JS, no network dependency)
- [ ] Persistent storage with versioned schema
- [ ] Unique IDs for companies and interactions
- [ ] Input validation and error handling
- [ ] Verify offline operation

### 1.2 Main workspace
- [ ] Company table (5 columns)
- [ ] Search across names and profile data
- [ ] Status filter
- [ ] Follow-up filter: overdue / due today / upcoming
- [ ] Column sorting
- [ ] New company (name required)
- [ ] Open a profile from the table
- [ ] Empty states (no records, no results)

### 1.3 Company profile
- [ ] Edit identity, links, contact, research, notes
- [ ] Optional logo stored locally and included in backups
- [ ] Status, next action, follow-up date controls
- [ ] Client folder field (local path or Google Drive URL)
- [ ] System info (ID, created, modified) read-only

### 1.4 Communication and follow-ups
- [ ] Add interaction (date/time, channel, summary, outcome)
- [ ] Chronological history
- [ ] Edit and delete interactions with confirmation
- [ ] Last contact auto-calculated
- [ ] Overdue / upcoming detection from dates
- [ ] Status changes never touch history

### 1.5 ChatGPT exchange
- [ ] Paste interface: paste → validate → compare → preview → confirm → report
- [ ] Duplicate detection: ID, website domain, social account, then name
- [ ] Name-only matches go to manual review, never auto-merge
- [ ] Preview classification: New / Duplicate / Update / Conflict / Invalid
- [ ] Protected fields never overwritten by import
- [ ] Empty imported fields never erase existing data
- [ ] Copy-to-ChatGPT: field selection, default excludes private notes, personal contact, history

### 1.6 Data management
- [ ] Autosave
- [ ] Export full database JSON (including logos and interactions)
- [ ] Dated backup file
- [ ] Import/restore with validation
- [ ] Auto-backup before replacing data, with confirmation
- [ ] Reject corrupted or incompatible files without changing the database

### 1.7 Client conversion
- [ ] Status → Client keeps the same profile and ID
- [ ] Folder link saved and displayed
- [ ] No automatic folder creation

### 1.8 Quality pass
- [ ] Interface consistency and form validation
- [ ] Empty and bad inputs
- [ ] Persistence after restart
- [ ] Duplicate detection, backup/restore, offline
- [ ] Usable at several desktop window sizes
- [ ] Create example database backup

**GATE 1:** Every MVP feature present in `CRM.html`.

---

## Phase 2 — Testing and validation (1–2 h + real use)

### 2.1 Acceptance tests
- [ ] Run T01–T20, record results
- [ ] Fix every failure, rerun

### 2.2 Real-world trial
- [ ] Research 5 real opportunities through ChatGPT
- [ ] Import, complete profiles, prepare outreach
- [ ] Record real communication, schedule follow-ups
- [ ] Retrieve information during later interactions
- [ ] Test one lead → client conversion

### 2.3 Measure
- [ ] Time preparation and retrieval before vs. with the prototype
- [ ] Rate follow-up clarity, organization, AI exchange friction

### 2.4 Triage
- [ ] Classify findings: critical / workflow obstacle / usability / non-essential
- [ ] Fix critical and workflow obstacles
- [ ] Non-essential items go to the Parking Lot

### 2.5 Decision
- [ ] Write the validation report
- [ ] Decide: proceed / improve / stop and fix reliability / reevaluate

**GATE 2:** All critical tests pass and real use shows less prep time and clearer next actions. Windows work does not start before this.

---

## Phase 3 — Windows application (conditional)

- [ ] 3.1 Pick the simplest reliable desktop stack; record the reasoning
- [ ] 3.2 Permanent local storage, data directory, migrations, safe writes
- [ ] 3.3 Import the prototype database export with nothing lost
- [ ] 3.4 Native folder open/select, link opening, file dialogs, handle missing folders
- [ ] 3.5 Package: name, icon, version, installer, shortcut, uninstall that handles user data
- [ ] 3.6 Windows acceptance tests (install, offline, restart, folder access, migration, restore, update, uninstall)
- [ ] 3.7 User guide

**GATE 3:** Reliable installable app with no required external service or fee.

---

## Parking Lot (not in scope)
- _Empty. Add ideas here during testing; revisit only if real use shows a clear need._
