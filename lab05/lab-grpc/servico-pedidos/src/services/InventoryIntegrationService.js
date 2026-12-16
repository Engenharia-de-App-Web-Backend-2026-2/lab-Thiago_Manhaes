const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.resolve(__dirname, '../../../inventory.proto');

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
    const address = 'localhost:50051';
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

  close() {
    this.client.close();
  }
}

module.exports = InventoryIntegrationService;
