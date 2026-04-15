/**
 * Models Entry Point
 * 
 * Re-exports models from database config where they are initialized.
 * This resolves the 'MODULE_NOT_FOUND' error when routes import from '../models'.
 */
const db = require('../config/database');
module.exports = {
  sequelize: db.sequelize,
  Sequelize: db.Sequelize,
  ...db.models
};
