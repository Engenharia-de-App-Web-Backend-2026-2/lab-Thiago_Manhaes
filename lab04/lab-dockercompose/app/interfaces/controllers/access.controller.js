const os = require("node:os");
const AccessService = require("../../application/access.service");
const { createDatabaseClient } = require("../../infrastructure/database/pg.config");

const accessService = new AccessService(createDatabaseClient);

async function handleAccessRequest(req, res) {
  try {
    const accessLog = await accessService.registerAccess(os.hostname());
    return res.status(200).json(accessLog.toJSON());
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = { handleAccessRequest };
