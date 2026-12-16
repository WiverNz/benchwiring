FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev --offline
FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/dist dist
COPY src/*.ts src/
COPY --from=build /app/node_modules node_modules
COPY package.json server.mjs schema.mjs previews.mjs ./
ENV BIND=0.0.0.0
CMD ["node","server.mjs"]
