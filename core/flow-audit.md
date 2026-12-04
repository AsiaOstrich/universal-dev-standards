# Flow Audit Standard

> **Language**: English | [繁體中文](../locales/zh-TW/core/flow-audit.md) | [简体中文](../locales/zh-CN/core/flow-audit.md)

**Version**: 1.0.0
**Last Updated**: 2026-12-04
**Applicability**: Any process in which work items pass through more than one step and can wait between steps: an intake funnel, a review queue, a board, a decision log, a release checklist
**Scope**: universal
**Industry Standards**: none claimed as a whole. Six of the seven questions borrow from outside sources (workflow-net soundness, BPMN 2.0.2 boundary events, Little's Law, the Kanban Guide). The seven-question set and question 4 are this standard's own. See [Sources](#sources)

---

## Purpose

A process can fail in two ways that look different and are often checked as if they were one.

- **A dead step.** Nothing starts it. The step is written down, it has an owner, and it never runs, because the only thing that would start it is a person remembering to.
- **A blocked hold point.** Items go into a list, a status or a queue, and nothing takes them out. Every step runs. The items still wait forever, because no step is the exit of the place where they wait, or nobody acts when they have waited too long.

An audit that checks only the first finds every step started and reports the process complete. The second kind of failure is still there. It was observed this way: one day every step of a process was given a starter and the process was reported complete; the next day a list in that same process held 29 items, 6 of them past its 21-day limit, the oldest 26 days old.

This standard gives the seven questions that find both failures, and splits them into two layers: what can be checked from the process description alone, and what can be checked only by counting items over time.

---

## How this standard is written

UDS defines **activities**; adoption layers **orchestrate** them (DEC-049). This standard defines an audit (an activity). It does not prescribe a registry format, a script, a board, or a schedule. Each requirement says what must be true of a process and its records, never which tool keeps it true. This is the same boundary [deferred-item-exit](deferred-item-exit.md) is held to.

The standard ships **no gate**. Whether anything checks a process against it is the adopting project's decision. [FLA-012](#requirements) exists so that a check offered as evidence is one that has been seen to fail.

---

## Terms

| Term | Meaning |
|---|---|
| **Step** | An action that moves an item from one place to another, or creates it |
| **Hold point** | Any place where an item waits between steps: a list, a status or column, a queue, a folder, a set of open drafts |
| **Terminal hold point** | A place where items stay by design (an archive, a "declined" list). It is terminal only when declared terminal; a hold point nobody declared is not terminal |
| **Starter** | What makes a step run: a schedule, an event (for example a commit), a session being opened, or a person |
| **Exit step** | The step that takes items out of a hold point toward their next place |
| **Time limit** | The longest an item may wait in a hold point: one value for the hold point, or a due date each item carries |
| **Expiry handler** | Who or what acts on an item that has waited past the time limit, and where that item is shown to them |
| **Escape hatch** | A route into a hold point that an item takes because the step it was in could not finish ("could not read it, keep watching it"), so the item skips that step's own criteria |

---

## The seven questions

Layer 1 (**structure**) can be answered from the process description and its records, without counting anything. Layer 2 (**flow**) can be answered only by counting items over a period. Question 1 finds dead steps; questions 2–7 find blocked hold points.

| # | Layer | Finds | Demand | Requirement | Borrowed from |
|---|---|---|---|---|---|
| Q1 | Layer 1: structure | Dead step | For every step: who or what is its starter, what is its start condition, and what is its start mode (scheduled, event, session opened, person). A step started by a person or by a session being opened also names where its pending items are shown | FLA-001, FLA-002 | Workflow-net soundness, "no dead transitions" (analogue) |
| Q2 | Layer 1: structure | Blocked hold point | For every hold point that is not terminal: which step is its exit step, and is that step itself in the step inventory (so Q1 applies to it)? | FLA-003 | Workflow-net soundness, "option to complete" (analogue) |
| Q3 | Layer 1: structure | Blocked hold point | For every hold point that is not terminal: what is its time limit, and who or what handles an item past the limit, and where is that item shown? | FLA-004 | BPMN 2.0.2 timer and escalation boundary events; Kanban Guide service level expectation |
| Q4 | Layer 1: structure | Blocked hold point | Is there an escape hatch? Every route into a hold point is listed as an entry, including the routes taken when a step could not finish | FLA-005 | No external source. Derived in the originating project from one observed case |
| Q5 | Layer 2: flow | Blocked hold point | For every hold point that can be counted: how many items entered and how many left per period, and does every item that left have a destination (an exit step or a declared terminal)? | FLA-006, FLA-007 | Little's Law; Kanban Guide throughput; soundness "proper completion" (analogue) |
| Q6 | Layer 2: flow | Blocked hold point | For every hold point that can be counted: how old is the oldest item, and how many are past the time limit? A source that cannot be read is reported as query failed, never as 0 | FLA-008 | Kanban Guide "Work Item Age" |
| Q7 | Layer 2: flow | Blocked hold point | For every hold point that is not terminal: what is its maximum number of items, and what happens when it is full? | FLA-009 | Kanban WIP limit (Kanban Guide; Official Kanban Guide) |

The "Borrowed from" column is a pointer, not a claim of equivalence. Each source is quoted, with what was and was not read, in [Sources](#sources).

---

## Requirements

| ID | Requirement | Severity |
|---|---|---|
| **FLA-001** | Every step in the process names its starter, its start condition, and its start mode (scheduled, event, session opened, or person). A step whose start mode is missing or "none" is a dead step | error |
| **FLA-002** | A step whose start mode is "person" or "session opened" names a probe that counts its pending items, and a place where that count is shown to the person who must act. A probe that cannot read its source reports that it could not, never 0 | error |
| **FLA-003** | Every hold point that is not declared terminal names an exit step, and that exit step is in the step inventory (FLA-001 applies to it). A hold point is terminal only by declaration | error |
| **FLA-004** | Every hold point that is not declared terminal states a time limit (one value, or "per item" when each item carries its own due date) and names an expiry handler: who or what acts on an item past the limit, and where that item is shown. A limit that is only displayed, with no step that acts on it, has no handler | error |
| **FLA-005** | Every route by which an item enters a hold point is listed as an entry of that hold point, including the routes taken when a step could not finish. An entry that lets an item skip a step's own criteria is either removed, or sent to a hold point of its own that satisfies FLA-003 and FLA-004 | warning |
| **FLA-006** | For every hold point with a readable source, the audit reports, per period, the number of items that entered and the number that left. An inflow that stays above the outflow is reported, because the hold point is growing | warning |
| **FLA-007** | Every item that left a hold point names where it went: an exit step, or a declared terminal hold point. An item that left without a named destination (for example, crossed out) is counted as unaccounted, never as an exit. An item that has reached an end is not still counted in a hold point that is not terminal | error |
| **FLA-008** | For every hold point with a readable source, the audit reports the count, the age of the oldest item, and the number of items past the time limit. A source that cannot be read is reported as "query failed", a state of its own, never as 0 | error |
| **FLA-009** | Every hold point that is not declared terminal states its maximum number of items and what happens when it is full. A hold point with no maximum is reported as having none | warning |
| **FLA-010** | The inventory of steps and hold points matches the process description: each step and hold point the description names is in the inventory, and each one in the inventory is in the description. An audit cannot pass a step it does not know about | error |
| **FLA-011** | An audit report states which of the seven questions it answered. It does not report the process as complete unless all seven were answered for every step and hold point. Answering layer 1 only is reported as "structure checked, flow not measured" | error |
| **FLA-012** | A check offered as evidence for any requirement here has been observed to report failure against a sample built to violate it (the same rule as [DEX-004](deferred-item-exit.md#requirements); it is not restated here) | error |
| **FLA-013** | Every threshold used (a time limit, a maximum, the length of a period) carries its provenance, or is marked uncalibrated | warning |
| **FLA-014** | An audit report names the most recent real item that was followed through the process from entry to end, and the date it was followed; a report with none says so. An inventory shows that the process is written down; following an item shows that it runs | warning |

FLA-005, FLA-006 and FLA-009 are warnings, not errors, because the originating project has not checked them by machine. See [Calibration](#calibration).

---

## Why each question is there

### Q1: a step nobody starts

A step with no starter is listed, owned, and never runs. The start modes differ in one way that matters: a **scheduled** or **event** step runs without anyone; a **session opened** step runs only when someone opens a terminal or a session; a **person** step runs only when someone remembers. The last two look automatic in a description ("checked daily") and are not. FLA-002 asks for the place where the pending count is shown, because a step that depends on memory needs something that reminds.

### Q2: a hold point with no way out

Most lists in a process are hold points. Items wait there between one step and the next. If no step reads a hold point, items that enter it stay. Q2 asks for the exit step by name and requires that step to be in the inventory. An exit step that is not a registered step can itself be dead, and Q1 would never see it.

### Q3: an exit that nobody walks in time

An exit step can exist and still not be taken in time. A time limit without an expiry handler is a number someone can read but nobody acts on. FLA-004 asks for both. BPMN 2.0.2 gives the notation for this: a timer event attached to the boundary of an activity, which turns the normal flow into an exception flow when it fires, and an escalation event that does not abort the activity by default (see [Sources](#sources)). BPMN describes how to model it. That every waiting item must have such a timer is this standard's requirement, not BPMN's.

### Q4: the escape hatch

**This question has no external source.** It was derived in the originating project from one case. Items that could not be processed ("the source could not be read", "the clone failed") were downgraded into a watch list. That watch list had an exit for items that had been read, but the downgraded items could never meet its criteria. So the hold point filled with items that no exit could take. The general shape: a route into a hold point that exists because a step could not finish. It skips that step's own criteria, and it is the easiest place for items to pile up. Q4 asks for every entry route to be listed, so the escape hatch appears in the inventory.

### Q5: what goes in, what comes out

A hold point whose inflow stays above its outflow grows. That follows from counting, not from any theorem. Little's Law adds a second use. Over an observation period, the average number of items in a system L, the average arrival rate λ and the average time an item spends in the system W satisfy L = λW. So L / λ estimates the average wait, and that estimate can be compared with the time limit. When the estimate is above the limit, the limit is not being met on average, even if no single item is visibly overdue yet. FLA-007 adds the reconciliation: every item that left must say where it went. An item that is crossed out, deleted, or "closed" without a destination left the count without passing an exit.

### Q6: the oldest item

A count says how much is waiting; the age of the oldest item says whether anything is moving. The Kanban Guide defines Work Item Age as the time between when an item started and the current date. A hold point of 5 items whose oldest is 90 days old is blocked; a hold point of 50 whose oldest is 2 days old may be fine. FLA-008 also requires an unreadable source to be reported as such. A probe that cannot read its source and prints 0 says that the hold point is empty. See [verification-evidence](verification-evidence.md).

### Q7: a limit, and what happens at the limit

A hold point with no maximum hides congestion: it never says "full". The Kanban method limits work in progress. FLA-009 asks for the maximum and for the action taken when it is reached. One example: a new item may enter only by replacing the oldest, and the replaced item must leave through an exit (Q2), not just disappear (FLA-007).

---

## Examples

The cases below are from the project in which the questions were first used, rewritten without project names. Each one names the question that finds it.

| Case | What happened | Question |
|---|---|---|
| **Two inboxes** | The project had two intake lists. The weekly triage step read only the first; the second was for issues a machine found, and only a status view read it. Three links a person brought in were written to the second list, and the weekly triage never saw two of them | Q2: the second list was a hold point that the exit step did not read |
| **A review date nobody started** | A work list carried a review date. The only thing that showed the date was a status view that nobody had to open. The review happened two days late | Q1: a step whose only starter was a person remembering |
| **A watch list that only filled** | 29 items, 6 of them past the 21-day limit, the oldest 26 days old. The limit was shown in a status view; no step owned it. Items that could not be read were downgraded into the list. There was no maximum | Q3 (no expiry handler), Q4 (escape hatch), Q6 (age), Q7 (no maximum) |
| **Four hold points with no exit or limit** | An inventory of 10 hold points found 4 more of the same shape: a queue for sources that could not be read (no exit), open draft decisions (no limit), leftovers of abandoned work (no exit), tools waiting for a trial (no limit). None held items yet | Q2, Q3: the structure was found before the items piled up |
| **Leftovers still counted as pending** | 2 items whose work had been dropped were still listed as pending; the oldest was 130 days old | Q5: an item that reached an end was still counted in a hold point (FLA-007) |
| **A probe that printed 0** | The probe that counted misfiled links matched one wording only. 23 links filed in a second wording on one day were counted as 0 | Q1, Q6: the probe could not see its source and still printed a number. Its coverage was unknown (see [deferred-item-exit](deferred-item-exit.md) DEX-008) |
| **A close with no next place** | An overdue watch item was closed with a note that it had been adopted, but with neither the release it was scheduled for nor a decision to decline it. The check rejected the close | Q5: an exit that does not name where the item goes next (FLA-007) |

### What changed after the fixes

The watch list got an exit step (every item past 21 days is promoted or dropped that week; "keep watching" is not allowed), its escape hatch was replaced by a queue of its own with an exit and a time limit, and it got a maximum of 20 items, in which a new item can enter only by replacing the oldest. A check now fails any hold point that is not terminal and lacks an exit step, a time limit or a probe. It was seen to fail (an exit cleared to "-") and to pass again after the exit was restored. Two weeks later the watch list held 23 items, the oldest 12 days old, none overdue. It was still above the maximum of 20: the rule forbids net growth but does not force the list down, and nothing checked it (Q7 below).

---

## Calibration

This standard was calibrated on **one process in one project, for two weeks**. That is the same position that later led UDS to reduce another standard ([open-work-tracking](open-work-tracking.md)) to reference only, and it is stated here for that reason.

| Question | Checked by machine in that trial? |
|---|---|
| Q1 | Yes: every step must name a start mode; person and session-opened steps must name a probe and a place it is shown |
| Q2 | Yes: every hold point that is not terminal must name an exit step that is a registered step |
| Q3 | Yes for the limit and the probe. No inventory field names an expiry handler; the person who acts is the owner of the exit step |
| Q4 | No. Handled by a written rule for one hold point ("a source that cannot be read goes to its own queue, never to the watch list") |
| Q5 | Partly. Per-period inflow and outflow were **not** measured. An item that left without a destination was checked for one hold point |
| Q6 | Yes: count, age of the oldest item, number past the limit; "query failed" as a state of its own |
| Q7 | No. A maximum of 20 was a written rule for one hold point, not a check |

The thresholds in the examples (21 days, 14 days, a maximum of 20) are the values that project chose, given with their source; they are not values this standard recommends (FLA-013).

---

## Sources

Each row states what was read in the original and what was not. A row marked "not read" is cited through the source that was read, and says so.

| Claim in this standard | Source | Original read? |
|---|---|---|
| A workflow net is sound iff three requirements hold: option to complete, proper completion, no dead transitions | W.M.P. van der Aalst, K.M. van Hee, A.H.M. ter Hofstede, N. Sidorova, H.M.W. Verbeek, M. Voorhoeve, M.T. Wynn, "Soundness of workflow nets: classification, decidability, and analysis", *Formal Aspects of Computing* 23(3):333–363, 2011, doi:10.1007/s00165-010-0161-4, §5, Definition 5.1 ("Classical soundness") | Yes, the authors' accepted manuscript. Definition 5.1 reads: "Option to complete: ∀M∈R(N,[i]) [o] ∈ R(N,M). Proper completion: ∀M∈R(N,[i]) (M ≥ [o]) ⇒ (M = [o]). No dead transitions: ∀t∈T ∃M∈R(N,[i]) (N,M)[t⟩." Informally (§1.2): "it should be possible to execute an arbitrary activity by following the appropriate route through the WF-net" |
| Soundness was first defined in 1997/1998 | W.M.P. van der Aalst, "Verification of Workflow Nets", *Application and Theory of Petri Nets 1997*, LNCS 1248, pp. 407–426, Springer, 1997; and "The Application of Petri Nets to Workflow Management", *Journal of Circuits, Systems and Computers* 8(1):21–66, 1998 | **Not read.** Cited through the 2011 paper, which attributes Definition 5.1 to both |
| A timer event attached to an activity boundary turns the normal flow into an exception flow when it fires; it can interrupt the activity or not | OMG, *Business Process Model and Notation (BPMN)* Version 2.0.2, formal/2013-12-09, §10.5.4, Table 10.90 "Intermediate Event Types Attached to an Activity Boundary", p. 253 | Yes. "A specific time-date or a specific cycle (e.g., every Monday at 9am) can be set that will trigger the Event. If a Timer Event is attached to the boundary of an Activity, it will change the normal flow into an exception flow upon being triggered." |
| An escalation caught at an activity boundary does not abort the activity by default; an escalation nobody catches is unresolved | Same document, Table 10.90, p. 254; and §10.5.1 "Concepts", p. 234 | Yes. "In contrast to an Error, an Escalation by default is assumed to not abort the Activity to which the boundary Event is attached." and "If no catching Event is found for an error or escalation trigger, this trigger is unresolved." Version 2.0 (formal/2011-01-03) was not read; 2.0.2 states that it "contains a minor change to Clause 15" |
| L = λW | J.D.C. Little, "A Proof for the Queuing Formula: L = λW", *Operations Research* 9(3):383–387, 1961, doi:10.1287/opre.9.3.383 | **Not read** (the copy found was a scanned image with no text layer). Cited through the 2011 paper below |
| For a system observed over [0, T], with L the average number of items in the system, λ the average arrival rate and W the average time an item spends in the system, L = λW holds, including when the system is not empty at 0 and T | J.D.C. Little, "Little's Law as Viewed on Its 50th Anniversary", *Operations Research* 59(3):536–549, 2011, doi:10.1287/opre.1110.0940, §2.1.2 Theorem LL.1 and §2.2.2 Theorem LL.2, pp. 537–538 | Yes. Theorem LL.2: "For a queuing system observed over [0, T] that has 0 < T < ∞, L = λW holds." In LL.2, λ counts the items already in the system at 0 as well as the arrivals, and W counts only the time each item spends inside [0, T] |
| Work Item Age; throughput; WIP must be controlled; a service level expectation is a forecast of how long an item should take | J. Coleman, D. Vacanti et al., *The Kanban Guide*, v2025.5, kanbanguides.org, sections "Defining and Visualizing the Workflow", "Actively Managing Items in a Workflow", "Flow Metrics". Licensed CC BY 4.0 | Yes. "Work Item Age: The elapsed time between when a work item started and the current date." "Throughput: The number of work items finished per unit of time." "Kanban system members must explicitly control the number of work items in a workflow from started to finished." |
| A WIP limit is the maximum number of work items allowed at a time, and can be set per state, person, lane, type of work or whole system | Kanban University, *The Official Kanban Guide* (A4 edition, © Mauvius Group Inc. 2022), section "WIP Limits and Pull", p. 12 | Yes. "The so-called WIP limit, i.e., the maximum number of work items allowed at a time, can be defined per work state(s), per person, per lane, per type of work, for a whole Kanban system, etc." The guide states that the method "is based on Kanban: Successful Evolutionary Change for Your Technology Business, by David J Anderson, 2010" |
| The Kanban method and its WIP limits originate with David J. Anderson | D.J. Anderson, *Kanban: Successful Evolutionary Change for Your Technology Business*, Blue Hole Press, 2010 | **Not read.** Cited through the Official Kanban Guide. Work Item Age is not attributed to this book: it is the Kanban Guide's term |

### How far each borrowing goes

- **Q1 and "no dead transitions"** are analogues, not the same property. Soundness asks whether the *model* allows each transition to fire in some reachable state. Q1 asks whether anything *in practice* starts the step. A step can be live in the model and dead in operation.
- **Q2 and "option to complete"**: a hold point with no exit is a place from which the end cannot be reached, which is what option to complete rules out in the model.
- **Q5 and "proper completion"**: proper completion requires that when a case reaches the end, nothing of it is left elsewhere in the net. FLA-007's last sentence (an item that reached an end is not still counted as pending) is the operational analogue.
- **Q3 and BPMN**: BPMN gives the notation for a timed exception and for escalation. It does not require that every waiting activity carry a timer. That requirement is this standard's.
- **Q5 and Little's Law**: the law relates three averages over a period. It does not say that a growing queue is bad, and it is not used here to say so. It is used only to estimate the average wait from a count and an arrival rate. Over a period that starts with items already waiting, that estimate counts only the time inside the period (Theorem LL.2), so it understates how long the oldest items have waited; Q6 measures that directly.

---

## Related standards

- [deferred-item-exit](deferred-item-exit.md): an item written in a document must leave the document for an exit. This standard starts where that one stops: the place the item arrives at is a hold point, and that hold point needs its own exit.
- [open-work-tracking](open-work-tracking.md) (reference only): properties of a carrier of open work, including release conditions for waiting items.
- [verification-evidence](verification-evidence.md): why a probe that prints 0 is not evidence that nothing is there.
- [class-level-fix](class-level-fix.md): how to show that a check can fail.

---

## Checklist

- [ ] Every step names its starter, start condition and start mode (Q1)
- [ ] Every person or session-opened step has a probe and a place its count is shown (Q1)
- [ ] Every hold point that is not terminal names an exit step that is in the step inventory (Q2)
- [ ] Every hold point that is not terminal has a time limit and an expiry handler (Q3)
- [ ] Every entry route into a hold point is listed, including routes taken when a step could not finish (Q4)
- [ ] Inflow and outflow per period are reported for every hold point that can be counted (Q5)
- [ ] Every item that left names its destination; items without one are counted as unaccounted (Q5)
- [ ] Count, oldest age and number past the limit are reported; an unreadable source says "query failed" (Q6)
- [ ] Every hold point that is not terminal has a maximum and a rule for when it is full (Q7)
- [ ] The inventory matches the process description in both directions
- [ ] The report says which questions were answered, and does not call the process complete on layer 1 alone
- [ ] The report names the most recent item followed from entry to end, and when
