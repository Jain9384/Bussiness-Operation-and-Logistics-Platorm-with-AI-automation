/**
 * Quick seed script: populates the risks table with Chennai-region coordinates.
 * Uses pg directly (no ORM overhead) to avoid startup delays.
 */
const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'logistics_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
});

// Chennai region coordinate clusters for different delay zones
const chennaiClusters = [
    // Port area (High delay)
    { lat: 13.0827, lng: 80.2707, score: 85, desc: 'Port Delay Zone' },
    { lat: 13.0835, lng: 80.2720, score: 80, desc: 'Port Congestion' },
    { lat: 13.0815, lng: 80.2695, score: 78, desc: 'Customs Delay' },
    // Central Chennai (Medium delay)
    { lat: 13.0569, lng: 80.2425, score: 55, desc: 'Central Hub Bottleneck' },
    { lat: 13.0600, lng: 80.2450, score: 50, desc: 'Distribution Center Delay' },
    { lat: 13.0540, lng: 80.2400, score: 45, desc: 'Transit Point Delay' },
    // OMR Tech Corridor (Low delay)
    { lat: 12.9516, lng: 80.2012, score: 25, desc: 'OMR Delivery Zone' },
    { lat: 12.9600, lng: 80.2100, score: 20, desc: 'Sholinganallur Hub' },
    // Airport zone (High delay)
    { lat: 12.9941, lng: 80.1709, score: 90, desc: 'Airport Cargo Delay' },
    { lat: 12.9950, lng: 80.1720, score: 88, desc: 'Cargo Terminal Bottleneck' },
    // North Chennai
    { lat: 13.1200, lng: 80.2900, score: 60, desc: 'Ennore Port Route' },
    { lat: 13.1350, lng: 80.3050, score: 65, desc: 'North Corridor Delay' },
];

async function seed() {
    try {
        await client.connect();
        console.log('✔ Connected to PostgreSQL');

        // Check current count
        const count = await client.query('SELECT COUNT(*) as total FROM risks');
        console.log(`Current risks in DB: ${count.rows[0].total}`);

        // Populate coordinates for existing records without them
        const updateResult = await client.query(`
            UPDATE risks SET 
                latitude = 13.0827 + RANDOM() * 0.1 - 0.05,
                longitude = 80.2707 + RANDOM() * 0.1 - 0.05
            WHERE latitude IS NULL OR longitude IS NULL
        `);
        console.log(`✔ Updated ${updateResult.rowCount} existing risks with coordinates`);

        // Insert new synthetic delay hotspots if we have fewer than 8 geo-tagged risks
        const geoCount = await client.query('SELECT COUNT(*) as total FROM risks WHERE latitude IS NOT NULL');
        console.log(`Risks with geo data: ${geoCount.rows[0].total}`);

        if (parseInt(geoCount.rows[0].total) < 8) {
            console.log('Seeding additional heatmap points...');
            for (const cluster of chennaiClusters.slice(0, 8)) {
                await client.query(`
                    INSERT INTO risks (
                        id, module, reference_id, risk_type, risk_level, risk_score, 
                        description, status, latitude, longitude, created_at, updated_at
                    ) VALUES (
                        gen_random_uuid(), 'LOGISTICS', 'SEED-AUTO', 'delivery_delay', 
                        CASE WHEN $1 >= 70 THEN 'HIGH' WHEN $1 >= 40 THEN 'MEDIUM' ELSE 'LOW' END,
                        $1, $2, 'Active', $3, $4, NOW(), NOW()
                    ) ON CONFLICT DO NOTHING
                `, [cluster.score, cluster.desc, cluster.lat, cluster.lng]);
            }
            console.log('✔ Seeded heatmap hotspot data');
        }

        // Verify final state
        const verify = await client.query(`
            SELECT latitude, longitude, AVG(risk_score) as intensity
            FROM risks
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
            GROUP BY latitude, longitude
            LIMIT 5
        `);
        console.log('✔ Heatmap data sample:', JSON.stringify(verify.rows, null, 2));
        console.log(`✅ Total geo heatmap points: ${verify.rowCount}`);

    } catch (err) {
        console.error('ERROR:', err.message);
    } finally {
        await client.end();
        process.exit(0);
    }
}

seed();
