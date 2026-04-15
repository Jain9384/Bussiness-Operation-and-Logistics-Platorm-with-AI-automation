// migrations/20260407_add_salary_to_employees.js
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('employees', 'salary', {
      type: Sequelize.DECIMAL(12, 2),
      allowNull: true,
      comment: 'Employee salary in local currency'
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('employees', 'salary');
  }
};
