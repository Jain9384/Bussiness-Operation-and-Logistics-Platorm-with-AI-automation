const { Op } = require('sequelize');
const { models, sequelize } = require('../config/database');
const { Inventory, InventoryAsset, StockMovement, Risk } = models;
const logger = require('../utils/logger');

/**
 * Inventory Service
 */
class InventoryService {
    /**
     * Robustly parse quantity from input (handles strings like "4 UNITS")
     */
    static parseQuantity(input) {
        if (typeof input === 'number') return input;
        if (!input || typeof input !== 'string') return 0;

        // Try direct conversion first
        const directValue = Number(input);
        if (!isNaN(directValue)) return directValue;

        // Regex to find the first decimal or integer in a string
        const match = input.match(/(\d+(\.\d+)?)/);
        return match ? parseFloat(match[1]) : 0;
    }

    /**
     * Find product by ID, SKU, or Name (Multi-Strategy, Multi-Table)
     */
    static async findProductByIdentifier(identifier, options = {}) {
        if (!identifier) return null;

        const findInModel = async (Model, idField) => {
            // 1. Try UUID lookup
            if (typeof identifier === 'string' && identifier.length === 36) {
                const productById = await Model.findByPk(identifier, options);
                if (productById) return productById;
            }

            // 2. Try SKU lookup (Exact)
            const productBySkuExact = await Model.findOne({
                where: { sku: identifier },
                ...options
            });
            if (productBySkuExact) return productBySkuExact;

            // 3. Robust handling for multi-part strings (e.g., "SKU • PRICE" or "SKU - NAME")
            if (typeof identifier === 'string' && (identifier.includes('•') || identifier.includes('|') || identifier.includes('-'))) {
                const parts = identifier.split(/[•|\-]/).map(p => p.trim());
                for (const part of parts) {
                    if (!part) continue;
                    const productByPart = await Model.findOne({
                        where: { sku: part },
                        ...options
                    });
                    if (productByPart) return productByPart;
                }
            }

            // 4. Try Name lookup (Case Insensitive)
            const nameField = Model.name === 'InventoryAsset' ? 'asset_name' : 'product_name';
            const productByName = await Model.findOne({
                where: {
                    [nameField]: { [Op.iLike]: `%${identifier}%` }
                },
                ...options
            });
            return productByName;
        };

        // Strategy: Search primary Inventory Ledger (New Construction Architecture)
        const asset = await findInModel(models.InventoryAsset, 'id');
        if (asset) return asset;

        // Legacy Fallback (ONLY if identifier is an integer)
        const isInteger = !isNaN(parseInt(identifier)) && String(parseInt(identifier)) === String(identifier);
        if (isInteger) {
            return await findInModel(models.Inventory, 'inventory_id');
        }

        return null;
    }

    /**
     * Validate if order items are in stock
     */
    static async validateOrderStock(orderItems) {
        const result = {
            valid: true,
            outOfStock: [],
            lowStock: [],
        };

        for (const item of orderItems) {
            const inventoryId = item.inventory_item_id || item.product_id || item.asset_id;
            const product = await InventoryService.findProductByIdentifier(inventoryId);

            console.log("FULL PRODUCT OBJECT:", product ? product.toJSON() : 'NULL');

            if (!product) {
                console.warn(`[Inventory] Product NOT found for identifier: ${inventoryId}`);
                result.valid = false;
                result.outOfStock.push({
                    product_id: inventoryId,
                    asset_name: item.product_name || 'Unknown Product',
                    requested: item.quantity,
                    available: 0,
                });
                continue;
            }

            console.log("RAW VALUES:", {
                db_quantity: product.quantity,
                db_raw: product.getDataValue ? product.getDataValue('current_stock') : 'N/A',
                order_quantity: item.quantity
            });

            let available = Number(product.quantity || (product.getDataValue ? product.getDataValue('current_stock') : 0));
            if (isNaN(available)) available = 0;

            const required = InventoryService.parseQuantity(item.quantity) || 0;

            console.log("CONVERTED VALUES:", {
                available,
                required,
                type_db: typeof product.quantity,
                type_order: typeof item.quantity
            });

            if (available < required || isNaN(required)) {
                console.error("❌ STOCK INSUFFICIENT OR NaN DETECTED:", { available, required });
                result.valid = false;
                result.outOfStock.push({
                    product_id: inventoryId || product.inventory_id,
                    asset_name: product.product_name || item.product_name || 'Unknown Product',
                    requested: required,
                    available: available,
                });
                continue;
            } else if (available <= Number(product.reorder_threshold)) {
                result.lowStock.push({
                    product_id: product.inventory_id,
                    asset_name: product.product_name,
                    available: available,
                    threshold: product.reorder_threshold,
                });
            }
        }

        return result;
    }

    /**
     * Reserve inventory for order (Transaction-safe & Multi-Model Aware)
     */
    static async reserveInventoryForOrder(orderId, orderItems, userId = null, transaction) {
        if (!transaction) throw new Error('Transaction required for inventory reservation');

        for (const item of orderItems) {
            const inventoryId = item.inventory_item_id || item.product_id || item.asset_id;
            
            // 🔹 Find the product using our multi-table lookup (locks the row)
            const product = await InventoryService.findProductByIdentifier(inventoryId, {
                transaction,
                lock: true
            });

            if (!product) {
                console.warn(`[Inventory] CRITICAL: Product NOT found during reservation: ${inventoryId}`);
                throw new Error(`Product ${inventoryId} not found`);
            }

            // Standardize field access
            const available = Number(product.current_stock);
            const required = InventoryService.parseQuantity(item.quantity);
            const threshold = Number(product.reorder_threshold) || 10;
            const assetName = product.product_name || 'Standard Asset';
            const productId = product.id || product.item_id || product.inventory_id;

            if (isNaN(available) || isNaN(required)) {
                throw new Error(`Invalid stock values for ${assetName}`);
            }

            if (available < required) {
                throw new Error(`Insufficient stock for ${assetName}. Available: ${available}, Required: ${required}`);
            }

            // ✅ 1. Reduce inventory safely
            const newQuantity = available - required;
            
            product.current_stock = newQuantity;
            product.quantity = newQuantity; // Update virtual field too
            await product.save({ transaction });

            // ✅ 2. Log Movement
            await StockMovement.create({
                asset_id: productId,
                type: 'OUT',
                quantity: required,
                reference_id: orderId,
                created_by: userId
            }, { transaction });

            // ✅ 3. Risk Assessment
            const riskScore = Math.max(0, Math.round(((threshold - newQuantity) / threshold) * 100));

            if (newQuantity <= threshold) {
                const level = newQuantity <= (threshold / 2) ? "CRITICAL" : "LOW";
                
                const [risk, created] = await Risk.findOrCreate({
                    where: { module: 'INVENTORY', reference_id: productId, status: 'Active' },
                    defaults: {
                        risk_type: 'Inventory Risk',
                        risk_level: level,
                        risk_score: riskScore,
                        description: `Low stock: ${assetName} (${newQuantity} left)`,
                        factor_data: { current_stock: newQuantity, threshold }
                    },
                    transaction
                });

                if (!created) {
                    risk.risk_score = riskScore;
                    risk.risk_level = level;
                    risk.description = `Low stock: ${assetName} (${newQuantity} left)`;
                    risk.factor_data = { current_stock: newQuantity, threshold };
                    await risk.save({ transaction });
                }

                try {
                    const io = require('../websocket').getIO();
                    if (io) io.emit("inventory_risk", { product_id: productId, name: assetName, quantity: newQuantity, risk_level: level, risk_score: riskScore });
                } catch (e) {}
            } else {
                await Risk.update({ status: 'Resolved' }, { where: { module: 'INVENTORY', reference_id: productId, status: 'Active' }, transaction });
            }

            try {
                const io = require('../websocket').getIO();
                if (io) io.emit("inventory_update", { product_id: productId, quantity: newQuantity });
            } catch (e) {}
        }
    }

    /**
     * Deduct inventory for order (wrapper for reserveInventoryForOrder)
     */
    static async deductInventoryForOrder(orderId, orderItems, userId = null, transaction) {
        return await this.reserveInventoryForOrder(orderId, orderItems, userId, transaction);
    }

    /**
     * Restore inventory for cancelled order
     */
    static async restoreInventoryForOrder(orderId, orderItems, userId = null) {
        const transaction = await sequelize.transaction();

        try {
            for (const item of orderItems) {
                const inventoryId = item.product_id || item.inventory_item_id || item.asset_id;
                const product = await InventoryService.findProductByIdentifier(inventoryId, {
                    transaction,
                    lock: true
                });

                if (!product) continue;

                const currentStock = Number(product.current_stock || product.quantity);
                const restoredQty = InventoryService.parseQuantity(item.quantity);
                const newQty = currentStock + restoredQty;
                const productId = product.id || product.inventory_id || product.item_id;

                product.current_stock = newQty;
                product.quantity = newQty; // Update virtual field too
                await product.save({ transaction });

                await StockMovement.create({
                    asset_id: productId,
                    type: 'IN',
                    quantity: restoredQty,
                    reference_id: orderId,
                    created_by: userId
                }, { transaction });
            }

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Get low stock items
     */
    static async getLowStockItems() {
        return await InventoryAsset.findAll({
            where: {
                current_stock: {
                    [Op.lte]: sequelize.literal('"critical_threshold"'),
                },
            },
            order: [[sequelize.literal('"current_stock"'), 'ASC']],
        });
    }
}

module.exports = InventoryService;
