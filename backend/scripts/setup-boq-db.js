require('dotenv').config({ path: __dirname + '/../.env' });
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'logistics_platform',
});

async function setup() {
  try {
    console.log("Connecting to the database...");

    await pool.query(`DROP TABLE IF EXISTS material_usage_master CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS inventory CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS projects CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS boq CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS boq_summary CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS audit_logs CASCADE;`);

    console.log("Creating tables...");

    await pool.query(`
      CREATE TABLE material_usage_master (
          id SERIAL PRIMARY KEY,
          material_name VARCHAR(100),
          unit VARCHAR(50),
          usage_per_sqft NUMERIC,
          category VARCHAR(50)
      );
    `);

    await pool.query(`
      CREATE TABLE inventory (
          id SERIAL PRIMARY KEY,
          material_name VARCHAR(100),
          stock NUMERIC,
          price NUMERIC,
          warehouse VARCHAR(100),
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE projects (
          id SERIAL PRIMARY KEY,
          project_name VARCHAR(255),
          area_sqft NUMERIC,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE boq (
          id SERIAL PRIMARY KEY,
          project_id INT,
          material_name VARCHAR(100),
          required_qty NUMERIC,
          available_qty NUMERIC,
          unit VARCHAR(50),
          unit_price NUMERIC,
          total_cost NUMERIC,
          status VARCHAR(50),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE boq_summary (
          id SERIAL PRIMARY KEY,
          project_id INT,
          subtotal NUMERIC,
          tax NUMERIC,
          grand_total NUMERIC
      );
    `);

    await pool.query(`
      CREATE TABLE audit_logs (
          id SERIAL PRIMARY KEY,
          domain VARCHAR(50),
          operation VARCHAR(50),
          agent VARCHAR(100),
          payload JSONB,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("Tables created successfully.");

    // Seed Material Master
    console.log("Seeding material usage master...");
    await pool.query(`
      INSERT INTO material_usage_master (material_name, unit, usage_per_sqft, category) VALUES
      ('cement', 'kg', 0.4, 'building'),
      ('steel', 'kg', 4.0, 'building'),
      ('bricks', 'pcs', 15.0, 'building'),
      ('sand', 'cft', 0.8, 'building'),
      ('gravel', 'cft', 0.6, 'building')
    `);

    // Seed Inventory
    console.log("Seeding inventory...");
    await pool.query(`
      INSERT INTO inventory (material_name, stock, price, warehouse) VALUES
      ('cement', 5000, 350, 'Warehouse A'),
      ('steel', 20000, 60, 'Warehouse B'),
      ('bricks', 100000, 8, 'Warehouse C'),
      ('sand', 10000, 40, 'Warehouse A'),
      ('gravel', 8000, 35, 'Warehouse B')
    `);

    console.log("Seeding completed successfully.");
    process.exit(0);

  } catch (error) {
    console.error("Error setting up database:", error);
    process.exit(1);
  }
}

setup();
