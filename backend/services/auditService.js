const AuditLog = require('../models/AuditLog');

/**
 * record an admin action
 * @param {string} adminId
 * @param {string} actionType
 * @param {string} resourceType
 * @param {string|object} resourceId
 * @param {object} beforeValue
 * @param {object} afterValue
 * @param {string} ip
 */
async function recordAudit({ adminId, actionType, resourceType, resourceId = null, beforeValue = null, afterValue = null, ip = null }) {
  try {
    await AuditLog.create({
      adminUserId: adminId,
      actionType,
      resourceType,
      resourceId,
      beforeValue,
      afterValue,
      ipAddress: ip
    });
  } catch (err) {
    console.error('Failed to record audit log:', err.message);
  }
}

module.exports = { recordAudit };