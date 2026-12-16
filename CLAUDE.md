# Bench Wiring

Whenever requesting a physical connection or measurement, create or update a native JSON diagram under tools/bench-wiring/diagrams. Reuse an existing slug for the same procedure. Include http://localhost:8765/diagrams/<slug> in the response.

Check exact models and manufacturer pinouts against src/catalog.ts and primary references. Explicitly flag unknown labels, unverified terminals, grounds and real wiring. Include power state, lead destinations, expected readings and stop criteria. Never describe a diagram or completed checklist as proof of physical wiring or safety. See README.md for the format.
