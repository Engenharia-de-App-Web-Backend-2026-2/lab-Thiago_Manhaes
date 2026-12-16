const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, '../../inventory.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const inventoryProto = grpc.loadPackageDefinition(packageDefinition).inventory;

const inventoryHandlers = {
  CheckStock(call, callback) {
    const productId = call.request.product_id;
    console.log(`[gRPC] Verificando estoque para o produto: ${productId}`);
    callback(null, { available: true, quantity: 42 });
  },

  StreamProductUpdates(call) {
    const { category } = call.request;
    console.log(`[gRPC] Iniciando stream para categoria: ${category}`);
    let count = 0;
    const interval = setInterval(() => {
      if (call.cancelled) {
        clearInterval(interval);
        return;
      }
      const update = {
        product_id: `${category || 'produto'}-${count + 1}`,
        status: 'Atualizado',
      };
      console.log('[gRPC] Enviando atualização:', update);
      call.write(update);
      count += 1;
      if (count >= 5) {
        clearInterval(interval);
        call.end();
      }
    }, 1000);
  },


};

function startServer() {
  const server = new grpc.Server();
  server.addService(inventoryProto.InventoryService.service, inventoryHandlers);
  const address = '0.0.0.0:50051';
  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (error, port) => {
    if (error) {
      console.error('[gRPC] Falha ao iniciar servidor:', error);
      process.exitCode = 1;
      return;
    }
    console.log(`Servidor de Inventário gRPC rodando em ${address} (porta ${port})`);
    server.start();
  });
}

startServer();
