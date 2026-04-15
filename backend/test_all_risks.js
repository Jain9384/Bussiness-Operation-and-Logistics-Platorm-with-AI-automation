require('dotenv').config();
const { sequelize } = require('./src/config/database');
const riskController = require('./src/controllers/riskController');

async function test() {
    try {
        const req = {};
        let result = null;
        const res = {
            json: (data) => { result = data; },
            status: () => res
        };
        await riskController.getAllRisks(req, res);
        console.log(JSON.stringify(result, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await sequelize.close();
    }
}

test();
