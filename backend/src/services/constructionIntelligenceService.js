const { InventoryAsset } = require('../models');
const { Op } = require('sequelize');

class ConstructionIntelligenceService {
    constructor() {
        // Standard Construction Ratios (per sqft)
        this.RATIOS = {
            CEMENT: 0.4,  // bags per sqft
            STEEL: 4.0,   // kg per sqft
            SAND: 1.5,    // cft per sqft
            BRICKS: 50,   // bricks per sqft (approx for standard wall)
            AGGREGATE: 0.8 // cft per sqft
        };
    }

    /**
     * Estimates materials required for a given area in sqft
     * @param {number} sqft 
     */
    async estimateMaterials(sqft) {
        if (!sqft || isNaN(sqft)) return null;

        const requirements = {
            cement: { amount: Math.ceil(sqft * this.RATIOS.CEMENT), unit: 'Bags' },
            steel: { amount: Math.ceil(sqft * this.RATIOS.STEEL), unit: 'KG' },
            sand: { amount: Math.ceil(sqft * this.RATIOS.SAND), unit: 'CFT' },
            bricks: { amount: Math.ceil(sqft * this.RATIOS.BRICKS), unit: 'Pcs' },
            aggregate: { amount: Math.ceil(sqft * this.RATIOS.AGGREGATE), unit: 'CFT' }
        };

        // Cross-reference with Inventory
        const shortages = await this.checkInventoryShortage(requirements);

        return {
            sqft,
            requirements,
            shortages,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Checks if current inventory levels can meet the requirements
     */
    async checkInventoryShortage(requirements) {
        const shortages = [];
        
        for (const [material, data] of Object.entries(requirements)) {
            try {
                // Find matching asset in inventory (case-insensitive fuzzy match)
                const asset = await InventoryAsset.findOne({
                    where: {
                        asset_name: {
                            [Op.iLike]: `%${material}%`
                        }
                    }
                });

                if (!asset || asset.quantity < data.amount) {
                    shortages.push({
                        material: material.toUpperCase(),
                        required: data.amount,
                        available: asset ? asset.quantity : 0,
                        shortage: data.amount - (asset ? asset.quantity : 0),
                        unit: data.unit
                    });
                }
            } catch (error) {
                console.error(`[Construction Service] Error checking inventory for ${material}:`, error.message);
            }
        }
        
        return shortages;
    }
}

module.exports = new ConstructionIntelligenceService();
