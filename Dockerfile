# Builds the site and serves it with Caddy.
#   docker build --build-arg REACT_APP_BASE_URL=https://api.example.com -t robson-site .
# The API address is baked into the build, so changing it means rebuilding.

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --network-timeout 600000
COPY public ./public
COPY src ./src
ARG REACT_APP_BASE_URL
# PUBLIC_URL=/ makes asset paths absolute, so deep links like /app/commands load correctly.
# react-scripts 4 needs the legacy OpenSSL provider on Node 17+.
ENV PUBLIC_URL=/ \
    NODE_OPTIONS=--openssl-legacy-provider \
    DISABLE_ESLINT_PLUGIN=true \
    GENERATE_SOURCEMAP=false
RUN test -n "$REACT_APP_BASE_URL" || (echo "REACT_APP_BASE_URL build arg is required" && exit 1)
RUN yarn build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/build /srv
