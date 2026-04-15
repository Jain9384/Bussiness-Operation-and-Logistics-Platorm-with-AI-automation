const { Notification, NotificationPreference, User } = require('../models');
const logger = require('../utils/logger');

/**
 * Notification Service
 * Handles creation, routing, and delivery of notifications
 * 
 * Routing Logic: Event → Priority → Channel → User Preferences → Delivery
 */

class NotificationService {
  /**
   * Create and route notification
   */
  async createNotification({
    userId,
    category,
    priority,
    title,
    message,
    metadata = {}
  }) {
    try {
      // Get user preferences
      const preferences = await this.getUserPreferences(userId, category);

      // Check if category is enabled
      if (!preferences.enabled) {
        logger.info(`Notification muted: category ${category} disabled for user ${userId}`);
        return null;
      }

      // Check minimum priority
      if (!this.meetsPriorityThreshold(priority, preferences.min_priority)) {
        logger.info(`Notification muted: priority ${priority} below threshold ${preferences.min_priority}`);
        return null;
      }

      // Determine channels based on priority and preferences
      const channels = this.determineChannels(priority, preferences);

      // Check quiet hours (only for low/medium priority)
      const deliveryStatus = await this.checkQuietHours(userId, priority);

      // Create notification record
      const notification = await Notification.create({
        user_id: userId,
        category,
        priority,
        title,
        message,
        channels,
        delivery_status: deliveryStatus,
        metadata
      });

      // Route to channels if not muted
      if (deliveryStatus === 'delivered') {
        await this.routeNotification(notification, channels);
      }

      logger.info(`Notification created: ${notification.notification_id} (${category}/${priority})`);
      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Get user preferences for category
   */
  async getUserPreferences(userId, category) {
    try {
      let prefs = await NotificationPreference.findOne({
        where: { user_id: userId }
      });

      // Create default preferences if not exist
      if (!prefs) {
        const user = await User.findByPk(userId);
        const roleDefaults = NotificationPreference.getRoleDefaults(user?.role || 'warehouse');

        prefs = await NotificationPreference.create({
          user_id: userId,
          preferences: roleDefaults
        });
      }

      return prefs.preferences[category] || { enabled: true, channels: ['in-app'], min_priority: 'low' };
    } catch (error) {
      logger.error('Error getting user preferences:', error);
      return { enabled: true, channels: ['in-app'], min_priority: 'low' };
    }
  }

  /**
   * Check if priority meets threshold
   */
  meetsPriorityThreshold(priority, minPriority) {
    const priorityLevels = { low: 1, medium: 2, high: 3, critical: 4 };
    return priorityLevels[priority] >= priorityLevels[minPriority];
  }

  /**
   * Priority-based channel routing
   */
  determineChannels(priority, preferences) {
    const channels = [];

    // Always send in-app if enabled
    if (preferences.channels.includes('in-app')) {
      channels.push('in-app');
    }

    // Email for high/critical priority
    if (priority === 'high' || priority === 'critical') {
      if (preferences.channels.includes('email')) {
        channels.push('email');
      }
    }

    return channels;
  }

  /**
   * Check quiet hours (applies to low/medium only, never critical/high)
   */
  async checkQuietHours(userId, priority) {
    // Never mute critical/high
    if (priority === 'high' || priority === 'critical') {
      return 'delivered';
    }

    try {
      const prefs = await NotificationPreference.findOne({
        where: { user_id: userId }
      });

      if (!prefs || !prefs.quiet_hours_start || !prefs.quiet_hours_end) {
        return 'delivered';
      }

      const now = new Date();
      const currentTime = now.getHours() * 60 + now.getMinutes();

      const [startHour, startMin] = prefs.quiet_hours_start.split(':').map(Number);
      const [endHour, endMin] = prefs.quiet_hours_end.split(':').map(Number);

      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      // Check if current time is within quiet hours
      if (currentTime >= startTime && currentTime <= endTime) {
        return 'muted';
      }

      return 'delivered';
    } catch (error) {
      logger.error('Error checking quiet hours:', error);
      return 'delivered';
    }
  }

  /**
   * Route notification to channels
   */
  async routeNotification(notification, channels) {
    const promises = [];

    if (channels.includes('in-app')) {
      promises.push(this.sendInApp(notification));
    }

    if (channels.includes('email')) {
      promises.push(this.sendEmail(notification));
    }

    await Promise.all(promises);
  }

  /**
   * Send in-app notification (polling-based)
   */
  async sendInApp(notification) {
    // In-app notifications are delivered via polling
    // No action needed here - just log
    logger.info(`In-app notification ready: ${notification.notification_id}`);
  }

  /**
   * Send email notification (simulated)
   */
  async sendEmail(notification) {
    try {
      // Generate email content
      const emailContent = this.generateEmailContent(notification);

      // Get user email
      const user = await User.findByPk(notification.user_id);

      // Store simulated email in metadata
      await notification.update({
        metadata: {
          ...notification.metadata,
          email: {
            to: user?.email || 'user@example.com',
            subject: notification.title,
            body: emailContent,
            sent_at: new Date(),
            simulated: true
          }
        }
      });

      logger.info(`Email notification simulated: ${notification.notification_id}`);
    } catch (error) {
      logger.error('Error sending email notification:', error);
      await notification.update({ delivery_status: 'failed' });
    }
  }

  /**
   * Generate email content with templates
   */
  generateEmailContent(notification) {
    const templates = {
      inventory: (n) => `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #1f2937;">${n.title}</h2>
                    <p style="color: #4b5563;">${n.message}</p>
                    <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <p><strong>Product:</strong> ${n.metadata.product_name || 'N/A'}</p>
                        <p><strong>Current Stock:</strong> ${n.metadata.current_stock || 0}</p>
                        <p><strong>Min Stock:</strong> ${n.metadata.min_stock || 0}</p>
                        <p><strong>SKU:</strong> ${n.metadata.sku || 'N/A'}</p>
                    </div>
                    <p style="color: #6b7280; font-size: 12px;">This is an automated notification from the Logistics Platform.</p>
                </div>
            `,
      risk: (n) => `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #dc2626;">${n.title}</h2>
                    <p style="color: #4b5563;">${n.message}</p>
                    <div style="background: #fee2e2; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <p><strong>Risk Type:</strong> ${n.metadata.risk_type?.replace(/_/g, ' ') || 'N/A'}</p>
                        <p><strong>Severity:</strong> ${n.metadata.severity || 'N/A'}</p>
                        <p><strong>Risk Score:</strong> ${n.metadata.risk_score || 0}/10</p>
                    </div>
                    <p style="color: #6b7280; font-size: 12px;">This is an automated notification from the Logistics Platform.</p>
                </div>
            `,
      revenue: (n) => `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #1f2937;">${n.title}</h2>
                    <p style="color: #4b5563;">${n.message}</p>
                    <div style="background: #eff6ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <p><strong>Current Value:</strong> $${n.metadata.current_value?.toLocaleString() || 0}</p>
                        <p><strong>Expected Value:</strong> $${n.metadata.expected_value?.toLocaleString() || 0}</p>
                        <p><strong>Variance:</strong> ${n.metadata.variance || 0}%</p>
                    </div>
                    <p style="color: #6b7280; font-size: 12px;">This is an automated notification from the Logistics Platform.</p>
                </div>
            `,
      system: (n) => `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #1f2937;">${n.title}</h2>
                    <p style="color: #4b5563;">${n.message}</p>
                    <p style="color: #6b7280; font-size: 12px;">This is an automated notification from the Logistics Platform.</p>
                </div>
            `
    };

    return templates[notification.category]?.(notification) || notification.message;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const notification = await Notification.findByPk(notificationId);

      if (notification && !notification.read_at) {
        await notification.update({ read_at: new Date() });
      }

      return notification;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Acknowledge notification
   */
  async acknowledgeNotification(notificationId, userId) {
    try {
      const notification = await Notification.findByPk(notificationId);

      if (!notification) {
        throw new Error('Notification not found');
      }

      await notification.update({
        acknowledged_at: new Date(),
        acknowledged_by: userId
      });

      logger.info(`Notification acknowledged: ${notificationId} by user ${userId}`);
      return notification;
    } catch (error) {
      logger.error('Error acknowledging notification:', error);
      throw error;
    }
  }

  /**
   * Archive notification
   */
  async archiveNotification(notificationId) {
    try {
      const notification = await Notification.findByPk(notificationId);

      if (notification) {
        await notification.update({ archived_at: new Date() });
      }

      return notification;
    } catch (error) {
      logger.error('Error archiving notification:', error);
      throw error;
    }
  }

  /**
   * Bulk mark as read
   */
  async bulkMarkAsRead(userId, notificationIds) {
    try {
      await Notification.update(
        { read_at: new Date() },
        {
          where: {
            notification_id: notificationIds,
            user_id: userId,
            read_at: null
          }
        }
      );

      logger.info(`Bulk marked as read: ${notificationIds.length} notifications`);
    } catch (error) {
      logger.error('Error bulk marking as read:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();