require('dotenv').config();
const { KnowledgeBase, sequelize } = require('../config/database');
const hybridSearchService = require('../services/hybridSearchService');

const CONSTRUCTION_DATA = [
    {
        title: "Material Requirements for 1000 sq ft House",
        category: "construction_estimate",
        content: `For a standard 1000 sq ft residential building (ground floor), the approximate material requirements are:
- Cement: 400 to 450 bags (Grade 43 or 53)
- Steel (TMT): 3.5 to 4 metric tons
- Sand: 1,800 to 2,000 cubic feet (River sand or M-sand)
- Aggregate (20mm & 40mm): 1,200 to 1,500 cubic feet
- Bricks: 15,000 to 20,000 units (depending on wall thickness)
- Tiles (Flooring): 1,200 to 1,300 sq ft (including wastage)
- Paint (Interior/Exterior): 150 to 180 liters
- Electrical Cables & Fittings: Standard residential kit
- Plumbing & Sanitary: Standard 2BHK set`,
        tags: ["estimate", "1000sqft", "materials", "budget"]
    },
    {
        title: "Cement Grades and Usage",
        category: "building_materials",
        content: `OPC 43 Grade Cement: Used for general civil construction work, plastering, and RCC work where high initial strength is not required.
OPC 53 Grade Cement: High strength cement used for structural elements like beams, columns, and slabs in multi-story buildings.
PPC (Portland Pozzolana Cement): Highly durable and resistant to chemical attacks, ideal for plastering and brickwork.`,
        tags: ["cement", "grades", "construction"]
    },
    {
        title: "Steel Reinforcement (TMT) Guidelines",
        category: "building_materials",
        content: `TMT (Thermo-Mechanically Treated) bars are preferred for construction due to their high strength and flexibility. 
Fe 500 and Fe 550 are common grades. Fe 500 is standard for residential buildings.
Proper storage is crucial to avoid rusting (corrosion).`,
        tags: ["steel", "tmt", "reinforcement"]
    },
    {
        title: "Sand Variety in Construction",
        category: "building_materials",
        content: `River Sand: Natural sand with rounded grains, ideal for all construction. Becoming scarce.
M-Sand (Manufactured Sand): Produced by crushing rocks. Environmentally friendly and now widely accepted for RCC and plastering.
Pit Sand: Coarse sand found in pits, often contains clay; needs thorough washing before use.`,
        tags: ["sand", "m-sand", "river-sand"]
    }
];

async function seed() {
    try {
        console.log('Syncing database...');
        await sequelize.sync();

        console.log('Seeding Construction Knowledge Base...');

        for (const data of CONSTRUCTION_DATA) {
            // Check if already exists
            const existing = await KnowledgeBase.findOne({ where: { title: data.title } });
            if (existing) {
                console.log(`Skipping existing: ${data.title}`);
                continue;
            }

            const kb = await KnowledgeBase.create(data);
            console.log(`Created KB entry: ${data.title}`);

            // Generate embedding
            console.log(`Generating embedding for: ${data.title}...`);
            await hybridSearchService.indexDocument('knowledge_base', kb.id, `${data.title} ${data.content}`);
        }

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
