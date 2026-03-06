/**
 * AWS CloudWatch Logging Service
 * NFR-035, NFR-036, NFR-037
 * Provides structured logging and metric publishing to CloudWatch
 * 
 * Environment Variables Required:
 * - AWS_REGION: AWS region (default: us-east-1)
 * - AWS_ACCESS_KEY_ID: AWS credentials (optional for local IAM)
 * - AWS_SECRET_ACCESS_KEY: AWS credentials (optional for local IAM)
 * - CLOUDWATCH_LOG_GROUP: Log group name (default: /organikvibes/app)
 * - CLOUDWATCH_LOG_STREAM: Log stream name (default: backend)
 */

let AWS = null;
try {
  AWS = require('aws-sdk');
} catch (error) {
  AWS = null;
  console.warn('⚠️ aws-sdk not installed. Install with: npm install aws-sdk');
}

const logger = require('./logger');

const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
const LOG_GROUP = process.env.CLOUDWATCH_LOG_GROUP || '/organikvibes/app';
const LOG_STREAM = process.env.CLOUDWATCH_LOG_STREAM || 'backend';

// Initialize CloudWatch clients
let cloudwatchLogs = null;
let cloudwatch = null;
let isConfigured = false;

try {
  if (!AWS) {
    throw new Error('aws-sdk not available');
  }

  // Only configure if credentials are actually provided
  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error('AWS credentials (AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY) not provided');
  }

  AWS.config.update({
    region: AWS_REGION,
    credentials: new AWS.Credentials({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    })
  });

  cloudwatchLogs = new AWS.CloudWatchLogs({ region: AWS_REGION });
  cloudwatch = new AWS.CloudWatch({ region: AWS_REGION });
  isConfigured = true;
  console.log(`✅ CloudWatch configured for region: ${AWS_REGION}`);
} catch (error) {
  console.warn(`⚠️ CloudWatch not configured: ${error.message}`);
  console.warn('Metrics will be logged locally only. To use CloudWatch, set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.');
}

class CloudWatchLogger {
  /**
   * Initialize CloudWatch log stream (create if not exists)
   * Call once at application startup
   */
  static async initialize() {
    if (!isConfigured) {
      console.log('CloudWatch not configured');
      return { success: false, message: 'CloudWatch not configured' };
    }

    try {
      // Create log group if it doesn't exist
      const groupParams = { logGroupName: LOG_GROUP };
      try {
        await cloudwatchLogs.createLogGroup(groupParams).promise();
        console.log(`✅ Created CloudWatch log group: ${LOG_GROUP}`);
      } catch (err) {
        if (err.code !== 'ResourceAlreadyExistsException') {
          throw err;
        }
      }

      // Create log stream if it doesn't exist
      const streamParams = {
        logGroupName: LOG_GROUP,
        logStreamName: LOG_STREAM
      };
      try {
        await cloudwatchLogs.createLogStream(streamParams).promise();
        console.log(`✅ Created CloudWatch log stream: ${LOG_STREAM}`);
      } catch (err) {
        if (err.code !== 'ResourceAlreadyExistsException') {
          throw err;
        }
      }

      return { success: true, message: 'CloudWatch initialized' };
    } catch (error) {
      console.error(`Failed to initialize CloudWatch: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Put log event to CloudWatch
   * NFR-035: Structured logging with metadata
   */
  static async putLogEvent(message, level = 'INFO', metadata = {}) {
    if (!isConfigured) return;

    try {
      const timestamp = new Date().getTime();
      const logMessage = JSON.stringify({
        timestamp,
        level,
        message,
        metadata,
        environment: process.env.NODE_ENV || 'development'
      });

      const params = {
        logGroupName: LOG_GROUP,
        logStreamName: LOG_STREAM,
        logEvents: [
          {
            message: logMessage,
            timestamp: timestamp
          }
        ]
      };

      await cloudwatchLogs.putLogEvents(params).promise();
    } catch (error) {
      // Don't throw - just log locally to prevent cascading failures
      logger.error(`Failed to put CloudWatch log event: ${error.message}`);
    }
  }

  /**
   * Publish metric to CloudWatch
   * NFR-036: Application metrics and performance monitoring
   */
  static async putMetric(metricName, value, unit = 'Count', metadata = {}) {
    if (!isConfigured) return;

    try {
      const params = {
        Namespace: 'OrganikVibes/Application',
        MetricData: [
          {
            MetricName: metricName,
            Value: value,
            Unit: unit,
            Timestamp: new Date(),
            Dimensions: [
              {
                Name: 'Environment',
                Value: process.env.NODE_ENV || 'development'
              },
              {
                Name: 'Service',
                Value: 'backend'
              }
            ]
          }
        ]
      };

      await cloudwatch.putMetricData(params).promise();
      logger.debug(`Metric published: ${metricName} = ${value}`);
    } catch (error) {
      logger.error(`Failed to publish metric: ${error.message}`);
    }
  }

  /**
   * Log API request
   * NFR-036: Track API performance
   */
  static async logApiRequest(endpoint, method, statusCode, responseTime, errorMessage = null) {
    await this.putLogEvent(`API Request`, 'INFO', {
      endpoint,
      method,
      statusCode,
      responseTime,
      error: errorMessage
    });

    // Publish response time metric
    await this.putMetric('APIResponseTime', responseTime, 'Milliseconds', {
      endpoint,
      method
    });

    // Publish error rate metric
    if (statusCode >= 400) {
      await this.putMetric('APIErrors', 1, 'Count', {
        statusCode,
        endpoint
      });
    }
  }

  /**
   * Log payment event
   * NFR-036: Payment transaction tracking
   */
  static async logPaymentEvent(eventType, orderId, amount, status, provider = 'razorpay') {
    await this.putLogEvent(`Payment Event: ${eventType}`, 'INFO', {
      orderId,
      amount,
      status,
      provider,
      timestamp: new Date()
    });

    // Publish payment volume metric
    await this.putMetric('PaymentVolume', amount, 'None', {
      status,
      provider
    });

    // Track payment failures
    if (status === 'failed') {
      await this.putMetric('PaymentFailures', 1, 'Count', {
        provider
      });
    }
  }

  /**
   * Log subscription event
   * NFR-036: Subscription tracking
   */
  static async logSubscriptionEvent(eventType, subscriptionId, planId, status) {
    await this.putLogEvent(`Subscription Event: ${eventType}`, 'INFO', {
      subscriptionId,
      planId,
      status,
      timestamp: new Date()
    });

    // Track subscription metrics
    await this.putMetric('SubscriptionEvents', 1, 'Count', {
      eventType,
      status
    });
  }

  /**
   * Log inventory event
   * NFR-036: Stock level monitoring
   */
  static async logInventoryEvent(productId, eventType, quantity, currentStock) {
    await this.putLogEvent(`Inventory Event: ${eventType}`, 'INFO', {
      productId,
      quantity,
      currentStock,
      timestamp: new Date()
    });

    // Track critical stock events
    if (eventType === 'critical_stock') {
      await this.putMetric('CriticalStockAlerts', 1, 'Count', {
        productId
      });
    }
  }

  /**
   * Log webhook event
   * NFR-036: Webhook reliability tracking
   */
  static async logWebhookEvent(provider, eventType, status, processingTime = null) {
    await this.putLogEvent(`Webhook Event: ${provider}/${eventType}`, 'INFO', {
      provider,
      eventType,
      status,
      processingTime,
      timestamp: new Date()
    });

    // Track webhook metrics
    if (processingTime) {
      await this.putMetric('WebhookProcessingTime', processingTime, 'Milliseconds', {
        provider,
        eventType
      });
    }

    if (status === 'failed') {
      await this.putMetric('WebhookFailures', 1, 'Count', {
        provider
      });
    }
  }

  /**
   * Log external service call
   * NFR-036: External dependency performance
   */
  static async logExternalServiceCall(serviceName, action, statusCode, responseTime, error = null) {
    await this.putLogEvent(`External Service Call: ${serviceName}`, 'INFO', {
      serviceName,
      action,
      statusCode,
      responseTime,
      error: error?.message,
      timestamp: new Date()
    });

    // Track service performance
    await this.putMetric(`${serviceName}ResponseTime`, responseTime, 'Milliseconds');

    if (statusCode >= 400 || error) {
      await this.putMetric(`${serviceName}Errors`, 1, 'Count');
    }
  }

  /**
   * Create CloudWatch Alarm
   * NFR-037: Alert configuration for critical metrics
   */
  static async createAlarm(alarmName, metricName, threshold, comparisonOperator = 'GreaterThanThreshold') {
    if (!isConfigured) return;

    try {
      const params = {
        AlarmName: alarmName,
        MetricName: metricName,
        Namespace: 'OrganikVibes/Application',
        Statistic: 'Average',
        Period: 300, // 5 minutes
        EvaluationPeriods: 2,
        Threshold: threshold,
        ComparisonOperator: comparisonOperator,
        TreatMissingData: 'notBreaching',
        Dimensions: [
          {
            Name: 'Environment',
            Value: process.env.NODE_ENV || 'development'
          }
        ]
      };

      await cloudwatch.putMetricAlarm(params).promise();
      console.log(`✅ Created CloudWatch alarm: ${alarmName}`);
      return { success: true };
    } catch (error) {
      console.error(`Failed to create alarm: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Setup recommended alarms
   * NFR-035, NFR-036, NFR-037: Production monitoring
   */
  static async setupProductionAlarms() {
    if (!isConfigured) return;

    const alarms = [
      // API Performance Alarms
      {
        name: 'HighAPIErrors',
        metric: 'APIErrors',
        threshold: 10,
        operator: 'GreaterThanThreshold',
        description: 'More than 10 API errors in 5 minutes'
      },
      // Payment Alarms
      {
        name: 'PaymentFailureRate',
        metric: 'PaymentFailures',
        threshold: 5,
        operator: 'GreaterThanThreshold',
        description: 'More than 5 failed payments in 5 minutes'
      },
      // Webhook Reliability
      {
        name: 'WebhookFailures',
        metric: 'WebhookFailures',
        threshold: 3,
        operator: 'GreaterThanThreshold',
        description: 'More than 3 webhook failures in 5 minutes'
      },
      // Stock Alerts
      {
        name: 'CriticalStockAlert',
        metric: 'CriticalStockAlerts',
        threshold: 1,
        operator: 'GreaterThanOrEqualToThreshold',
        description: 'Product critical stock detected'
      }
    ];

    for (const alarm of alarms) {
      await this.createAlarm(alarm.name, alarm.metric, alarm.threshold, alarm.operator);
    }

    return { success: true, alarms: alarms.length };
  }

  /**
   * Get metric statistics
   * Retrieve aggregated metric data from CloudWatch
   */
  static async getMetricStats(metricName, startTime, endTime, statistics = ['Sum', 'Average']) {
    if (!isConfigured) return null;

    try {
      const params = {
        Namespace: 'OrganikVibes/Application',
        MetricName: metricName,
        StartTime: startTime,
        EndTime: endTime,
        Period: 300,
        Statistics: statistics,
        Dimensions: [
          {
            Name: 'Environment',
            Value: process.env.NODE_ENV || 'development'
          }
        ]
      };

      const data = await cloudwatch.getMetricStatistics(params).promise();
      return data.Datapoints;
    } catch (error) {
      logger.error(`Failed to get metric stats: ${error.message}`);
      return null;
    }
  }

  /**
   * Health check - verify CloudWatch connectivity
   */
  static async healthCheck() {
    if (!isConfigured) {
      return { healthy: false, message: 'CloudWatch not configured' };
    }

    try {
      // Try to list log streams
      const params = { logGroupName: LOG_GROUP, limit: 1 };
      await cloudwatchLogs.describeLogStreams(params).promise();
      return { healthy: true, message: 'CloudWatch connected' };
    } catch (error) {
      return { healthy: false, message: error.message };
    }
  }
}

module.exports = CloudWatchLogger;
