# Library v2 release rehearsal

## Decision on 2026-12-31

Hold the coordinated switch. The copied wiring tree passed the layout, electrical, mark, asset and restore comparisons. The rehearsal returned exit code 2 because one instrument series points at a missing result. The final snapshot includes the preview volume, state backups and three additional Git revisions identified by the Hub and the earlier M11 snapshot. The active stores were read only.

| Source | Result |
| --- | --- |
| Documents | 42 including 36 archived and 2 drafts, 62 revisions including historical snapshots |
| Procedures | 422 steps across document heads and 87 saved step or action marks |
| Imported runs | M10 12/12, M11 1/19, P 4390 6/6 |
| Evidence | 6 measurements, 8 series, 93 raw frames and 2 verified JPEG files |
| Discrepancy | Series `22710e2069654bcca3887144458f2786` names missing result `fa8e9cc317a4434880fcfb2c61dbf8e4` |

The discrepancy predates migration. The P 4390 decoder check recorded this series at 2026-12-25T13:11:50.645Z on step 5. No matching measurement ID was found in the copied tree, Git file history or Hub observer events. Preserve the original reference. Check external backups for the missing record or explicitly accept it as missing. Never derive a replacement from raw frames. Saved marks establish a baseline only. No actor, exact execution time or sequence of past reversals can be reconstructed from them.

## Reconciliation results

All 97 source data tables including sequences compared equal after copying into a clean Hub initialized from the single SQLx baseline. The destination retained its own migration ledger. Restore suspended destination triggers during copy, recreated them and passed SQLite integrity and foreign key checks. Each of the 44 historical bench events maps to an exact revision. Preserve history-links.json with the manifest. Original journal keys and payloads stay unchanged. These are historical facts, separate from the three baseline runs.

Four catalog references resolved. The bridge exported ten drawn connections and forwarded one reversal and one step exactly once across two passes against a test HTTP receiver. The real Hub endpoint was exercised separately by its Rust tests. Two Chromium tabs resumed M11 at step 2 and synchronized a reversal. No production notifications were sent. Physical instrument acquisition, delivery to external notification channels and replacement of running containers remain outside the rehearsal.

## Verification boundary

All 220 Node tests and the Chromium smoke suite passed. The documentation check validated 13 v2 examples and compared discovery, schema, catalog and guides with an isolated server. Consumer checks passed for the Rust bridge, Hub setup and bench journal, initial schema, UI catalog and Python wait, cutoff and inventory scripts. The release check uses a test receiver for bridge traffic. The active application was never switched.

The empty Docker installation served the editor, both guides and the catalog image, persisted a new bench with no current assignment and stopped cleanly. The library tests cover separate bench versions, stale writes, replay, copying, expiry, partial states, restoring an earlier assignment and planned versus physical continuity. The rehearsal compares wiring keys, net membership and warnings for each source and step, plus electrical findings and exclusions for all imported heads.

The prototype uses local trust. Older hardware test vectors and file-store tests remain isolated from the HTTP service and Docker distribution. Bench assignments, revision URLs and guide execution use the new contract. Browser editing still uses internal transient drawing fields. The bridge reads published documents and does not backfill historical notifications when a private draft is published. Review the consumer mappings before deployment. No working database or binding was replaced.

## Repeat on a snapshot

1. Stop writers for the final inventory. Keep immutable copies of the old diagrams directory including archive and measurements, the preview volume, state backups, external history and each consumer database alongside matching release versions. Keep secrets separate. Do not mount originals in the new service.
2. Place the copied diagrams at the input root and any copied preview records under previews/. Copy state backups under backups/. For a Hub event missing an exact revision, export the matching Git blob byte-for-byte to history/OLD_DOCUMENT/SHA256.json. For this snapshot the three blobs came from revisions `1dfafb900` (current state), `783483cce` (M10) and `b72cbdcda` (M11) of the consumer repository. A fourth historical blob retained the M11 head from the initial inventory after updatedAt changed. Keep removed previews as backup assets. Check the inventory, filenames, hashes and retained entries for unexpected inputs. Use an empty output directory outside both repositories.
3. From tools/bench-wiring on Node 24 run `node migration/rehearse.mjs INPUT OUTPUT EIC-406`. The two independent imports must agree. SQLite integrity, foreign keys, restored tables, portable content and raw assets must match. Investigate every exception and unresolved entry. Never use a partial database from a failed run.
4. For a reviewed staged database run `node migration/import.mjs INPUT STAGE/library.sqlite EIC-406` in a fresh staging directory. Retain the adjacent manifest outside the running service. Check consumer bindings against it. Imported facts do not emit new execution events.
5. Test the staged service on a different local port with LIBRARY_DIR set explicitly. Review expiring drafts before starting the service since cleanup runs at startup. Verify physical assignments, M11 resume, archive access, results and drawings with the consumer running against its own copy.

## Backup and rollback

Stop the service cleanly before copying its entire library directory or take an online SQLite snapshot with `VACUUM INTO 'backup.sqlite'` to a new path. Keep the installation identity and consumer cursor together. Restore into an empty directory as library.sqlite. Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check` before connecting. JSON exports omit history.

Switch both services only after reviewing the final discrepancy report. Reopen writes after read-only verification and the first sync. If a check fails, stop both, restore the previous release, data and cursor together and repeat the checks. If writes resumed, preserve and reconcile those new writes first. Never run two publishers against the same copied installation.
