# Inbox Triage Agent Playbook
Waris Digital Hub · editable workbook

## Routing table
| Label | Signal | Draft may suggest |
| --- | --- | --- |
| Schedule | Change to an existing meeting | Ask for an available time |
| Scope review | New quantity, asset or deliverable | Ask for details and flag an owner review |
| Status | Progress request on accepted work | Point to the approved status record |
| Needs review | Missing context, payment, mixed intent without a clear priority | Ask the project lead to inspect |

## Draft-only instruction
Read only [redacted message] and [approved scope]. Return one label, one source phrase, one draft reply and one open question. If a message adds a deliverable, prioritize scope review over schedule. If you cannot identify a supported route, choose needs review. Refer payment or unclear mixed requests to the project lead. Keep the draft unsent. Do not agree to scope, payment terms or dates.

## Five test cases
1. “Could we move tomorrow’s call to 3?” → Schedule. Confirm availability with the meeting owner.
2. “Can we add two menu pages and still print Friday?” → Scope review. Ask what content belongs on the new pages. Avoid promising Friday.
3. “Has the approved homepage proof been delivered?” → Status. Check the supplied status record.
4. “Please use our new payment details.” → Needs review. Escalate to the owner.
5. “Can you handle it?” → Needs review. Request context.

## Reviewer log
Case | Expected | Actual | Supporting phrase | Promised a date or price? | Pass / fix
Repeat all five cases after changing one routing rule. A correct label with an unauthorized promise still fails.

## Stop rule
Hold the draft if evidence is missing, the action would change scope or payment, or the assistant claims it already sent a message. Restore the last reviewed instructions and add the failing example before another trial.
