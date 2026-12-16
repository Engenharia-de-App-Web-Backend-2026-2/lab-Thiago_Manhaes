class AccessLog {
  constructor({ id, serverHostname, totalHistoricalHits, accessedAt }) {
    this.id = id;
    this.serverHostname = serverHostname;
    this.totalHistoricalHits = Number(totalHistoricalHits);
    this.accessedAt = accessedAt;
  }

  static fromDatabase(row) {
    return new AccessLog({
      id: row.id,
      serverHostname: row.server_hostname,
      totalHistoricalHits: row.total_historical_hits,
      accessedAt: row.accessed_at,
    });
  }

  toJSON() {
    return {
      id: this.id,
      handled_by: this.serverHostname,
      total_historical_hits: this.totalHistoricalHits,
      accessed_at: this.accessedAt,
    };
  }
}

module.exports = AccessLog;
