FROM oven/bun:1.5.0-slim AS build
WORKDIR /app
COPY package.json bun.lock tsconfig.json panda.config.ts ./
COPY src/web/theme/ src/web/theme/
RUN bun install --frozen-lockfile
COPY scripts/ scripts/
COPY src/ src/
RUN bun run build

FROM oven/bun:1.5.0-slim
WORKDIR /app
ENV HOST=0.0.0.0 PORT=3000 PARLEY_DB=/data/parley.sqlite
RUN mkdir /data && chown bun:bun /data
COPY --from=build /app/package.json ./
COPY --from=build /app/dist/server/ dist/server/
COPY --from=build /app/dist/assets/ dist/assets/
COPY src/db/ src/db/
COPY src/server/start.ts src/server/sqlite.ts src/server/
USER bun
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD ["bun","-e","fetch('http://127.0.0.1:' + process.env.PORT + '/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["bun","src/server/start.ts"]
