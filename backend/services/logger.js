// ============================================
// Logger Service (Winston/Bunyan)
// Centralized logging for all application events
// ============================================

const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Simple logger implementation (can upgrade to Winston/Pino)
class Logger {
  constructor(name = 'OrganikVibes') {
    this.name = name;
    this.logFile = path.join(logsDir, `app-${new Date().toISOString().split('T')[0]}.log`);
  }

  formatLog(level, message, data = {}) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      service: this.name,
      message,
      ...data,
    });
  }

  writeLog(logEntry) {
    // Log to file
    fs.appendFileSync(this.logFile, logEntry + '\n', { encoding: 'utf8' });

    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.log(logEntry);
    }
  }

  info(message, data = {}) {
    const logEntry = this.formatLog('INFO', message, data);
    this.writeLog(logEntry);
  }

  error(message, error = {}) {
    const errorData = {
      errorMessage: error.message,
      stackTrace: error.stack,
      ...error,
    };
    const logEntry = this.formatLog('ERROR', message, errorData);
    this.writeLog(logEntry);
  }

  warn(message, data = {}) {
    const logEntry = this.formatLog('WARN', message, data);
    this.writeLog(logEntry);
  }

  debug(message, data = {}) {
    if (process.env.LOG_LEVEL === 'debug' || process.env.NODE_ENV === 'development') {
      const logEntry = this.formatLog('DEBUG', message, data);
      this.writeLog(logEntry);
    }
  }

  // API Request logging
  logApiRequest(method, url, statusCode, duration, userId = null) {
    this.info('API_REQUEST', {
      method,
      url,
      statusCode,
      duration: `${duration}ms`,
      userId,
    });
  }

  // Payment transaction logging
  logPaymentTransaction(type, orderId, amount, status, provider = 'razorpay') {
    this.info('PAYMENT_TRANSACTION', {
      type,
      orderId,
      amount,
      status,
      provider,
    });
  }

  // Admin action logging (audit trail)
  logAdminAction(adminId, action, resourceType, resourceId, changes = {}) {
    this.info('ADMIN_ACTION', {
      adminId,
      action,
      resourceType,
      resourceId,
      changes,
    });
  }

  // Third-party API call logging
  logExternalApiCall(provider, endpoint, method, statusCode, responseTime) {
    this.info('EXTERNAL_API_CALL', {
      provider,
      endpoint,
      method,
      statusCode,
      responseTime: `${responseTime}ms`,
    });
  }

  // Database operation logging
  logDatabaseOperation(operation, collection, duration, recordsAffected = 0) {
    this.info('DATABASE_OPERATION', {
      operation,
      collection,
      duration: `${duration}ms`,
      recordsAffected,
    });
  }

  // Webhook event logging
  logWebhookEvent(provider, eventType, status, details = {}) {
    this.info('WEBHOOK_EVENT', {
      provider,
      eventType,
      status,
      ...details,
    });
  }

  // Error tracking (can integrate with Sentry/Rollbar later)
  captureException(error, context = {}) {
    this.error('CAPTURED_EXCEPTION', {
      ...context,
      errorName: error.name,
      errorMessage: error.message,
      stack: error.stack,
    });

    // In production, send to error tracking service like Sentry
    if (process.env.NODE_ENV === 'production') {
      // TODO: Integrate with Sentry or similar
    }
  }

  // Performance monitoring
  logPerformance(operation, duration, threshold = 1000) {
    const level = duration > threshold ? 'WARN' : 'INFO';
    this.warn('PERFORMANCE_METRIC', {
      operation,
      duration: `${duration}ms`,
      slow: duration > threshold,
    });
  }
}

module.exports = new Logger();
