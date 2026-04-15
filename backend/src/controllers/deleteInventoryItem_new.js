// Simplified deletion function - replace the existing one in inventoryController.js

exports.deleteInventoryItem = async (req, res) => {
    try {
        const { id } = req.params;

        const item = await Inventory.findByPk(id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        // Capture item info before deletion for audit log
        const itemInfo = item.toJSON();

        // Simply delete the item - let database CASCADE handle related records
        await item.destroy({ force: true });

        // Audit log (fire and forget - don't block on errors)
        try {
            await auditLogger.logInventoryChange(
                'delete',
                id,
                { before: itemInfo, after: null },
                req.user?.user_id,
                { reason: 'Inventory item deleted', ip_address: req.ip }
            );
        } catch (auditError) {
            logger.warn('Failed to create audit log for deletion:', auditError);
        }

        res.json({
            success: true,
            message: 'Inventory item deleted successfully'
        });
    } catch (error) {
        logger.error('Error deleting inventory item:', error);

        // specific handling for foreign key constraint
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete this item because it is still referenced in other records (cart, orders, or stock movements). Please remove it from carts first.',
                error: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error deleting inventory item',
            error: error.message
        });
    }
};
