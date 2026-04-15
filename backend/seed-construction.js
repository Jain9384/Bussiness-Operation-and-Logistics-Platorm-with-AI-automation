require('dotenv').config();
const { Client } = require('pg');
const OpenAI = require('openai');

const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/logistics_platform'
});

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const rawData = `
| Asset Nomenclature  | SKU      | Deployment Depot | Unit        | Critical Threshold | Initial Payload | Price (₹) |
| ------------------- | -------- | ---------------- | ----------- | ------------------ | --------------- | --------- |
| OPC Cement 53 Grade | CEM_001  | MAIN_DEPOT       | Bags        | 100                | 500             | 420       |
| PPC Cement          | CEM_002  | MAIN_DEPOT       | Bags        | 100                | 450             | 380       |
| River Sand          | SAND_001 | YARD_A           | Tons        | 50                 | 200             | 1500      |
| M-Sand              | SAND_002 | YARD_A           | Tons        | 50                 | 180             | 1300      |
| 20mm Aggregate      | AGG_001  | YARD_A           | Tons        | 40                 | 150             | 1200      |
| 40mm Aggregate      | AGG_002  | YARD_A           | Tons        | 40                 | 150             | 1100      |
| Red Bricks          | BRK_001  | YARD_B           | Units       | 5000               | 20000           | 8         |
| Fly Ash Bricks      | BRK_002  | YARD_B           | Units       | 5000               | 18000           | 7         |
| AAC Blocks          | BLK_001  | YARD_B           | Units       | 2000               | 8000            | 65        |
| Steel TMT 8mm       | STL_001  | STEEL_DEPOT      | Tons        | 10                 | 50              | 55000     |
| Steel TMT 10mm      | STL_002  | STEEL_DEPOT      | Tons        | 10                 | 50              | 56000     |
| Steel TMT 12mm      | STL_003  | STEEL_DEPOT      | Tons        | 10                 | 50              | 57000     |
| Steel TMT 16mm      | STL_004  | STEEL_DEPOT      | Tons        | 10                 | 50              | 58000     |
| Steel Binding Wire  | STL_005  | STEEL_DEPOT      | Kg          | 200                | 1000            | 75        |
| Concrete Mix M20    | CON_001  | SITE_A           | Cubic Meter | 20                 | 100             | 5000      |
| Concrete Mix M25    | CON_002  | SITE_A           | Cubic Meter | 20                 | 100             | 5500      |
| Water Tank          | WAT_001  | SITE_A           | Units       | 5                  | 20              | 15000     |
| Ready Mix Concrete  | RMC_001  | SITE_A           | Cubic Meter | 20                 | 80              | 6000      |
| Shuttering Plywood  | SHUT_001 | STORE_A          | Sheets      | 50                 | 200             | 1200      |
| Centering Plates    | SHUT_002 | STORE_A          | Units       | 50                 | 300             | 900       |
| Ceramic Tiles          | TILE_001  | FIN_DEPOT        | Boxes  | 50                 | 300             | 800       |
| Vitrified Tiles        | TILE_002  | FIN_DEPOT        | Boxes  | 50                 | 300             | 1200      |
| Granite Slabs          | STN_001   | FIN_DEPOT        | Sq.ft  | 200                | 1000            | 150       |
| Marble Slabs           | STN_002   | FIN_DEPOT        | Sq.ft  | 200                | 800             | 250       |
| Wall Putty             | PUTTY_001 | STORE_B          | Bags   | 100                | 500             | 600       |
| Primer                 | PNT_001   | STORE_B          | Liters | 100                | 400             | 200       |
| Emulsion Paint         | PNT_002   | STORE_B          | Liters | 100                | 500             | 350       |
| Enamel Paint           | PNT_003   | STORE_B          | Liters | 100                | 400             | 300       |
| Waterproofing Chemical | CHEM_001  | STORE_B          | Liters | 50                 | 200             | 450       |
| Tile Adhesive          | CHEM_002  | STORE_B          | Bags   | 100                | 400             | 500       |
| Electrical Wire 1.5mm | ELEC_001 | ELEC_DEPOT       | Rolls | 50                 | 200             | 1200      |
| Electrical Wire 2.5mm | ELEC_002 | ELEC_DEPOT       | Rolls | 50                 | 200             | 1500      |
| Switches              | ELEC_003 | ELEC_DEPOT       | Units | 100                | 500             | 120       |
| Sockets               | ELEC_004 | ELEC_DEPOT       | Units | 100                | 500             | 150       |
| LED Bulbs             | ELEC_005 | ELEC_DEPOT       | Units | 200                | 1000            | 100       |
| Distribution Board    | ELEC_006 | ELEC_DEPOT       | Units | 20                 | 100             | 2500      |
| MCB                   | ELEC_007 | ELEC_DEPOT       | Units | 50                 | 200             | 400       |
| PVC Conduits          | ELEC_008 | ELEC_DEPOT       | Units | 100                | 500             | 200       |
| PVC Pipes 1 inch   | PLMB_001 | PLUMB_DEPOT      | Units | 100                | 500             | 250       |
| PVC Pipes 2 inch   | PLMB_002 | PLUMB_DEPOT      | Units | 100                | 400             | 400       |
| CPVC Pipes         | PLMB_003 | PLUMB_DEPOT      | Units | 100                | 400             | 500       |
| Pipe Fittings      | PLMB_004 | PLUMB_DEPOT      | Units | 200                | 800             | 50        |
| Water Taps         | PLMB_005 | PLUMB_DEPOT      | Units | 100                | 300             | 700       |
| Shower Units       | PLMB_006 | PLUMB_DEPOT      | Units | 50                 | 150             | 1500      |
| Concrete Mixer     | EQP_001 | EQUIP_DEPOT      | Units | 5                  | 20              | 75000     |
| Vibrator Machine   | EQP_002 | EQUIP_DEPOT      | Units | 5                  | 20              | 15000     |
| Cutting Machine    | EQP_003 | EQUIP_DEPOT      | Units | 5                  | 15              | 12000     |
| Drill Machine      | EQP_004 | EQUIP_DEPOT      | Units | 10                 | 30              | 5000      |
| Welding Machine    | EQP_005 | EQUIP_DEPOT      | Units | 5                  | 15              | 20000     |
| Wheel Barrow       | EQP_006 | EQUIP_DEPOT      | Units | 20                 | 80              | 4000      |
| Safety Helmets     | SAFE_001 | STORE_C          | Units | 100                | 500             | 300       |
| Safety Gloves      | SAFE_002 | STORE_C          | Units | 100                | 500             | 100       |
| Reflective Jackets | SAFE_003 | STORE_C          | Units | 100                | 300             | 250       |
| Pallets            | LOG_001  | YARD_C           | Units | 50                 | 200             | 1200      |
| Container Boxes    | LOG_002  | YARD_C           | Units | 50                 | 150             | 2500      |
`;

// Helper to calculate cosine similarity safely via pure JS when pgvector is unavailable
const extractItems = (data) => {
    return data.split('\n')
        .filter(line => line.includes('|') && !line.includes('Asset Nomenclature') && !line.includes('---'))
        .map(line => {
            const parts = line.split('|').map(p => p.trim()).filter(Boolean);
            if(parts.length < 7) return null;
            return {
                asset_name: parts[0],
                sku: parts[1],
                depot: parts[2],
                unit: parts[3],
                critical_threshold: parseInt(parts[4]),
                quantity: parseInt(parts[5]),
                price: parseFloat(parts[6])
            };
        }).filter(Boolean);
}

async function runSeed() {
    await client.connect();
    
    // Check if table exists
    await client.query("CREATE TABLE IF NOT EXISTS inventory_assets (id SERIAL PRIMARY KEY, asset_name TEXT NOT NULL, sku VARCHAR(100) UNIQUE NOT NULL, depot TEXT NOT NULL, unit TEXT NOT NULL, critical_threshold INTEGER DEFAULT 0, quantity INTEGER DEFAULT 0, price NUMERIC(10, 2) DEFAULT 0.00, embedding JSONB)");
    
    // Clear out old data
    await client.query('TRUNCATE TABLE inventory_assets RESTART IDENTITY');
    console.log('Cleared table "inventory_assets"');
    
    const items = extractItems(rawData);
    console.log(`Parsed ${items.length} items from markdown.`);
    
    for(const item of items) {
        // Generate an openai embedding
        console.log(`Embedding: ${item.asset_name}`);
        
        // Wait gracefully 
        await new Promise(r => setTimeout(r, 10));

        try {
            // Bypass embedding due to quota limits, insert null
            const vector = null;
            
            // Insert into the DB
            await client.query(
                `INSERT INTO inventory_assets (asset_name, sku, depot, unit, critical_threshold, quantity, price, embedding) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 ON CONFLICT (sku) DO UPDATE SET quantity = EXCLUDED.quantity, price = EXCLUDED.price, embedding = EXCLUDED.embedding`,
                [item.asset_name, item.sku, item.depot, item.unit, item.critical_threshold, item.quantity, item.price, JSON.stringify(vector)]
            );
            console.log(`Saved: ${item.asset_name}`);
        } catch(err) {
            console.error(`Failed to seed ${item.asset_name}:`, err.message);
        }
    }
    
    console.log('Completed Seeding Construction Materials');
    await client.end();
}

runSeed();
