#!/usr/bin/env bash
set -euo pipefail

container=$(docker run --rm -d -p 127.0.0.1::8765 "${1:?Specify an image}")
trap 'docker stop -t 2 "$container" >/dev/null' EXIT
base="http://$(docker port "$container" 8765/tcp)"
# The local server validates the Host header even when Docker maps a random port.
curl -fsS -H "Host: 127.0.0.1:8765" --retry 5 --retry-connrefused --retry-all-errors "$base/" | grep -i '<title>Bench Wiring'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api" | grep -Fx '{}'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/json-authoring-guide" | cmp docs/JSON_AUTHORING_GUIDE.md -
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/agent-guide" | cmp docs/AGENT_GUIDE.md -
# The documented agent example has to work with nothing but the API.
sed -n '/^```js$/,/^```$/p' docs/AGENT_GUIDE.md | sed '1d;$d' |
  docker exec -i "$container" node --input-type=module - | grep '"preview": "http://localhost:8765/preview/'
