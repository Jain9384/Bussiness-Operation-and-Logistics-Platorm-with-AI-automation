// backend/src/services/dailySummaryService.js
const { db } = require('../config/firebase');
const aiService = require('./aiService');
const notificationService = require('./notificationService');

class DailySummaryService {
  // Generate daily summary report
  async generateDailySummary(date = new Date()) {
    try {
      // Set date range (start and end of day)
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // Fetch today's events
      const eventsSnapshot = await db.collection('events')
        .where('timestamp', '>=', startOfDay)
        .where('timestamp', '<=', endOfDay)
        .get();

      const events = [];
      eventsSnapshot.forEach(doc => {
        events.push({ id: doc.id, ...doc.data() });
      });

      // Calculate statistics
      const stats = this.calculateStats(events);

      // Generate AI summary
      const aiSummary = await aiService.generateDailySummary({
        totalEvents: stats.totalEvents,
        criticalEvents: stats.criticalEvents,
        resolvedEvents: stats.resolvedEvents,
        trends: stats.trends
      });

      // Get predictions
      const predictions = await aiService.predictIssues(events);

      // Create summary document
      const summary = {
        date: startOfDay,
        generatedAt: new Date(),
        stats,
        aiSummary,
        predictions,
        topEvents: stats.topEvents,
        recommendations: this.generateRecommendations(stats, predictions)
      };

      // Save to database
      const summaryDoc = await db.collection('dailySummaries').add(summary);

      // Send notification to managers
      await notificationService.sendDailySummary(summary);

      return { id: summaryDoc.id, ...summary };
    } catch (error) {
      console.error('Daily Summary Generation Error:', error);
      throw error;
    }
  }

  // Calculate daily statistics
  calculateStats(events) {
    const stats = {
      totalEvents: events.length,
      criticalEvents: 0,
      highEvents: 0,
      mediumEvents: 0,
      lowEvents: 0,
      resolvedEvents: 0,
      pendingEvents: 0,
      inProgressEvents: 0,
      delays: 0,
      damages: 0,
      thefts: 0,
      accidents: 0,
      topEvents: [],
      trends: {},
      averageResolutionTime: 0
    };

    let totalResolutionTime = 0;
    let resolvedCount = 0;

    events.forEach(event => {
      // Severity counts
      switch (event.severity) {
        case 'CRITICAL': stats.criticalEvents++; break;
        case 'HIGH': stats.highEvents++; break;
        case 'MEDIUM': stats.mediumEvents++; break;
        case 'LOW': stats.lowEvents++; break;
      }

      // Status counts
      switch (event.status) {
        case 'RESOLVED': 
          stats.resolvedEvents++; 
          if (event.resolvedAt && event.timestamp) {
            totalResolutionTime += new Date(event.resolvedAt) - new Date(event.timestamp);
            resolvedCount++;
          }
          break;
        case 'PENDING': stats.pendingEvents++; break;
        case 'IN_PROGRESS': stats.inProgressEvents++; break;
      }

      // Type counts
      switch (event.type) {
        case 'DELAY': stats.delays++; break;
        case 'DAMAGE': stats.damages++; break;
        case 'THEFT': stats.thefts++; break;
        case 'ACCIDENT': stats.accidents++; break;
      }
    });

    // Calculate average resolution time (in hours)
    if (resolvedCount > 0) {
      stats.averageResolutionTime = (totalResolutionTime / resolvedCount / (1000 * 60 * 60)).toFixed(2);
    }

    // Get top 5 critical events
    stats.topEvents = events
      .filter(e => e.severity === 'CRITICAL' || e.severity === 'HIGH')
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5)
      .map(e => ({
        id: e.id,
        type: e.type,
        severity: e.severity,
        description: e.description,
        status: e.status
      }));

    // Calculate trends
    stats.trends = {
      criticalRate: ((stats.criticalEvents / stats.totalEvents) * 100).toFixed(1),
      resolutionRate: ((stats.resolvedEvents / stats.totalEvents) * 100).toFixed(1),
      mostCommonType: this.getMostCommonType(stats)
    };

    return stats;
  }

  // Get most common event type
  getMostCommonType(stats) {
    const types = {
      DELAY: stats.delays,
      DAMAGE: stats.damages,
      THEFT: stats.thefts,
      ACCIDENT: stats.accidents
    };

    return Object.entries(types).reduce((a, b) => a[1] > b[1] ? a : b)[0];
  }

  // Generate recommendations
  generateRecommendations(stats, predictions) {
    const recommendations = [];

    if (stats.criticalEvents > 5) {
      recommendations.push({
        priority: 'HIGH',
        title: 'High Critical Event Rate',
        action: 'Review operational procedures and increase monitoring'
      });
    }

    if (stats.resolvedEvents / stats.totalEvents < 0.6) {
      recommendations.push({
        priority: 'MEDIUM',
        title: 'Low Resolution Rate',
        action: 'Allocate more resources to pending events'
      });
    }

    if (stats.delays > stats.totalEvents * 0.3) {
      recommendations.push({
        priority: 'MEDIUM',
        title: 'Frequent Delays',
        action: 'Optimize routes and schedules'
      });
    }

    predictions.forEach(pred => {
      recommendations.push({
        priority: 'HIGH',
        title: pred.type,
        action: pred.message
      });
    });

    return recommendations;
  }

  // Get latest summary
  async getLatestSummary() {
    try {
      const summarySnapshot = await db.collection('dailySummaries')
        .orderBy('date', 'desc')
        .limit(1)
        .get();

      if (summarySnapshot.empty) {
        return null;
      }

      const doc = summarySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error('Error fetching latest summary:', error);
      throw error;
    }
  }

  // Get summary by date
  async getSummaryByDate(date) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const summarySnapshot = await db.collection('dailySummaries')
        .where('date', '>=', startOfDay)
        .where('date', '<=', endOfDay)
        .limit(1)
        .get();

      if (summarySnapshot.empty) {
        return null;
      }

      const doc = summarySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error('Error fetching summary by date:', error);
      throw error;
    }
  }
}

module.exports = new DailySummaryService();