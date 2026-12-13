FROM node:24-alpine
ARG APP_DIR=.
ARG WORKSPACE=
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY ${APP_DIR}/package.json ./apps/e621-media/package.json
COPY --chown=node:node ${APP_DIR}/src ./src

RUN if [ -n "$WORKSPACE" ]; then npm ci --omit=dev --no-audit --no-fund --workspace="$WORKSPACE"; elif [ -f package-lock.json ]; then npm ci --omit=dev --no-audit --no-fund; else npm install --omit=dev --no-audit --no-fund; fi

USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD node -e "fetch('http://127.0.0.1:3001/up').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "src/server.js"]
