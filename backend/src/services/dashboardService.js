const { Order, Product, User, Event } = require('../models');

class DashboardService {
  static async getDashboardData() {
    const [totalOrders, totalProducts, totalUsers, recentOrders, recentEvents] = await Promise.all([
      Order.count(),
      Product.count(),
      User.count(),
      Order.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']],
        include: ['user']
      }),
      Event.findAll({
        limit: 10,
        order: [['createdAt', 'DESC']],
        include: ['user', 'order']
      })
    ]);

    return {
      stats: {
        totalOrders,
        totalProducts,
        totalUsers,
        revenue: await this.calculateRevenue()
      },
      recentOrders,
      recentEvents
    };
  }

  static async calculateRevenue() {
    const result = await Order.sum('totalAmount', {
      where: { paymentStatus: 'paid' }
    });
    return result || 0;
  }

  static async getOrderStatusDistribution() {
    const statuses = await Order.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['status']
    });
    
    return statuses.reduce((acc, { status, count }) => {
      acc[status] = parseInt(count, 10);
      return acc;
    }, {});
  }

  static async getMonthlyRevenue() {
    const monthlyData = await Order.findAll({
      attributes: [
        [Sequelize.fn('date_trunc', 'month', Sequelize.col('createdAt')), 'month'],
        [Sequelize.fn('SUM', Sequelize.col('totalAmount')), 'revenue']
      ],
      where: {
        paymentStatus: 'paid',
        createdAt: {
          [Sequelize.Op.gte]: new Date(new Date() - 365 * 24 * 60 * 60 * 1000) // Last 12 months
        }
      },
      group: ['month'],
      order: [['month', 'ASC']]
    });

    return monthlyData.map(item => ({
      month: item.getDataValue('month'),
      revenue: parseFloat(item.getDataValue('revenue') || 0)
    }));
  }
}

module.exports = DashboardService;
