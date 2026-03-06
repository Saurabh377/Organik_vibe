/**
 * Circuit Breaker Pattern Implementation
 * NFR-030: Prevents cascading failures when external services are down
 * 
 * States:
 * - CLOSED: Normal operation, all requests pass through
 * - OPEN: Service is failing, requests fail immediately without attempting
 * - HALF_OPEN: Recovery mode, trying one request to see if service recovered
 */

const logger = require('./logger');

class CircuitBreaker {
  /**
   * Initialize circuit breaker
   * @param {string} name - Service name (for logging)
   * @param {object} options - Configuration
   *   - failureThreshold: Number of failures before opening (default: 5)
   *   - cooldownTime: Time in ms before trying to recover (default: 30000)
   *   - timeout: Request timeout in ms (default: 5000)
   *   - fallback: Function to call when circuit is open
   */
  constructor(name, options = {}) {
    this.name = name;
    this.failureThreshold = options.failureThreshold || 5;
    this.cooldownTime = options.cooldownTime || 30000; // 30 seconds
    this.timeout = options.timeout || 5000; // 5 seconds
    this.fallback = options.fallback || null;

    this.state = 'CLOSED'; // CLOSED | OPEN | HALF_OPEN
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.nextRetryTime = null;

    console.log(`✅ Circuit breaker initialized: ${name}`);
  }

  /**
   * Execute a request through the circuit breaker
   * @param {function} operation - Async function to execute
   * @param {array} args - Arguments to pass to operation
   * @returns {Promise<any>} Result from operation or fallback
   */
  async execute(operation, ...args) {
    const startTime = Date.now();

    try {
      // Check circuit state
      if (this.state === 'OPEN') {
        // Check if we should attempt recovery
        if (Date.now() >= this.nextRetryTime) {
          this.state = 'HALF_OPEN';
          this.successCount = 0;
          logger.log(`🟡 Circuit breaker '${this.name}' entering HALF_OPEN state (recovery attempt)`);
        } else {
          // Circuit still open, use fallback
          logger.warn(`🔴 Circuit breaker '${this.name}' is OPEN - using fallback`);
          if (this.fallback) {
            return await this.fallback(...args);
          }
          throw new Error(`Circuit breaker '${this.name}' is OPEN`);
        }
      }

      // Execute operation with timeout
      const result = await Promise.race([
        operation(...args),
        this.createTimeout(this.timeout)
      ]);

      // Success
      this.onSuccess();
      const duration = Date.now() - startTime;
      logger.debug(`✅ Circuit breaker '${this.name}' succeeded in ${duration}ms`);
      return result;

    } catch (error) {
      // Failure
      this.onFailure();
      logger.error(`❌ Circuit breaker '${this.name}' failed: ${error.message}`);

      if (this.fallback && this.state === 'OPEN') {
        logger.info(`Using fallback for '${this.name}'`);
        return await this.fallback(...args);
      }

      throw error;
    }
  }

  /**
   * Handle successful request
   */
  onSuccess() {
    this.failureCount = 0;

    if (this.state === 'HALF_OPEN') {
      // Successfully recovered
      this.state = 'CLOSED';
      this.successCount = 0;
      logger.log(`✅ Circuit breaker '${this.name}' recovered - CLOSED`);
    }
  }

  /**
   * Handle failed request
   */
  onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold && this.state !== 'OPEN') {
      this.state = 'OPEN';
      this.nextRetryTime = Date.now() + this.cooldownTime;
      logger.error(`🔴 Circuit breaker '${this.name}' is now OPEN (${this.failureCount} failures). Retrying in ${this.cooldownTime}ms`);
    }
  }

  /**
   * Create timeout promise
   */
  createTimeout(ms) {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms)
    );
  }

  /**
   * Get circuit breaker status
   */
  getStatus() {
    return {
      name: this.name,
      state: this.state,
      failureCount: this.failureCount,
      lastFailure: this.lastFailureTime,
      nextRetry: this.nextRetryTime
    };
  }

  /**
   * Reset circuit breaker manually
   */
  reset() {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.nextRetryTime = null;
    logger.log(`🔄 Circuit breaker '${this.name}' reset to CLOSED`);
  }
}

module.exports = CircuitBreaker;
