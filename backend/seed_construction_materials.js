const { sequelize } = require('./src/config/database');
const Inventory = require('./src/models/Inventory');

const data = [
    { id: 1, name: 'Cement OPC', category: 'Basic', unit: 'Bag', gst_rate: '28%', stock_level: 1200 },
    { id: 2, name: 'Cement PPC', category: 'Basic', unit: 'Bag', gst_rate: '28%', stock_level: 950 },
    { id: 3, name: 'White Cement', category: 'Basic', unit: 'Bag', gst_rate: '28%', stock_level: 400 },
    { id: 4, name: 'River Sand', category: 'Basic', unit: 'Ton', gst_rate: '5%', stock_level: 300 },
    { id: 5, name: 'M-Sand', category: 'Basic', unit: 'Ton', gst_rate: '5%', stock_level: 250 },
    { id: 6, name: 'Gravel', category: 'Basic', unit: 'Ton', gst_rate: '5%', stock_level: 180 },
    { id: 7, name: 'Clay Bricks', category: 'Basic', unit: 'Piece', gst_rate: '5%', stock_level: 15000 },
    { id: 8, name: 'Fly Ash Bricks', category: 'Basic', unit: 'Piece', gst_rate: '12%', stock_level: 10000 },
    { id: 9, name: 'AAC Blocks', category: 'Structural', unit: 'Piece', gst_rate: '12%', stock_level: 7000 },
    { id: 10, name: 'Concrete Blocks', category: 'Structural', unit: 'Piece', gst_rate: '12%', stock_level: 6500 },
    { id: 11, name: 'TMT Steel 8mm', category: 'Structural', unit: 'Ton', gst_rate: '18%', stock_level: 75 },
    { id: 12, name: 'TMT Steel 10mm', category: 'Structural', unit: 'Ton', gst_rate: '18%', stock_level: 60 },
    { id: 13, name: 'TMT Steel 12mm', category: 'Structural', unit: 'Ton', gst_rate: '18%', stock_level: 50 },
    { id: 14, name: 'Structural Steel Beam', category: 'Structural', unit: 'Ton', gst_rate: '18%', stock_level: 40 },
    { id: 15, name: 'Steel Angle', category: 'Structural', unit: 'Ton', gst_rate: '18%', stock_level: 35 },
    { id: 16, name: 'Binding Wire', category: 'Structural', unit: 'Kg', gst_rate: '18%', stock_level: 1200 },
    { id: 17, name: 'GI Sheet', category: 'Structural', unit: 'Sheet', gst_rate: '18%', stock_level: 300 },
    { id: 18, name: 'Aluminum Sheet', category: 'Structural', unit: 'Sheet', gst_rate: '18%', stock_level: 280 },
    { id: 19, name: 'Paver Blocks', category: 'Structural', unit: 'Piece', gst_rate: '12%', stock_level: 5000 },
    { id: 20, name: 'Hollow Blocks', category: 'Structural', unit: 'Piece', gst_rate: '12%', stock_level: 4500 },
    { id: 21, name: 'Timber Wood', category: 'Wood', unit: 'Cft', gst_rate: '12%', stock_level: 900 },
    { id: 22, name: 'Teak Wood', category: 'Wood', unit: 'Cft', gst_rate: '12%', stock_level: 650 },
    { id: 23, name: 'Plywood', category: 'Wood', unit: 'Sheet', gst_rate: '18%', stock_level: 550 },
    { id: 24, name: 'Marine Plywood', category: 'Wood', unit: 'Sheet', gst_rate: '18%', stock_level: 420 },
    { id: 25, name: 'MDF Board', category: 'Wood', unit: 'Sheet', gst_rate: '18%', stock_level: 380 },
    { id: 26, name: 'Particle Board', category: 'Wood', unit: 'Sheet', gst_rate: '18%', stock_level: 340 },
    { id: 27, name: 'Wooden Door', category: 'Wood', unit: 'Piece', gst_rate: '18%', stock_level: 150 },
    { id: 28, name: 'Door Frame', category: 'Wood', unit: 'Piece', gst_rate: '18%', stock_level: 175 },
    { id: 29, name: 'Interior Paint', category: 'Finishing', unit: 'Litre', gst_rate: '18%', stock_level: 900 },
    { id: 30, name: 'Exterior Paint', category: 'Finishing', unit: 'Litre', gst_rate: '18%', stock_level: 750 },
    { id: 31, name: 'Primer', category: 'Finishing', unit: 'Litre', gst_rate: '18%', stock_level: 600 },
    { id: 32, name: 'Wall Putty', category: 'Finishing', unit: 'Bag', gst_rate: '18%', stock_level: 500 },
    { id: 33, name: 'Waterproofing Chemical', category: 'Finishing', unit: 'Litre', gst_rate: '18%', stock_level: 350 },
    { id: 34, name: 'Ceramic Tiles', category: 'Finishing', unit: 'Box', gst_rate: '18%', stock_level: 1200 },
    { id: 35, name: 'Vitrified Tiles', category: 'Finishing', unit: 'Box', gst_rate: '18%', stock_level: 1000 },
    { id: 36, name: 'Granite', category: 'Finishing', unit: 'Sqft', gst_rate: '18%', stock_level: 5000 },
    { id: 37, name: 'Marble', category: 'Finishing', unit: 'Sqft', gst_rate: '18%', stock_level: 4200 },
    { id: 38, name: 'PVC Pipe 1 inch', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 800 },
    { id: 39, name: 'PVC Pipe 2 inch', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 600 },
    { id: 40, name: 'CPVC Pipe', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 550 },
    { id: 41, name: 'GI Pipe', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 480 },
    { id: 42, name: 'Pipe Elbow', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 900 },
    { id: 43, name: 'Water Tank 500L', category: 'Plumbing', unit: 'Piece', gst_rate: '18%', stock_level: 120 },
    { id: 44, name: 'Electrical Wire 1.5mm', category: 'Electrical', unit: 'Roll', gst_rate: '18%', stock_level: 350 },
    { id: 45, name: 'Electrical Wire 2.5mm', category: 'Electrical', unit: 'Roll', gst_rate: '18%', stock_level: 300 },
    { id: 46, name: 'Switch Board', category: 'Electrical', unit: 'Piece', gst_rate: '18%', stock_level: 420 },
    { id: 47, name: 'MCB', category: 'Electrical', unit: 'Piece', gst_rate: '18%', stock_level: 390 },
    { id: 48, name: 'LED Light', category: 'Electrical', unit: 'Piece', gst_rate: '12%', stock_level: 850 },
    { id: 49, name: 'Ceiling Fan', category: 'Electrical', unit: 'Piece', gst_rate: '18%', stock_level: 260 },
    { id: 50, name: 'Roofing Sheet', category: 'Roofing', unit: 'Sheet', gst_rate: '18%', stock_level: 700 },
    { id: 51, name: 'Polycarbonate Sheet', category: 'Roofing', unit: 'Sheet', gst_rate: '18%', stock_level: 320 },
    { id: 52, name: 'Glass Panel', category: 'Roofing', unit: 'Sqft', gst_rate: '18%', stock_level: 2800 },
    { id: 53, name: 'Aluminum Window Frame', category: 'Roofing', unit: 'Piece', gst_rate: '18%', stock_level: 140 },
    { id: 54, name: 'UPVC Window', category: 'Roofing', unit: 'Piece', gst_rate: '18%', stock_level: 110 },
    { id: 55, name: 'Nails', category: 'Hardware', unit: 'Kg', gst_rate: '18%', stock_level: 950 },
    { id: 56, name: 'Screws', category: 'Hardware', unit: 'Box', gst_rate: '18%', stock_level: 700 },
    { id: 57, name: 'Bolts & Nuts', category: 'Hardware', unit: 'Kg', gst_rate: '18%', stock_level: 650 },
    { id: 58, name: 'Door Lock', category: 'Hardware', unit: 'Piece', gst_rate: '18%', stock_level: 210 },
    { id: 59, name: 'Hinges', category: 'Hardware', unit: 'Box', gst_rate: '18%', stock_level: 480 },
    { id: 60, name: 'Construction Adhesive', category: 'Hardware', unit: 'Tube', gst_rate: '18%', stock_level: 320 }
];

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        await sequelize.sync();

        const mappedData = data.map(item => {
            const baseSku = item.name.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 5);
            return {
                product_name: item.name,
                sku: `${baseSku}-${String(item.id).padStart(3, '0')}`,
                location: `Zone-${item.category}`,
                available_quantity: item.stock_level,
                current_stock: item.stock_level, // Fallback
                reserved_quantity: 0,
                price: Math.floor(Math.random() * 500) + 50, // Mock price
                cost: Math.floor(Math.random() * 200) + 20, // Mock cost
                category: item.category,
                unit: item.unit,
                reorder_threshold: Math.max(10, Math.floor(item.stock_level * 0.1)),
                supplier_name: 'Securin Labs Wholesale',
                auto_reorder_enabled: true
            };
        });

        let added = 0;
        let skipped = 0;

        for (const product of mappedData) {
            const exists = await Inventory.findOne({ where: { product_name: product.product_name } });
            if (!exists) {
                await Inventory.create(product);
                added++;
            } else {
                skipped++;
            }
        }

        console.log(`Seeding complete! Added: ${added}, Skipped: ${skipped}`);
    } catch (error) {
        console.error('Error seeding construction materials:', error);
    } finally {
        await sequelize.close();
    }
}

seed();
