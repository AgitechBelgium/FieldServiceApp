const { query } = require('../config/database-sqlite');
const logger = require('../utils/logger');

class Photo {
  constructor(row) {
    this.id = row.id;
    this.task_id = row.task_id;
    this.photo_base64 = row.photo_base64;
    this.description = row.description;
    this.file_name = row.file_name;
    this.file_size = row.file_size;
    this.mime_type = row.mime_type;
    this.created_at = row.created_at;
  }

  static async create({ task_id, photo_base64, description, file_name, file_size, mime_type }) {
    const res = await query(
      `INSERT INTO photos (task_id, photo_base64, description, file_name, file_size, mime_type, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, datetime('now')) RETURNING id`,
      [task_id, photo_base64, description || '', file_name || null, file_size || null, mime_type || 'image/jpeg']
    );
    return await Photo.findById(res.rows[0].id);
  }

  static async findById(id) {
    const res = await query(`SELECT * FROM photos WHERE id = $1`, [id]);
    if (!res.rows || res.rows.length === 0) return null;
    return new Photo(res.rows[0]);
  }

  static async findByTask(task_id) {
    const res = await query(`SELECT * FROM photos WHERE task_id = $1 ORDER BY created_at DESC`, [task_id]);
    return (res.rows || []).map((r) => new Photo(r));
  }

  static async delete(id) {
    await query(`DELETE FROM photos WHERE id = $1`, [id]);
    return true;
  }
}

module.exports = Photo;


