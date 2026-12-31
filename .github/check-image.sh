#!/usr/bin/env bash
set -euo pipefail

# Only this disposable directory is mounted.
data=$(mktemp -d)
container=$(docker run -d -p 127.0.0.1::8765 -v "$data:/var/lib/bench-wiring/library" "${1:?Specify an image}")
trap 'docker rm -f "$container" >/dev/null; rm -rf "$data"' EXIT
base="http://$(docker port "$container" 8765/tcp)"
# The local server validates the Host header even when Docker maps a random port.
curl -fsS -H "Host: 127.0.0.1:8765" --retry 5 --retry-connrefused --retry-all-errors "$base/" | grep -i '<title>Bench Wiring'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/documents" | grep -Fx '[]'
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/json-authoring-guide" | cmp docs/JSON_AUTHORING_GUIDE.md -
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/docs/agent-guide" | cmp docs/AGENT_GUIDE.md -
curl -fsS -H "Host: 127.0.0.1:8765" "$base/api/catalog/components/sht45/picture" | grep -q "^<svg xmlns="
# Confirm a fresh installation persists a bench without assigning any wiring.
curl -fsS -H "Host: 127.0.0.1:8765" -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: image-smoke' -d '{"name":"Test"}' "$base/api/benches" | grep '"current":null'
test -r "$data/library.sqlite"
# 137 means that Docker had to kill the server after the timeout.
docker stop -t 5 "$container" >/dev/null
code=$(docker inspect -f '{{.State.ExitCode}}' "$container")
[ "$code" = 0 ] || { echo "The server did not stop cleanly: exit $code"; exit 1; }
