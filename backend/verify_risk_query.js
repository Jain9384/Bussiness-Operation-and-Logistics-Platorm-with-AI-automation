const { RiskRecord } = require('./src/models');
const { sequelize } = require('./src/config/database');

async function test() {
    try {
        await sequelize.authenticate();
        sequelize.options.logging = console.log;
        console.log('Testing RiskRecord.findOne with integer parameter...');
        const res = await RiskRecord.findOne({
            where: {
                reference_id: 1 // Integer passed to VARCHAR column
            }
        });
        console.log('Success!', res);
    } catch (e) {
        console.error('ERROR THROWN:', e.message);
    } finally {
        process.exit(0);
    }
}
test();
