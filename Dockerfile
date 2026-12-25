FROM oven/bun:1.5.0-slim AS build
WORKDIR /app
COPY package.json build.mjs server.js archive.js ai.js results.js ./
COPY .openai/hosting.json .openai/hosting.json
COPY drizzle/ drizzle/
COPY web/ web/
COPY pages/ pages/
RUN bun run build

FROM oven/bun:1.5.0-slim
WORKDIR /app
ENV HOST=0.0.0.0 PORT=3000 PARLEY_DB=/data/parley.sqlite
RUN mkdir /data && chown bun:bun /data
COPY --from=build /app/package.json ./
COPY --from=build /app/dist/server/ dist/server/
COPY --from=build /app/dist/assets/ dist/assets/
COPY --from=build /app/drizzle/ drizzle/
COPY hosting/start.mjs hosting/sqlite.mjs hosting/
USER bun
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD ["bun","-e","fetch('http://127.0.0.1:' + process.env.PORT + '/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["bun","hosting/start.mjs"]
