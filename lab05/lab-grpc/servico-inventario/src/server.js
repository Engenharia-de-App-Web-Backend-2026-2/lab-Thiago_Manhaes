const fs = require('fs');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const protoCandidates = [
  path.resolve(__dirname, '../../inventory.proto'),
  path.resolve(__dirname, '../inventory.proto'),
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

  UpdateStockBatch(call, callback) {
    let totalProcessed = 0;
    call.on('data', (product) => {
      totalProcessed += 1;
      if (totalProcessed % 100 === 0) {
        console.log(`[gRPC] Itens do lote processados: ${totalProcessed}`);
      }
      // Aqui seria feita a atualização persistente do estoque.
      void product;
    });
    call.on('end', () => {
      callback(null, {
        total_processed: totalProcessed,
        message: `Lote processado com sucesso: ${totalProcessed} produtos.`,
      });
    });
    call.on('error', (error) => console.error('[gRPC] Erro no lote:', error.message));
  },

  ProcessLiveOrders(call) {
    call.on('data', (order) => {
      const approved = Math.random() < 0.7;
      const response = {
        order_id: order.order_id,
        status: approved ? 'APPROVED' : 'REJECTED',
        message: approved
          ? `Pedido do produto ${order.product_id} aprovado.`
          : `Pedido do produto ${order.product_id} rejeitado por indisponibilidade simulada.`,
      };
      console.log('[gRPC] Pedido processado:', response);
      call.write(response);
    });
    call.on('end', () => call.end());
    call.on('error', (error) => console.error('[gRPC] Erro no fluxo de pedidos:', error.message));
  },
};

function startServer() {
  const server = new grpc.Server();
  server.addService(inventoryProto.InventoryService.service, inventoryHandlers);
  const address = process.env.INVENTORY_GRPC_BIND || '0.0.0.0:50051';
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
