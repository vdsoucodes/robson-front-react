# Builds the site and serves it with Caddy.
#   docker build --build-arg REACT_APP_BASE_URL=https://api.example.com -t robson-site .
# The API address is baked into the build, so changing it means rebuilding.

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --network-timeout 600000
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
ARG REACT_APP_BASE_URL
RUN test -n "$REACT_APP_BASE_URL" || (echo "REACT_APP_BASE_URL build arg is required" && exit 1)
RUN yarn build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/build /srv
