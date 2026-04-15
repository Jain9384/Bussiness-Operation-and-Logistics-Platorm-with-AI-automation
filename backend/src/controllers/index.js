const userController = require('./userController');
const employeeController = require('./employeeController');
const orderController = require('./orderController');
const eventController = require('./eventController');
const silentRiskController = require('./silentRiskController');
const alertController = require('./alertController');
const dailySummaryController = require('./dailySummaryController');
const authController = require('./authController');
const customerController = require('./customerController');
const supplierController = require('./supplierController');
const mlController = require('./mlController');
const analyticsController = require('./analyticsController');
const riskController = require('./riskController');

module.exports = {
    userController,
    employeeController,
    orderController,
    eventController,
    silentRiskController,
    alertController,
    dailySummaryController,
    authController,
    customerController,
    supplierController,
    mlController,
    analyticsController,
    riskController
};
