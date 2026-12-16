const fs = require('fs');
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const protoCandidates = [
  path.resolve(__dirname, '../../../inventory.proto'),
  path.resolve(__dirname, '../../inventory.proto'),
];
const PROTO_PATH = protoCandidates.find((candidate) => fs.existsSync(candidate));
if (!PROTO_PATH) throw new Error('inventory.proto não encontrado');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const inventoryProto = grpc.loadPackageDefinition(packageDefinition).inventory;

class InventoryIntegrationService {
  constructor() {
    const address = process.env.INVENTORY_SERVICE_URL || 'localhost:50051';
    this.client = new inventoryProto.InventoryService(
      address,
      grpc.credentials.createInsecure(),
    );
  }

  checkStock(productId) {
    return new Promise((resolve, reject) => {
      this.client.CheckStock({ product_id: productId }, (error, response) => {
        if (error) return reject(error);
        resolve(response);
      });
    });
  }

  streamProductUpdates(category) {
    return new Promise((resolve, reject) => {
      const updates = [];
      const call = this.client.StreamProductUpdates({ category });
      call.on('data', (update) => {
        updates.push(update);
        console.log('[Service] Atualização recebida:', update);
      });
      call.on('end', () => resolve(updates));
      call.on('error', reject);
    });
  }

  updateStockBatch(products) {
    return new Promise((resolve, reject) => {
      const call = this.client.UpdateStockBatch((error, response) => {
        if (error) return reject(error);
        resolve(response);
      });
      call.on('error', reject);
      for (const product of products) {
        if (!call.write(product)) {
          // A API gerada mantém o backpressure; o lote desta atividade é pequeno.
        }
      }
      call.end();
    });
  }

  processLiveOrders(orders) {
    return new Promise((resolve, reject) => {
      const responses = [];
      const call = this.client.ProcessLiveOrders();
      call.on('data', (response) => {
        responses.push(response);
        console.log('[Service] Resultado recebido:', response);
      });
      call.on('end', () => resolve(responses));
      call.on('error', reject);

      for (const order of orders) call.write(order);
      call.end();
    });
  }

  close() {
    this.client.close();
  }
}

module.exports = InventoryIntegrationService;
