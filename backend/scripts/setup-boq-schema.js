const { sequelize } = require('../src/config/database');

async function setupBOQ() {
    try {
        console.log("Deploying Enterprise BOQ Schema (Segmented)...");

        // 1. Create Tables
        await sequelize.query(`
            DROP TABLE IF EXISTS construction_rules CASCADE;
            CREATE TABLE construction_rules (
                id SERIAL PRIMARY KEY,
                building_type TEXT,
                floors INT,
                location TEXT,
                material_name TEXT,
                unit TEXT,
                base_qty_per_sqft FLOAT,
                grade TEXT,
                wastage_percent FLOAT
            );
        `);
        await sequelize.query(`
            DROP TABLE IF EXISTS warehouses CASCADE;
            CREATE TABLE warehouses (
                id SERIAL PRIMARY KEY,
                name TEXT,
                location TEXT,
                lat FLOAT,
                lng FLOAT
            );
        `);
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS material_cost (
                id SERIAL PRIMARY KEY,
                material_name TEXT,
                location TEXT,
                price_per_unit FLOAT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS logistics_routes (
                id SERIAL PRIMARY KEY,
                warehouse_id INT,
                destination TEXT,
                distance_km FLOAT,
                avg_time_hours FLOAT
            );
        `);
        await sequelize.query(`
            CREATE TABLE IF NOT EXISTS projects (
                id SERIAL PRIMARY KEY,
                name TEXT,
                sqft FLOAT,
                floors INT,
                location TEXT,
                status TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Seed Data safely
        await sequelize.query(`
            INSERT INTO warehouses (id, name, location) VALUES 
            (1, 'Primary Hub', 'Chennai') ON CONFLICT DO NOTHING;
        `);

        await sequelize.query(`TRUNCATE TABLE construction_rules RESTART IDENTITY CASCADE;`);
        await sequelize.query(`
            INSERT INTO construction_rules (building_type, floors, location, material_name, unit, base_qty_per_sqft, grade, wastage_percent) VALUES
            ('residential', 1, 'Chennai', 'Cement OPC 53 Grade', 'bags', 0.4, 'Standard', 5.0),
            ('residential', 1, 'Chennai', 'TMT Steel Bars', 'kg', 4.0, 'Fe500', 10.0),
            ('residential', 1, 'Chennai', 'River Sand', 'cft', 1.5, 'Coarse', 20.0),
            ('residential', 1, 'Chennai', 'Bricks', 'pieces', 8.0, 'Class A', 0.0);
        `);

        await sequelize.query(`TRUNCATE TABLE material_cost RESTART IDENTITY CASCADE;`);
        await sequelize.query(`
            INSERT INTO material_cost (material_name, location, price_per_unit) VALUES
            ('Cement OPC 53 Grade', 'Chennai', 400),
            ('TMT Steel Bars', 'Chennai', 70),
            ('River Sand', 'Chennai', 50),
            ('Bricks', 'Chennai', 8);
        `);

        console.log("Enterprise BOQ schema deployed and seeded successfully.");
        process.exit(0);
    } catch (e) {
        console.error("BOQ deployment failed:", e.message);
        if (e.original) console.error("SQL Error:", e.original.message);
        process.exit(1);
    }
}

setupBOQ();
