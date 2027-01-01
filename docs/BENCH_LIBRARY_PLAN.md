# Bench Wiring library and Rhizo Edge integration plan

Approved on 2026-12-31. This plan covers a coordinated breaking release of both projects. See the [isolated rehearsal report](LIBRARY_RELEASE.md) for verified scope and open discrepancies.

## Decision

**A bench points to a specific revision of a state. A run points to a specific revision of a procedure.** Saving a document creates a revision. It never silently changes the recorded wiring or the instructions someone is following.

Two owner-chosen, logged exceptions keep this pinning. A bench can follow one state document, so each published save becomes its record (`bench.assign` with `automatic: true`). An active run continues on each saved revision of its procedure as a new run: the old run is closed as `superseded` and names its successor, marks carry over only for steps that did not change, and each run still points to one revision.

For example, the EIC-406 bench has revision 3 of the M11 state installed. The author saves revision 4 with a different layout. "Open bench" still shows revision 3. Opening the document shows revision 4 with a link to compare it with revision 3. After checking the physical assembly, the owner can record revision 4 as current. Revision 3 remains available in the bench history.

This removes the special current-state file, separate storage for previews, copies of procedures made solely to repeat them, and progress reconstruction from file changes. Keep one editor, one wiring model, one document service and one public API. The only reader of v1 data in the new design is a one-time migration tool outside the application.

## Domain model

| Object | Stored information | Rule |
| --- | --- | --- |
| Bench | ID, display name, description, optional current revision ID, version | Represents an independently maintained physical assembly. A missing record means unknown wiring |
| Document | ID, type, optional bench ID, status, optional expiry, latest revision ID, version | Keeps its identity across renames, publication and archival |
| Revision | ID, document ID, creation time, complete content, optional source revision and step | Immutable. Resolves without replaying edits or fetching a moving source |
| Run | ID, procedure revision, optional bench and starting state revision, status, marks, version | Each execution has independent progress and history |
| Measurement | ID, actual result, source, time, revision, optional run, step, action, series and attachments | Preserves the exact context in which the result was recorded |

Use stable opaque IDs. A document name, filename or URL never acts as a key. Preserve device, contact and wire IDs inside the drawing. Give steps and actions stable IDs too. Display ordinal numbers to people. Store revision and item IDs in references so reordering a procedure cannot reassign a result.

A bench can contain multiple controllers. A controller can move between benches. Keep Node, Hub, plant, milestone and firmware identities entirely in Rhizo Edge. A procedure can be shared across benches. A run records where it actually took place when known.

### JSON v2

Define one portable content schema for validation, import, export and revision storage. The common layout includes localized text, devices, wires, power, warnings, exclusions and constraints. Preserve optional languages, imported source data, geometry, settings and step overrides.

- A `state` describes one layout without steps. Its scope is `whole` or `partial`. A subsystem drawing is useful on its own. Only a whole state can replace a bench record.
- A `procedure` adds ordered steps, actions, layout differences, expected results and stop conditions. Allow an empty procedure while drafting. Require a usable first step before a run starts.

Keep library status, retention, current bench assignment, progress and measurements outside the portable content. Import creates a new document by default. Updating an existing one requires an explicit ID and expected version. A separate library backup preserves all relationships and history.

**Make the meaning of electrical evidence explicit.** Today [conducts and asProcedure](../tools/bench-wiring/src/model.ts) interpret missing evidence differently depending on document kind. For v2, represent planned, unverified, inferred, observed and verified links explicitly. During import, map missing v1 evidence on ordinary proposed links to `planned` and on recorded physical links to `unverified`. Preserve explicit evidence and independent placement confirmations. Use the same analysis engine with an explicit design or physical-record context. Planned links may participate in design checks. Only eligible verified links can establish recorded continuity. Publishing, copying, marking a step or assigning a revision cannot upgrade evidence.

### Document lifecycle

Use `draft`, `published` and `archived` as library statuses. Publication keeps a document in the local library. It does not expose it on the network. The archive hides inactive documents from normal search and supports restoration.

| User action | Result |
| --- | --- |
| Create | Choose state or procedure and start empty, from a revision or from a selected step |
| Save or rename | Append a revision to the same document. Preserve translations and references |
| Duplicate | Create an independent document with provenance and no runs, results or current assignment |
| Publish draft | Change status in place and clear expiry. Keep ID, URL, revision and results |
| Reassign | Change the bench of an ordinary document. Preserve historical run and measurement context |
| Make a procedure | Create a procedure using a state as its starting layout. Leave the state intact |
| Extract a state | Resolve the shared layout or a selected step, choose test leads explicitly and omit expectations and marks |
| Repeat procedure | Start a new run at a chosen revision. Keep earlier runs intact |
| Archive or restore | Change visibility while retaining links and history |

Default to durable personal drafts. Offer explicit expiry for disposable proposals, with seven days suggested for that workflow. Show the deadline and a "Keep" action. Editing never extends expiry silently. Exclude drafts with runs, measurements, series or other retained references from automatic deletion. Explain why they were kept. Defer permanent deletion of published records.

### Recording the current state

1. Select the bench and a published whole-state revision belonging to it. Assign an unbound state explicitly first. For another physical bench, copy the design and clear physical claims on the copy. A procedure step can produce a candidate state through the existing [snapshot logic](../tools/bench-wiring/src/current.ts).
2. Compare the candidate with the recorded revision. Show additions, removals, changed endpoints, power, test leads and uncertain links. Flag first recording as unknown starting wiring. Never silently merge a partial diagram into a bench.
3. Require the owner's confirmation of actual wiring and explicit approval to replace the record. An agent must obtain this approval before submitting the change. A completed run grants no such permission.
4. In one transaction check the bench version, document ownership, status, scope and exact candidate revision. Update the pointer and append a history event with the previous and new revisions, actor and time. On conflict, refresh the comparison and ask for approval of the revised change.
5. Reject archival or reassignment of a document while a bench points to it. Restoring an older revision uses the same approval path and retains all intervening history.

Bench selection is a local UI preference. Require an explicit bench ID for bench operations. No global default, reserved document name or fallback to another bench is needed.

## Storage and change tracking

Use one local SQLite database per Bench Wiring installation. Store complete revision content as JSON and use relational constraints for identities, references and versions. Keep ordinary reads simple. There is no need to normalize individual pins and wires or reconstruct drawings from a sequence of edits.

The reason to replace directly editable working files is transactional consistency. Recording a mark and its history, or switching a bench and recording the prior revision, must succeed together. The trade-off is that Git and generators now exchange JSON through explicit import and export. The server owns all writes to the live library.

- Keep measurements, attachments, acquisition sessions and raw frames in the same backup boundary. Start with SQLite blobs for attachments and batches of frames for series. Benchmark sustained recording and backup size before release.
- Write a durable change log in the same transaction as each mutation. Include a monotonic cursor, unique event ID, event type, time, actor and affected IDs. Read current values from the records themselves. A restart must not lose actions waiting for synchronization.
- Keep marks and reversals per run. Distinguish an explicit action from completion calculated from its children. Keep `completableBy` constraints. Progress never changes document revisions or invalidates an ongoing series.
- Use separate version checks for documents, benches and runs. Require `If-Match` on contested updates and idempotency keys for retryable creation and commands. An identical retry must not duplicate a run, mark or measurement.
- Use a single configured data location, a consistent backup procedure and a tested restore command. Keep the Hub database independent.

## Navigation and agent API

Show the selected bench, document title and context in the header. Useful examples are "Recorded v3 · Viewing v4" and "M11 · Run in progress · 1/19". Collapse the bench selector when there is only one choice. Keep creation behind a separate "+" button.

Use one searchable document list for quick switching and full library management. Quick access shows the recorded state, unfinished runs and recent documents. The library adds filters for bench, type and status, sorting, archive access and row actions. "Bench states", "Procedures" and "Drafts" are views of the same records. Include shared procedures in bench searches. Offer "Resume" and "Start new run" separately. Show a run's progress alongside its revision.

The following proposed paths share the `/api` prefix. Publish discovery metadata, schemas, operation descriptions, catalog links and browser URLs. The UI and agents use the same commands and validation rules.

| Resource | Responsibility |
| --- | --- |
| `/benches`, `/benches/{id}` | Discover and manage physical benches |
| `/benches/{id}/current` | GET returns the recorded revision or an explicit absence and ETag. PUT assigns an approved revision with a precondition |
| `/documents`, `/documents/{id}` | Search, create, read and update content or lifecycle metadata |
| `/documents/{id}/revisions`, `/revisions/{id}` | List history and retrieve exact content |
| `/runs`, `/runs/{id}`, `/runs/{id}/marks` | Start, resume and finish a run, set or remove marks |
| `/measurements`, `/instruments` | Record actual results, retain attachments and bind instrument series to their sources |
| `/events?after=...&wait=...` | Read or wait for changes after a cursor, optionally filtered by bench, run or actor |
| `/diagnostics`, `/assembly`, `/proposals` | Validate, compare and prepare a guide or draft against an explicit baseline |

A proposal calls the shared diagnostics and document services. Keep validation without saving available. Return structured errors, untested conditions, source revision IDs and `browserUrl`. An agent can discover a bench, read its recorded revision, prepare a proposal, start a run and wait for a human mark using the same API. If the bench changes during work, show the difference before the next dependent action. When the intended bench is ambiguous, ask for a selection.

## Rhizo Edge integration

Keep `rhizo-wiring-sync` optional. Bench Wiring knows nothing about Rhizo Edge. The Hub can continue using its last synchronized copy with a visible freshness indicator while Bench Wiring is offline.

| Area in Rhizo Edge | Required change |
| --- | --- |
| `docs/wiring/links/nodes.json` | Bind each Node to a bench ID and explicit controller and Component instance IDs. Validate the mapping after each assignment. Report missing or mismatched parts without guessing replacements |
| `crates/wiring/src/main.rs` and `export.rs` | Read the assigned revision and a generic connectivity report from Bench Wiring. Replace the indirect use of a solder-board proposal to derive connectivity. Keep catalog and picture lookup shared |
| `crates/wiring/src/progress.rs` and `history.rs` | Consume ordered events by cursor. Include run, revision and stable item IDs. Forward only permitted summaries and mapped facts. Keep raw frames and private notes local |
| Hub notification storage and API | Persist the upstream cursor and deduplicate by installation and event ID, plus fact type when one event produces several facts. Advance only after successful processing. Preserve earlier observer events, acknowledgement state and notification history |
| Hub setup, catalog, desktop UI and Tauri link checks | Replace filename concatenation with validated browser links. Update the allowed destination patterns, fixtures, offline behavior and stale indicators |
| `scripts/bench`, `tools/bench-dmm` and capture import | Wait for human actions by run ID and cursor. Bind measurements to pinned revisions. Verify instrument ingestion and interruptions end to end |
| `scripts/wiring`, Git exports, catalog checks and agent guides | Generate v2 documents, import explicitly, and map Rhizo Edge catalog keys to library IDs in Rhizo Edge. Update CI and remove instructions to edit the live storage directory |

Use a consistent initial snapshot with a high-water cursor, then request events after that cursor. Resume safely after disconnects. Sync only explicitly selected benches, published procedures and eligible evidence. Keep private drafts local. A later publication must make eligible existing results discoverable without inventing a new measurement time. The Hub's hardware manifest and live telemetry remain authoritative for device operation.

## One-time migration

### Observed data and limits

The following baseline comes from the running library and the local Rhizo Edge wiring directory on 2026-12-31. Recount at cutover. These numbers are checks for this installation only.

| Source | Observed | Required treatment |
| --- | --- | --- |
| Current bench | EIC-406, 17 devices, 22 wires | Create one bench and a whole state. Point it at the imported revision. Preserve the previous file separately |
| Active procedures | M10 12/12, M11 1/19, P 4390 6/6 | Preserve every saved step and action mark. M11 must resume at its first incomplete action |
| Rhizo Edge archive | 36 procedure JSON files | Import with archived status. Include them in reference checks and restoration tests |
| Measurements | Six P 4390 records referring to two stored source snapshots | Preserve both snapshots. Each differs from the latest procedure beyond progress and timestamps |
| Instrument data | Eight series metadata files, eight frame logs and two JPEG attachments | Validate identities, frame order, counts, attachment bytes and links independently of displayed measurements |
| Expiring proposals | Inventory pending | Read the configured preview store from a protected copy before any cleanup. Preserve recoverable content and original timestamps |
| Hub history and external backups | Inventory pending | Export observer events, links, mappings, retained backups and notification state before cutover |

**Known discrepancy.** Series `22710e2...` has a `savedAs` reference beginning with `fa8e9cc317a4`. Its target was absent from both the six local measurement records and the API list. A filename search in the local Git history returned no match. Another series has no source or saved measurement. Keep both series and all raw data. Check backups and Hub evidence. Record any unresolved reference explicitly in the migration report. Never manufacture a measurement from frames, a Hub summary or an expected value.

The present [server](../tools/bench-wiring/server.mjs) keeps only the last 200 progress changes per key in memory. Saved marks, [measurement snapshots](../tools/bench-wiring/measurements.mjs) and Hub events may preserve different portions of history. A complete timeline cannot be guaranteed from the current files alone.

### Import and reconciliation procedure

1. **Inventory before shutdown.** Locate the actual diagram, archive, preview, measurement, series and backup paths, including Docker volumes. Quiesce editors, agents and bridges. Finish or explicitly interrupt recordings. Export available in-memory marks before stopping the old process. If needed, use a one-time extraction step. Capture a consistent Hub backup and an inventory with byte counts and checksums. Protect original data from expiry and writes.
2. **Build a separate target.** Run the converter on copies into an empty database. Keep a migration manifest mapping source identities and revisions to target IDs for both projects. Include previous-state backups, retained snapshots and sources whose original drafts expired. Never infer identity from title alone.
3. **Convert content.** Preserve all locales, endpoints, order, original metadata and evidence. Resolve historical links only when supported by data. Retain the original bytes and source identifiers in the migration archive. Do not assign an unknown historical state to today's bench revision.
4. **Recover progress conservatively.** Import persisted marks as a baseline for each evidenced execution. Preserve action-level marks even on incomplete steps. Retain available Hub and server events with original times, authors and provenance. Do not infer extra runs, timestamps, actors or physical checks. Keep incomplete history explicitly marked as such.
5. **Reconcile measurements and series.** Resolve each source against its exact saved revision. Link a run only when supported by the evidence. Verify contacts, units, values, timestamps, attachments and raw frames. An unsaved series stays a series. Preserve unresolved original references in the audit report.
6. **Migrate Rhizo Edge references.** Update Node bindings, catalog links and event references using the same manifest. Preserve original historical facts and deduplication identities. Initialize synchronization at the reconciled boundary. Historical imports must not send fresh alerts or duplicate completed runs.
7. **Verify before switching.** Compare inventories, logical layouts, electrical findings, marks and histories. Account for every source record, including rejected inputs. Block cutover on unexplained loss, silent reassignment or unresolved discrepancies without an explicit disposition. Restore a backup in isolation and repeat the import to verify deterministic mapping and counts.
8. **Switch together.** Rehearse on isolated copies, then repeat against the final frozen data. Deploy both releases, verify read-only results, confirm the first synchronization and only then reopen writes. Retain immutable backups and the migration report outside the running services. Remove the converter from the runtime distribution.

If verification fails before reopening writes, restore both prior releases with their matching stores and Hub cursor. If writes have resumed, freeze and export the new changes before recovery. Reconcile them explicitly to avoid losing work. Never start a previous binary against the new database.

## Implementation sequence

Each phase is a reviewable unit. Develop against disposable stores. Keep production on the existing release until the coordinated cutover.

| Phase | Deliverable | Exit check |
| --- | --- | --- |
| 1. Contracts and fixtures | Agree on v2 content, evidence semantics, IDs, event payloads, retention, synchronization and backup boundaries. Record decisions in both repositories | Shared examples cover a blank bench, partial state, two benches, repeated runs, a stale assignment and an expired source |
| 2. Storage and converter | Implement the SQLite service, immutable revisions, transactions, backup and one-time importer | Dry run reports every record and discrepancy. A restored copy passes referential and content checks |
| 3. Bench Wiring API | Implement document, bench, run, evidence, analysis and change APIs. Replace special paths in comparison, assembly and proposals | Conflict, authorization convention, retry, disconnect, restart and isolation tests pass. No generic save can change recorded wiring |
| 4. Editor and library | Replace both old pickers, implement lifecycle actions, revision comparison, run controls and localized messages | Chromium tests cover keyboard access, narrow screens, large lists, unsaved edits, expiry, two tabs and M11 resume |
| 5. Rhizo Edge clients | Update sync, Hub history, UI, generators, scripts, instrument workflows, tests and documentation | Two benches and two runs remain distinct. Offline recovery, replay, missing mappings and publication do not duplicate events or notifications |
| 6. Rehearsal and release | Run the full migration, verify rollback, remove old readers and routes, update deployment and operational instructions | Both projects pass checks on copies. A final inventory and signed-off discrepancy report precede the production switch |

Phases 4 and 5 can proceed independently once the API contracts and fixtures are stable. Update [architecture](ARCHITECTURE.md), [decisions](DECISIONS.md), [invariants](INVARIANTS.md), [agent workflow](AGENT_GUIDE.md), [authoring guide](JSON_AUTHORING_GUIDE.md), deployment instructions and repository rules in the implementation changes that replace their respective contracts.

### Release acceptance

- [ ] Saving revision 4 leaves a bench on revision 3. A stale assignment fails. Restoring revision 3 creates an auditable change.
- [ ] Two benches may use the same local device IDs without crossing assignments, comparisons, runs or measurement histories.
- [ ] Publishing keeps the document ID. A copy has no inherited progress. Extracting a step preserves the source and never infers verification.
- [ ] Two executions of one procedure retain separate marks, actors and results through edits, reconnects and restarts.
- [ ] M10, M11, P 4390, archived procedures, attachments, exact measurement sources and all inventoried series reconcile with the source inventory.
- [ ] Every recoverable historical fact is retained. Missing facts are identified. Hub replay causes no duplicate events, repeated notifications or invented evidence.
- [ ] The library works with Rhizo Edge absent. The Hub works with Bench Wiring offline. Both use a single supported contract when connected.
- [ ] Bench Wiring unit, browser, documentation and Markdown checks pass. Rhizo Edge bridge, Hub, UI, script and catalog tests pass. A clean installation and a restored installation both work.
- [ ] No runtime v1 reader, reserved slug, old route alias, preview-only write path, direct live-file writer or progress-diff fallback remains.

### Deliberately deferred

Avoid arbitrary folder trees, a second device inventory, project-specific logic in Bench Wiring, automatic merging of partial states, distributed editing and a separate event broker. Revisit them only when a concrete workflow requires them.
