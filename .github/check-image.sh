#!/usr/bin/env bash
set -euo pipefail

# A bind mount owned by the current user, as in tools/bench-wiring/compose.yml.
data=$(mktemp -d)
container=$(docker run -d -p 127.0.0.1::8765 -v "$data:/app/diagrams" "${1:?Specify an image}")
trap 'docker rm -f "$container" >/dev/null; rm -rf "$data"' EXIT
base="http://$(docker port "$container" 8765/tcp)"
# The local server validates the Host header even when Docker maps a random port.
curl -fsS -H "Host: 127.0.0.1:8765" --retry 5 --retry-connrefused --retry-all-errors "$base/" | grep -i '<title>Bench Wiring'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api" | grep -Fx '{}'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/json-authoring-guide" | cmp docs/JSON_AUTHORING_GUIDE.md -
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/agent-guide" | cmp docs/AGENT_GUIDE.md -
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/catalog/components/sht45/picture" | grep -q "^<svg xmlns="
# The documented agent example has to work with nothing but the API.
sed -n '/^```js$/,/^```$/p' docs/AGENT_GUIDE.md | sed '1d;$d' |
  docker exec -i "$container" node --input-type=module - | grep '"preview": "http://localhost:8765/preview/'
# The person who owns the folder has to be able to read what the container saved.
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/state/current" |
  curl -fsS -o /dev/null -X PUT -H "Host: 127.0.0.1:8765" -H 'Content-Type: application/json' -H 'If-Match: "new"' --data-binary @- "$base/api/state/current"
grep -q '"current-state"' "$data/current-bench-state.json" || { echo "Saved files are not readable by the folder owner"; exit 1; }
# 137 means that Docker had to kill the server after the timeout.
docker stop -t 5 "$container" >/dev/null
code=$(docker inspect -f '{{.State.ExitCode}}' "$container")
[ "$code" = 0 ] || { echo "The server did not stop cleanly: exit $code"; exit 1; }
