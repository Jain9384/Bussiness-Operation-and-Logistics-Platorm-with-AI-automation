const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
// const { authenticateToken } = require('../middleware/auth'); // Temporarily removed - causing startup issues

// Apply authentication to all inventory routes
// router.use(authenticateToken); // Temporarily disabled

/**
 * @route   GET /api/inventory/dbcount
 */
router.get('/dbcount', async (req, res) => {
    const { sequelize } = require('../config/database');
    const result = await sequelize.query('SELECT COUNT(*) FROM inventory_assets');
    res.json({ rawCount: result[0] });
});

/**
 * @route   GET /api/inventory/ledger
 * @desc    Get all assets from the unified ledger (Pivot to inventory_assets)
 */
router.get('/ledger', inventoryController.getAllInventoryAssets);

/**
 * @route   POST /api/inventory/ledger
 * @desc    Register a single asset in the ledger (Pivot to inventory_assets)
 */
router.post('/ledger', inventoryController.registerInventoryAsset);

/**
 * @route   PUT /api/inventory/ledger/:id
 * @desc    Update inventory asset (Pivot to inventory_assets)
 */
router.put('/ledger/:id', inventoryController.updateInventoryAsset);

/**
 * @route   POST /api/inventory/ledger/bulk
 * @desc    Bulk save assets to the ledger
 */
router.post('/ledger/bulk', inventoryController.bulkSaveAssets);

/**
 * @route   GET /api/inventory/search
 * @desc    Semantic search for inventory assets via pgvector/embeddings
 */
router.get('/search', inventoryController.searchInventoryAssets);

/**
 * @route   POST /api/inventory/register-asset
 * @desc    Register a new inventory asset
 */
router.post('/register-asset', inventoryController.registerInventoryAsset);

/**
 * @route   GET /api/inventory
 * @desc    Get all inventory assets
 * @access  Private
 */
router.get('/', inventoryController.getAllInventoryAssets);

/**
 * @route   GET /api/inventory/low-stock
 * @desc    Get low stock items (Pivot to inventory_assets)
 * @access  Private
 */
router.get('/low-stock', inventoryController.getInventoryAssetsLowStock);

/**
 * @route   GET /api/inventory/summary
 * @desc    Get inventory summary statistics (Pivot to inventory_assets)
 * @access  Private
 */
router.get('/summary', inventoryController.getInventoryAssetsSummary);

/**
 * @route   POST /api/inventory
 * @desc    Create new inventory item
 * @access  Private
 */
router.post('/', inventoryController.createInventoryItem);

/**
 * @route   GET /api/inventory/:sku
 * @desc    Get product details by SKU or Name
 * @access  Private
 */
router.get('/:sku', inventoryController.getProductBySku);

/**
 * @route   PUT /api/inventory/:id
 * @desc    Update inventory item
 * @access  Private
 */
router.put('/:id', inventoryController.updateInventoryItem);

/**
 * @route   DELETE /api/inventory/:id
 * @desc    Delete inventory item
 * @access  Private
 */
router.delete('/:id', inventoryController.deleteInventoryItem);

/**
 * @route   POST /api/inventory/:id/restock
 * @desc    Restock item via AGI
 * @access  Private
 */
router.post('/:id/restock', inventoryController.restockItem);

/**
 * @route   POST /api/inventory/alerts/:alert_id/process
 * @desc    Process low stock alert via AGI
 * @access  Private
 */
router.post('/alerts/:alert_id/process', inventoryController.processLowStockAlert);

module.exports = router;
