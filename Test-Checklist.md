# Functional Acceptance Checklist

Mark Pass/Fail per environment. All critical items must pass before Phase 3.

| ID | Test | Expected result | Prototype | Windows |
|---|---|---|---|---|
| T01 | Create company manually | Valid profile created | ☐ | ☐ |
| T02 | Import five opportunities | Five valid profiles created | ☐ | ☐ |
| T03 | Reimport identical records | No duplicate profiles | ☐ | ☐ |
| T04 | Import updated information | Approved fields updated | ☐ | ☐ |
| T05 | Import conflicting information | Manual review required | ☐ | ☐ |
| T06 | Import malformed JSON | Error displayed; database unchanged | ☐ | ☐ |
| T07 | Import empty fields | Existing information preserved | ☐ | ☐ |
| T08 | Edit company profile | Changes saved | ☐ | ☐ |
| T09 | Add company logo | Logo retained after restart | ☐ | ☐ |
| T10 | Add communication | Dated record saved | ☐ | ☐ |
| T11 | Schedule follow-up | Correct follow-up filter result | ☐ | ☐ |
| T12 | Search and filter | Correct companies displayed | ☐ | ☐ |
| T13 | Change sales status | Communication history preserved | ☐ | ☐ |
| T14 | Copy selected fields | Valid structured output | ☐ | ☐ |
| T15 | Convert lead to client | Same profile retained | ☐ | ☐ |
| T16 | Link client folder | Reference saved | ☐ | ☐ |
| T17 | Restart application | Database retained | ☐ | ☐ |
| T18 | Export database | Valid backup generated | ☐ | ☐ |
| T19 | Restore database | Complete information recovered | ☐ | ☐ |
| T20 | Disconnect internet | Core functions remain available | ☐ | ☐ |

## Extra protection checks (from spec)
- ☐ Import never changes status, history, notes, next action, follow-up date, folder, logo
- ☐ Name-only match goes to manual review, never auto-merges
- ☐ Corrupted restore file rejected; database unchanged
- ☐ Auto-backup created before restore replaces data
- ☐ Copy-to-ChatGPT excludes private notes, personal contact, history by default

## Windows only (Phase 3)
Clean install · offline launch · app restart · computer restart · open existing folder · invalid folder message · clipboard exchange · prototype data migration · backup restore · update keeps records · uninstall handles user data.
