const express = require('express');
const OrderController = require('./interfaces/controllers/OrderController');

const app = express();
const controller = new OrderController();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.post('/orders', controller.createOrder);
app.get('/orders/updates/:category', controller.streamProductUpdates);
app.post('/orders/batch-update', controller.updateStockBatch);
app.post('/orders/live', controller.processLiveOrders);

app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));
app.use((error, _req, res, _next) => {
  console.error('[HTTP] Erro não tratado:', error);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Serviço de Pedidos REST rodando em 0.0.0.0:${port}`);
});

function shutdown() {
  server.close(() => {
    controller.inventoryService.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = app;
