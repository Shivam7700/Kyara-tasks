
const { pool } = require('../config/database');

class Template {
  static async create(templateData) {
    const {
      name,
      description,
      template_type,
      content,
      camera_model,
      created_by
    } = templateData;

    const query = `
      INSERT INTO export_templates 
      (name, description, template_type, content, camera_model, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [name, description, template_type, content, camera_model, created_by];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM export_templates WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findAll(filters = {}) {
    let query = 'SELECT * FROM export_templates WHERE 1=1';
    const values = [];
    let paramCount = 0;

    if (filters.template_type) {
      paramCount++;
      query += ` AND template_type = $${paramCount}`;
      values.push(filters.template_type);
    }

    if (filters.is_active !== undefined) {
      paramCount++;
      query += ` AND is_active = $${paramCount}`;
      values.push(filters.is_active);
    }

    if (filters.camera_model) {
      paramCount++;
      query += ` AND $${paramCount} = ANY(camera_model)`;
      values.push(filters.camera_model);
    }

    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, values);
    return result.rows;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 0;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    paramCount++;
    fields.push('updated_at = CURRENT_TIMESTAMP');
    fields.push('version = version + 1');
    
    values.push(id);
    
    const query = `
      UPDATE export_templates 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM export_templates WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Template;