const fs = require('fs/promises');
const path = require('path');
const InventoryIntegrationService = require('../../services/InventoryIntegrationService');

class OrderController {
  constructor() {
    this.inventoryService = new InventoryIntegrationService();
    this.createOrder = this.createOrder.bind(this);
    this.streamProductUpdates = this.streamProductUpdates.bind(this);
    this.updateStockBatch = this.updateStockBatch.bind(this);
    this.processLiveOrders = this.processLiveOrders.bind(this);
  }

  async createOrder(req, res) {
    const { productId, amount } = req.body || {};
    if (typeof productId !== 'string' || !productId.trim() || !Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Informe productId e amount inteiro maior que zero.' });
    }
    try {
      const stockStatus = await this.inventoryService.checkStock(productId);
      if (!stockStatus.available || stockStatus.quantity < amount) {
        return res.status(400).json({ error: 'Estoque insuficiente' });
      }
      return res.status(201).json({
        message: 'Pedido criado com sucesso',
        productId,
        amount,
      });
    } catch (error) {
      console.error('[HTTP] Falha ao consultar estoque:', error.message);
      return res.status(502).json({ error: 'Erro de integração ao processar pedido' });
    }
  }

  async streamProductUpdates(req, res) {
    const category = req.params.category;
    try {
      const updates = await this.inventoryService.streamProductUpdates(category);
      return res.status(200).json({ category, updates });
    } catch (error) {
      console.error('[HTTP] Falha ao receber atualizações:', error.message);
      return res.status(502).json({ error: 'Erro ao consultar atualizações do inventário' });
    }
  }

  async updateStockBatch(req, res) {
    try {
      const batchPath = path.resolve(__dirname, '../../../lote-produtos.json');
      const content = await fs.readFile(batchPath, 'utf8');
      const products = JSON.parse(content);
      if (!Array.isArray(products)) {
        return res.status(500).json({ error: 'lote-produtos.json deve conter uma lista.' });
      }
      const summary = await this.inventoryService.updateStockBatch(products);
      return res.status(200).json(summary);
    } catch (error) {
      console.error('[HTTP] Falha ao processar lote:', error.message);
      if (error.code === 'ENOENT') {
        return res.status(400).json({ error: 'Lote não encontrado. Execute node scripts/generate-batch.js em servico-pedidos.' });
      }
      return res.status(502).json({ error: 'Erro ao processar lote no inventário' });
    }
  }

  async processLiveOrders(req, res) {
    const { orders } = req.body || {};
    if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({ error: 'O campo orders deve ser um array não vazio.' });
    }
    const invalidOrder = orders.some((order) => (
      !order
      || typeof order.order_id !== 'string'
      || !order.order_id.trim()
      || typeof order.product_id !== 'string'
      || !order.product_id.trim()
      || !Number.isInteger(order.amount)
      || order.amount <= 0
    ));
    if (invalidOrder) {
      return res.status(400).json({ error: 'Cada pedido deve conter order_id, product_id e amount inteiro maior que zero.' });
    }
    try {
      const results = await this.inventoryService.processLiveOrders(orders);
      return res.status(200).json(results);
    } catch (error) {
      console.error('[HTTP] Falha ao processar pedidos:', error.message);
      return res.status(502).json({ error: 'Erro ao processar pedidos no inventário' });
    }
  }
}

module.exports = OrderController;
