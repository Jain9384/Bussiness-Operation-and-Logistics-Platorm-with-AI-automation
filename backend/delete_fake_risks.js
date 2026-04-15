const { Op } = require('sequelize');
const db = require('./src/config/database');

async function clean() {
    const { Risk } = db.models;
    try {
        const deleted = await Risk.destroy({
            where: {
                description: {
                    [Op.iLike]: '%Automated%'
                }
            }
        });
        console.log(`Deleted ${deleted} placeholder risk records.`);
    } catch(e) {
        console.error(e);
    }
    process.exit(0);
}
clean();
