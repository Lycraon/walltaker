FROM node:24-alpine
ARG APP_DIR=.
ARG WORKSPACE=
RUN apk add --no-cache postgresql-client

WORKDIR /source
COPY package.json package-lock.json ./
COPY ${APP_DIR}/package.json ./apps/database/package.json
COPY ${APP_DIR}/. ./apps/database/

COPY db/ ./db/
COPY scripts/provision-*.sh ./scripts/

RUN if [ -n "$WORKSPACE" ]; then npm ci --omit=dev --no-audit --no-fund --workspace="$WORKSPACE"; elif [ -f package-lock.json ]; then npm ci --omit=dev --no-audit --no-fund; else npm install --omit=dev --no-audit --no-fund; fi

WORKDIR /source/apps/database
ENV NODE_ENV=production NODE_OPTIONS=--max-old-space-size=64 NODE_SCHEMA_DIR=/source/db
USER node
CMD ["node","migrate.js"]
