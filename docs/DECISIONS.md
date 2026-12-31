# Architectural decisions

These are interpretations of the current code, user workflows and constraints. They explain what a change would trade away. They do not reconstruct historical discussions. See [architecture](ARCHITECTURE.md) for implementation and [invariants](INVARIANTS.md) for review criteria.

| Decision | Benefit | Cost or reason to revisit |
| --- | --- | --- |
| Standalone local application | A browser and coding agents can share a bench description without running firmware, a broker or instrument drivers. | Cross-repository discovery relies on documentation and local configuration. Network sharing would require a separate security design. |
| One versioned v1 JSON document | Humans, the visual editor and agents exchange the same state. Optional fields keep older diagrams usable. | Semantic checks and JSON Schema overlap. A breaking change needs an explicit compatibility and migration decision. |
| Permanent diagrams are files | Direct edits, repository review and stable URLs work without an external service. | External writers can bypass revision checks. Polling has latency. Atomic replacement is per file. |
| Separate preview store with fixed expiry | Ad-hoc diagrams survive restarts without populating project files. Editing cannot quietly extend retention. | Links expire and volumes can be removed. Reusable procedures require explicit permanent copies. |
| Progress marks on steps and actions, with their own route | A person and an agent see the same progress at once, action by action. An agent marks what the person reported or an instrument showed. | A mark is not evidence and needs no revision. A mark stored at once is no undo entry. `completableBy` separates person and agent only by the Origin of the request, which an honest client keeps and a dishonest one can fake. |
| One protected current state | A shared starting point can be inspected before giving instructions. Promotion makes the final layout a deliberate choice. | Replacement is whole-document with one previous version. Real wiring can drift independently. Procedure completion grants no write permission. |
| Physical placement and connectivity are separate | A photograph can record occupied holes, uncertain contacts and a visual carrier without asserting continuity. | A convincing drawing can have disconnected nets. Show evidence and warnings alongside the geometry. |
| Multiple evidence levels plus personal confirmation | An inference, photograph, physical inspection and electrical test answer different questions. | Missing evidence has context-dependent legacy semantics. A kind change or endpoint edit needs explicit review. |
| Solder joints are entries of the board, links are ordinary wires | Wires keep evidence, history, steps and comparison. One place decides whether a hole conducts. | A lead and a wire in one hole share one joint. Solder quality is not modeled. |
| Custom boards are planned here and designed elsewhere | One connection model serves bench and board. A prototype can be compared with a proposal. | No traces, layers or design rules. PCB software remains necessary. |
| One module per device with an explicit registry | A device is added or changed in its own folder. Server, browser, API and reference tables read the same definition. | Two entry files per device, because Node cannot load TSX. New behavior needs a trait in the contract. |
| Addressable loose ends | A cable with a hidden destination remains visible, movable and serializable without a fabricated return path. | Reconnection must manage the loose device and references. A placeholder terminal has different semantics. |
| Shared layout with per-step differences | Most geometry is edited once. A step opens independently of navigation history. | Changes to shared values can affect many steps. Instrument target replay is a separate display concern. |
| Guidance and topology checks only | Known faults can be flagged while illustrated signals and instructions remain useful offline. | No physical sensing, electrical simulation or automatic approval is possible. Any live control would change the trust boundary. |
| Render exports from the same SVG scene | The image can include the entire layout at any viewport size without copying editor controls. | Artwork must be portable. Tests of JSON alone cannot detect missing vector definitions or clipped labels. |

When changing a decision, record the new constraint, compatibility impact and regression check in the same change. Keep operational details in one place.

## Library v2 and immutable references

The [library plan](BENCH_LIBRARY_PLAN.md) supersedes file-based persistence, preview routes and progress inside diagrams. One local SQLite transaction can update the target object and append its event. A run or physical bench points to the exact reviewed revision. JSON remains portable content. Only a library backup retains history. Consumers own their own associations and cursor. The service has no consumer-specific identifiers.
