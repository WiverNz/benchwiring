FROM node:24-alpine AS build
WORKDIR /app
COPY tools/bench-wiring/package*.json ./
RUN npm ci
COPY tools/bench-wiring/ ./
RUN npm run build && npm prune --omit=dev --offline

FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/dist dist
COPY tools/bench-wiring/src src
COPY --from=build /app/node_modules node_modules
COPY tools/bench-wiring/package.json tools/bench-wiring/server.mjs tools/bench-wiring/schema.mjs tools/bench-wiring/previews.mjs tools/bench-wiring/measurements.mjs tools/bench-wiring/instruments.mjs ./
COPY docs/JSON_AUTHORING_GUIDE.md guide.md
COPY docs/AGENT_GUIDE.md agent-guide.md
ENV BIND=0.0.0.0 GUIDE_PATH=/app/guide.md AGENT_GUIDE_PATH=/app/agent-guide.md PREVIEW_DIR=/var/lib/bench-wiring/previews
RUN mkdir -p diagrams "$PREVIEW_DIR"
EXPOSE 8765
CMD ["node","server.mjs"]
