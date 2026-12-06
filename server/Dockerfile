FROM docker:27.5.1-cli AS docker-cli
FROM node:22-bookworm-slim
WORKDIR /service
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY index.js ContainerManager.js SessionManager.js LiveRuntimeManager.js AndroidRuntime.js security.js runtime-bridge.js ./
EXPOSE 4000 4001
CMD ["node", "index.js"]
