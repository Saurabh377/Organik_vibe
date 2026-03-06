/**
 * Notification Scheduler Service
 * Processes pending notifications at startup and at regular intervals
 */

const NotificationQueue = require('./notificationQueue');

class NotificationScheduler {
  /**
   * Start the notification scheduler
   * Should be called when server starts
   */
  static startScheduler() {
    console.log('⏰ Starting Notification Scheduler...');

    // Process pending notifications on startup
    this.processPendingOnStartup();

    // Process pending notifications every 5 minutes
    setInterval(() => {
      this.processPending();
    }, 5 * 60 * 1000); // 5 minutes

    console.log('✅ Notification Scheduler started (interval: 5 minutes)');
  }

  /**
   * Process pending notifications on startup
   */
  static async processPendingOnStartup() {
    try {
      console.log('📧 Processing pending notifications on startup...');
      const result = await NotificationQueue.processPendingNotifications();
      console.log(`✅ Startup processing complete: ${result.successful} sent, ${result.failed} retrying`);
    } catch (error) {
      console.error('❌ Error processing pending notifications at startup:', error.message);
    }
  }

  /**
   * Process pending notifications periodically
   */
  static async processPending() {
    try {
      const result = await NotificationQueue.processPendingNotifications();
      if (result.processed > 0) {
        console.log(`📧 Processed ${result.processed} notifications: ${result.successful} sent, ${result.failed} retrying`);
      }
    } catch (error) {
      console.error('❌ Error processing pending notifications:', error.message);
    }
  }

  /**
   * Stop the scheduler
   */
  static stopScheduler() {
    console.log('⏹️ Notification Scheduler stopped');
  }
}

module.exports = NotificationScheduler;
