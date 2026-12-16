FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/dist dist
COPY src/*.ts src/
COPY package.json server.mjs ./
ENV BIND=0.0.0.0
CMD ["node","server.mjs"]
