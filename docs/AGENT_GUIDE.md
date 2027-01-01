# Working with the bench as an agent

**Wiring cards.** Start with the actual layout. Group related wires in a step with power removed. Give each new wire one action, name both ends and the physical connector or hole, and put the wire ID in `targets` for the first time on that action. Guide reveals it there and keeps the previous wires. Keep power-up and measurements separate. For example, target the return wire first and the signal wire second. The first card shows only the return, the next shows both. See [Reveal one wire at a time](JSON_AUTHORING_GUIDE.md#reveal-one-wire-at-a-time).

One path from the recorded bench to a result a person can rely on. It needs only the local API. The [authoring guide](JSON_AUTHORING_GUIDE.md) describes the JSON itself. Both are served at `/api/docs/agent-guide` and `/api/docs/json-authoring-guide`.

## What an agent must never do

- Never switch a supply, relay, pump or instrument. The API has no route for it, and instructions leave power to the person.
- Never replace the current bench state unless the user confirmed the real wiring and explicitly approved the replacement.
- Never send an expected, calculated or remembered value as a measurement.
- Never set evidence to verified or confirm a placement on behalf of a person. Mark an action or step done only after the person reported it or an instrument showed it.
- Never call a diagram, an empty check or a finished guide proof of safe wiring.
- Never invent a pin, rating or connector. Leave it open and ask.
- Never exclude a finding without the reason the user gave.

## Find hardware

`GET /api/catalog/components` and `GET /api/catalog/components/{type}` describe every part the application knows. Both are read-only and computed from the hardware modules, so they always match the running version. You need no source code. `/api/catalog` stays available, but it holds all drawings and contacts in one very large answer. The commands use `curl` and `jq`.

```sh
# All sensors on I²C. Filters: category, manufacturer, interface, q, lang.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components?category=sensor&interface=I2C'
# Search in names, order numbers and descriptions.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components?q=SC1634' | jq -r '.components[].type'
# Contacts of one part.
curl -fsS http://127.0.0.1:8765/api/catalog/components/ina260 | jq '.pins.list[] | {id, name, role, signal, supplyRange}'
# What to respect and what nobody has confirmed.
curl -fsS http://127.0.0.1:8765/api/catalog/components/dfr0457 | jq '{limits: .electrical.limits, rules: .wiring.requirements, unverified}'
# Every hole of a board. Without pins=all boards return ranges.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components/permaProtoFull?pins=all' | jq '.pins.list | length'
# Where the drawing of a part is. It is a standalone SVG in the coordinates of pins.list[].position.
curl -fsS http://127.0.0.1:8765/api/catalog/components/sen0601 | jq -r .pictureUrl
# JSON Schema of both answers.
curl -fsS http://127.0.0.1:8765/api/catalog/response-schema
```

Every part with a suggested circuit carries it as a complete diagram. Send it, or your own, for checking:

```sh
curl -fsS http://127.0.0.1:8765/api/catalog/components/sht45 |
  jq '{diagram: .wiring.examples[0].diagram}' |
  curl -fsS -H 'Content-Type: application/json' --data-binary @- http://127.0.0.1:8765/api/diagnostics |
  jq '{electrical, layout}'
```

| Question | Field |
| --- | --- |
| Which contact do I wire? | `pins.list[].id`, used as `deviceId:pinId`. `name` is the print on the part and can differ or repeat |
| What is a contact for? | `role`, explained in `pins.roles`, with `signal`, `gpio`, `domain` |
| Do voltages fit? | `supplyRange`, `logicVolts`, `highLevelFollows`, `electrical.limits` |
| What is joined inside? | `electrical.connectivity`. `passesThrough` is a path for current, not a joint |
| How does it talk? | `protocols` with default address and speed, `interfaceDetails` |
| Where does it fit? | `mounting.mountsOn`, `insertableContacts` |
| What do I write in the diagram? | `instantiation.device` and the settings in `instantiation.options` |
| Which board does it work with? | `compatibleBoards.list` with its `basis`. Nobody built these combinations |
| Do we have it? | `ownership.status`: `owned`, `ordered`, `planned` or `catalog-only` |
| Has it been tested? | `verification` with four separate answers: `documented`, `wiringValidated`, `firmwareSupported`, `hardwareVerified` |
| Which product is it? | `mpn`. Generic parts have none, `similarProducts` names real ones they follow, not what the user owns |
| How sure is it? | `status` beside a value, explained in `evidenceLevels`, and the list in `unverified` |

A flat camera cable or a plug-in board is one contact with the role `ribbon`, for example `CAM`, `FPC` or `B2B`. Join it with one wire to the matching contact. `ribbon.lines` lists what it carries.

A cable that a person may cut has `cord` in the descriptor of `/api/catalog`, with its conductors and their end contacts. Model the cut as [pieces of the same type](JSON_AUTHORING_GUIDE.md#cut-cables) with `piece`, `span` and `stripped`, never as another part. Give cutting and stripping their own actions with `cut` and `strip`.

A part in the catalog is not a part on the bench. Only `hardwareVerified` means that a real unit was tested, and a passed check of a diagram never sets it.

A missing field means not recorded. A missing limit is not an unlimited one. Report what `unverified` lists for the parts you used, and ask instead of filling a gap. For hardware that is not listed use the type `unknown` with `part` and `ports`.

## Equipment checks

Read `GET /api/runs/{id}/preparation` for the run, its ETag and calculated `rows`. Each row has an opaque `key`, instance IDs, matched `recorded` IDs and additional quantity `need`. A null quantity requires review or identifies a removal. Use links have zero-based step and action indexes. The `prepared` array contains checked keys. The bench and procedure revisions are pinned.

Only after the person confirms the full quantity, send `PUT /api/runs/{id}/preparation` with `{"row":"<key>","checked":true}`, the quoted run ETag in `If-Match` and an `Idempotency-Key`. Use false to clear a check. Only active runs accept changes. Reload after a conflict. A `run.preparation` event records a change or dropped checks during continuation. This never marks a step or establishes evidence.

The library preview can include `preparation` in `POST /api/runs` with the reviewed document `head`, `bench`, numeric bench `version`, `baseline` revision and `checked` row keys. Use null for absent bench fields. A stale snapshot returns 412 without creating a run. Reuse the same idempotency key for an identical retry. Omit preparation to start unchecked.

## Work with the library

Use the local service at <http://localhost:8765>. Check `GET /api/info` for version 2. Read `GET /api/schema` before authoring. Use UTF-8 JSON with English and Russian text. Preserve existing translations, device and contact IDs. Assign unique stable IDs to steps and actions.

For document, bench, run and measurement commands use Content-Type application/json and a unique Idempotency-Key. Reuse the key only to retry the same body and precondition. Update an existing resource with its quoted ETag in If-Match. Re-read and review on 412. Do not impersonate a browser to change a person-only mark.

1. Choose an explicit bench from `GET /api/benches`. Read `GET /api/benches/{id}/current`. Store the ETag and the current revision ID. A null record means wiring is unknown. Author separately.
2. Use `GET /api/documents`, `GET /api/documents/{id}/revisions` and `GET /api/revisions/{id}` to find existing work. Read the immutable content. A published head can differ from the installed revision.
3. POST `{diagram,bench,baseline,step}` to `/api/diagnostics`. Use the bench ID and recorded revision ID. Omit step for shared wiring. With unknown wiring omit bench and baseline and disclose the missing comparison. Resolve errors and report uncertainties.
4. POST the reviewed request to `/api/proposals` for a draft or `/api/assembly` for generated instructions. Return browserUrl and the findings. With no baseline use `POST /api/documents` with `{content,bench}`. Set expires explicitly for a disposable proposal. PUT `{"status":"published"}` to `/api/documents/{id}` to publish in place.
5. POST `{revision,bench}` to `/api/runs` for a new execution. To resume read `GET /api/runs/{id}`. POST `{step,action,completed}` to `/api/runs/{id}/marks` with the run ETag. Omit action for an entire step. Use IDs from the pinned revision. When the procedure is saved, each active run of it is closed with status `superseded` and `next` naming a new run on the new revision. The new run keeps the marks of steps whose content did not change, and its `run.start` event carries `previous` and the `dropped` item IDs. Marks on a superseded run are refused with 409; follow `next`. The editor moves to the new run by itself. Receive changes on `GET /api/events?after=0&wait=20`. Advance the installation-specific cursor after processing the page.
6. Follow the [measurement rules](JSON_AUTHORING_GUIDE.md#record-actual-measurements). Review the result with the person. A run never changes recorded wiring.
7. Only after explicit approval and confirmation of physical wiring, compare the exact published whole state with the current record. PUT `{revision,confirmed:true,approved:true}` to `/api/benches/{id}/current` with the reviewed bench ETag. Repeat review on conflict. No assignment upgrades electrical evidence. A bench can instead follow one published whole state document of its own: the owner sets `follows` to its document ID with `PUT /api/benches/{id}` (If-Match), which assigns its head at once, and every later published save of that document becomes the record in the same write, logged as `bench.assign` with `automatic: true`. Drafts, procedures and other documents never become the record. `follows: null` stops it. Edit a followed document only to record wiring already on the bench; plan changes in procedures.

**Short links.** A bench and a document can carry an optional `slug`: lowercase letters, digits and inner hyphens, at most 64 characters, unique per kind. `api`, `assets`, `documents`, `runs` and `revisions` are reserved. Give it in `POST /api/benches`, `PUT /api/benches/{id}` (name and slug, with If-Match) or with the document in `POST /api/documents` and `PUT /api/documents/{id}`. `null` removes it. `/{bench}` opens the recorded revision of that bench, `/{bench}/{document}` opens a document of that bench or one bound to no bench. A short name says nothing about wiring or placement.
