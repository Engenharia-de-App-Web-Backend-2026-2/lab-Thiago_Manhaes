FROM node:20-alpine
WORKDIR /app
COPY servico-inventario/package*.json ./
RUN npm install --omit=dev
COPY servico-inventario/src ./src
COPY inventory.proto ./inventory.proto
EXPOSE 50051
CMD ["node", "src/server.js"]
