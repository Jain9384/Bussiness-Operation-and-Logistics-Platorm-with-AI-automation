const { AssetLedger } = require('./src/models');
const { sequelize } = require('./src/config/database');

async function test() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB');
        
        const asset = await AssetLedger.findOne();
        if (asset) {
            console.log('Raw Asset:', asset.toJSON());
            console.log('Virtual Stock:', asset.stock);
            console.log('Virtual Final Price:', asset.final_price);
            
            if (asset.stock === asset.quantity && Math.abs(asset.final_price - (asset.price * 1.18)) < 0.01) {
                console.log('SUCCESS: Virtuals are working!');
            } else {
                console.log('FAILURE: Virtuals mismatch.');
            }
        } else {
            console.log('No assets found in ledger.');
        }
    } catch (err) {
        console.error('Test failed:', err);
    } finally {
        await sequelize.close();
    }
}

test();
