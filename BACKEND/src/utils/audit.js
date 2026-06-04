const AuditLog = require('../models/AuditLog');

/**
 * Create an audit log entry. Call this after successful mutations.
 * @param {Object} options
 * @param {Object} options.req - Express request (optional; used for user and ip/userAgent)
 * @param {string} options.action - Action code e.g. 'LOGIN', 'PRODUCT_CREATE', 'USER_UPDATE'
 * @param {string} options.resourceType - e.g. 'User', 'Product', 'Order', 'Inventory'
 * @param {string} [options.resourceId] - ID of affected resource
 * @param {Object} [options.details] - Additional payload (avoid sensitive data)
 * @param {string} [options.userId] - Override user id (e.g. for login before req.user)
 * @param {string} [options.userName] - Override user name
 * @param {string} [options.userEmail] - Override user email
 */
async function createAuditLog(options) {
  const {
    req = null,
    action,
    resourceType,
    resourceId = null,
    details = {},
    userId = null,
    userName = null,
    userEmail = null,
  } = options;

  let finalUserId = userId;
  let finalUserName = userName;
  let finalUserEmail = userEmail;
  let ipAddress = null;
  let userAgent = null;

  if (req) {
    if (req.user) {
      if (finalUserId == null) finalUserId = req.user.id;
      if (finalUserName == null) finalUserName = req.user.name;
      if (finalUserEmail == null) finalUserEmail = req.user.email;
    }
    ipAddress = req.ip || req.connection?.remoteAddress || null;
    userAgent = req.get?.('user-agent') || null;
  }

  try {
    await AuditLog.create({
      userId: finalUserId || undefined,
      userName: finalUserName ?? null,
      userEmail: finalUserEmail ?? null,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : null,
      details: sanitizeDetails(details),
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error('[audit] Failed to create audit log:', err.message);
  }
}

function sanitizeDetails(details) {
  if (!details || typeof details !== 'object') return {};
  const out = { ...details };
  const sensitive = ['password', 'passwordHash', 'token', 'currentPassword', 'newPassword', 'confirmPassword'];
  for (const key of Object.keys(out)) {
    if (sensitive.some((s) => key.toLowerCase().includes(s))) {
      out[key] = '[REDACTED]';
    }
  }
  return out;
}

module.exports = { createAuditLog };
