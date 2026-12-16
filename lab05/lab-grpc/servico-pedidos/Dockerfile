FROM node:20-alpine
WORKDIR /app
COPY servico-pedidos/package*.json ./
RUN npm install --omit=dev
COPY servico-pedidos/src ./src
COPY servico-pedidos/scripts ./scripts
COPY inventory.proto ./inventory.proto
RUN node scripts/generate-batch.js
EXPOSE 3000
CMD ["node", "src/server.js"]
