FROM node:22-bookworm-slim
WORKDIR /opt/worker
COPY runtimes/react-native/package*.json ./
RUN npm ci --legacy-peer-deps --ignore-scripts && npm rebuild esbuild && mkdir /input && chown node:node /input
COPY runtimes/react-native/build.cjs ./build.cjs
COPY runtimes/react-native/vite.mjs ./vite.mjs
USER 1000:1000
WORKDIR /work
ENTRYPOINT ["node", "/opt/worker/build.cjs"]
