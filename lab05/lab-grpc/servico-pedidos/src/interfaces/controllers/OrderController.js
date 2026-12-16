const InventoryIntegrationService = require('../../services/InventoryIntegrationService');

class OrderController {
  constructor() {
    this.inventoryService = new InventoryIntegrationService();
    this.createOrder = this.createOrder.bind(this);
    this.streamProductUpdates = this.streamProductUpdates.bind(this);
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

}

module.exports = OrderController;
