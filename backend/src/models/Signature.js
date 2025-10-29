const { query } = require('../config/database-sqlite');
const logger = require('../utils/logger');

class Signature {
  constructor(row) {
    this.id = row.id;
    this.task_id = row.task_id;
    this.signature_base64 = row.signature_base64;
    this.signed_by = row.signed_by;
    this.signed_on = row.signed_on;
    this.created_at = row.created_at;
  }

  static async create({ task_id, signature_base64, signed_by, signed_on }) {
    try {
      const result = await query(
        `INSERT INTO signatures (task_id, signature_base64, signed_by, signed_on, created_at)
         VALUES ($1, $2, $3, $4, datetime('now'))
         RETURNING id`,
        [task_id, signature_base64, signed_by, signed_on]
      );
      return await Signature.findByTaskId(task_id);
    } catch (err) {
      logger.error('Erreur création signature:', err);
      throw err;
    }
  }

  static async findByTaskId(task_id) {
    const res = await query(
      `SELECT * FROM signatures WHERE task_id = $1 LIMIT 1`,
      [task_id]
    );
    if (!res.rows || res.rows.length === 0) return null;
    return new Signature(res.rows[0]);
  }

  static async deleteByTaskId(task_id) {
    await query(`DELETE FROM signatures WHERE task_id = $1`, [task_id]);
    return true;
  }
}

module.exports = Signature;


