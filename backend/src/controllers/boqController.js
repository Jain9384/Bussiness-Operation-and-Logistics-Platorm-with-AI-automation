const { sequelize, Inventory } = require('../models');

const calculateMaterial = (sqft, rule, floors) => {
    const base = sqft * rule.base_qty_per_sqft * floors;
    const wastage = base * (rule.wastage_percent / 100);
    return base + wastage;
};

exports.calculateBOQ = async (req, res) => {
    try {
        const area = parseFloat(req.query.area) || 1000;
        const location = req.query.location || 'Chennai';
        const floors = parseInt(req.query.floors) || 1;

        // Fetch construction rules
        const rules = await sequelize.query(`
            SELECT material_name, unit, base_qty_per_sqft, wastage_percent 
            FROM construction_rules 
            WHERE location = $1
        `, { bind: [location], type: sequelize.QueryTypes.SELECT });

        if (!rules || rules.length === 0) {
            console.log("❌ No construction rules found for this location");
            return res.status(404).json({ error: "Data not available in system" });
        }

        // Fetch costs
        const costs = await sequelize.query(`
            SELECT material_name, price_per_unit 
            FROM material_cost 
            WHERE location = $1
        `, { bind: [location], type: sequelize.QueryTypes.SELECT });

        const costMap = {};
        costs.forEach(c => costMap[c.material_name] = c.price_per_unit);

        // Fetch valid inventory names based on the rules
        const materialNames = rules.map(r => r.material_name);
        const inventory = await Inventory.findAll({
            where: { product_name: materialNames },
            attributes: ['product_name', 'current_stock'],
            raw: true
        });

        const inventoryMap = {};
        inventory.forEach(i => inventoryMap[i.product_name] = i.current_stock);

        const responseArray = rules.map(rule => {
            const required = calculateMaterial(area, rule, floors);
            const available = inventoryMap[rule.material_name] || 0;
            const shortage = required > available ? required - available : 0;
            const price = costMap[rule.material_name] || 0;
            const totalCost = (required * price).toFixed(2);

            return {
                Material: rule.material_name,
                Unit: rule.unit,
                Required: required.toFixed(2),
                Available: available,
                Shortage: shortage > 0 ? shortage.toFixed(2) : 0,
                Cost: `₹${price}`,
                TotalCost: `₹${totalCost}`
            };
        });

        res.json({
            project: `${area} sqft | ${location} | ${floors} Floors`,
            boq_table: responseArray
        });
    } catch (error) {
        console.error("BOQ Calculation Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// Also expose an internal function for the AI RAG engine
exports.generateInternalBOQ = async (area, location, floors) => {
    // Exact same logic without Express Req/Res overhead
    const rules = await sequelize.query(`
        SELECT material_name, unit, base_qty_per_sqft, wastage_percent 
        FROM construction_rules 
        WHERE location = $1
    `, { bind: [location], type: sequelize.QueryTypes.SELECT });

    if (!rules || rules.length === 0) return null;

    const costs = await sequelize.query(`
        SELECT material_name, price_per_unit 
        FROM material_cost 
        WHERE location = $1
    `, { bind: [location], type: sequelize.QueryTypes.SELECT });

    const costMap = {}; costs.forEach(c => costMap[c.material_name] = c.price_per_unit);

    const materialNames = rules.map(r => r.material_name);
    const inventory = await Inventory.findAll({
        where: { product_name: materialNames },
        attributes: ['product_name', 'current_stock'],
        raw: true
    });
    const inventoryMap = {}; inventory.forEach(i => inventoryMap[i.product_name] = i.current_stock);

    const responseArray = rules.map(rule => {
        const required = calculateMaterial(area, rule, floors);
        const available = inventoryMap[rule.material_name] || 0;
        const shortage = required > available ? required - available : 0;
        const price = costMap[rule.material_name] || 0;
        const totalCost = (required * price).toFixed(2);

        return {
            Material: rule.material_name,
            Unit: rule.unit,
            Required: required.toFixed(2),
            Available: available,
            Shortage: shortage > 0 ? shortage.toFixed(2) : 0,
            Cost: `₹${price}`,
            TotalCost: `₹${totalCost}`
        };
    });

    let raw_summary = `Project: ${area} sqft | ${location} | ${floors} Floors\n\n`;
    raw_summary += `Material | Unit | Required | Available | Shortage | Cost | Total Cost\n`;
    raw_summary += `-------------------------------------------------------------------\n`;
    
    responseArray.forEach(m => {
        raw_summary += `${m.Material.padEnd(20)}| ${m.Unit.padEnd(5)} | ${m.Required.toString().padEnd(8)} | ${m.Available.toString().padEnd(9)} | ${m.Shortage.toString().padEnd(8)} | ${m.Cost.padEnd(5)} | ${m.TotalCost}\n`;
    });

    return {
        table: responseArray,
        formatted_string: raw_summary
    };
};
