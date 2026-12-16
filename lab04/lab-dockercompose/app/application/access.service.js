const AccessLog = require("../domain/access-log.entity");

class AccessService {
  constructor(dbClientFactory) {
    this.dbClientFactory = dbClientFactory;
  }

  async registerAccess(serverHostname) {
    const client = this.dbClientFactory();

    try {
      await client.connect();
      const result = await client.query(
        `INSERT INTO access_log (counter_key, server_hostname, total_historical_hits)
         VALUES (1, $1, 1)
         ON CONFLICT (counter_key) DO UPDATE
         SET server_hostname = EXCLUDED.server_hostname,
             total_historical_hits = access_log.total_historical_hits + 1,
             accessed_at = CURRENT_TIMESTAMP
         RETURNING id, server_hostname, total_historical_hits, accessed_at`,
        [serverHostname],
      );
      return AccessLog.fromDatabase(result.rows[0]);
    } catch (error) {
      console.error("[Access Service Error]:", error.message);
      throw new Error("Falha ao registrar o acesso no banco de dados.");
    } finally {
      await client.end().catch(() => {});
    }
  }
}

module.exports = AccessService;
