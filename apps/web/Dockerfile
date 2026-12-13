FROM node:24-alpine AS frontend
ARG APP_DIR=.
ARG WORKSPACE=
ENV NODE_OPTIONS=--max-old-space-size=64
WORKDIR /source
COPY package.json package-lock.json ./
COPY ${APP_DIR}/package.json ./apps/web/package.json
COPY ${APP_DIR}/scripts ./scripts
COPY ${APP_DIR}/frontend ./frontend
COPY app/javascript ./app/javascript
COPY app/assets ./app/assets
COPY public/*.css public/e621postid.gif ./public/
COPY public/help ./public/help
COPY public/*.png public/*.svg public/*.ico public/*.jpg public/*.txt ./public/
RUN if [ -n "$WORKSPACE" ]; then npm ci --include=dev --no-audit --no-fund --workspace="$WORKSPACE"; elif [ -f package-lock.json ]; then npm ci --include=dev --no-audit --no-fund; else npm install --include=dev --no-audit --no-fund; fi
RUN npm run build

FROM node:24-alpine
ARG APP_DIR=.
ARG WORKSPACE=
ENV NODE_ENV=production NODE_OPTIONS=--max-old-space-size=64 WALLTAKER_SOURCE_ROOT=/app/source NODE_WEB_ASSET_DIR=/app/web/dist
WORKDIR /app/web
COPY ${APP_DIR}/package.json ./package.json
COPY ${APP_DIR}/src ./src
COPY ${APP_DIR}/scripts ./scripts
COPY ${APP_DIR}/frontend ./frontend
COPY --from=frontend /source/node_modules ./node_modules
COPY --from=frontend --chown=node:node /source/dist ./dist
COPY --from=frontend /source/app /app/source/app
COPY --from=frontend /source/public /app/source/public
COPY apps/wallpaper-api/src/browser-cookies.js /app/apps/wallpaper-api/src/browser-cookies.js
COPY apps/e621-media/src/token.js /app/apps/e621-media/src/token.js
USER node
EXPOSE 3004
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:3004/up').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
