const AuditLog = require('../models/AuditLog');

async function listAuditLogs(req, res) {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      action,
      resourceType,
      resourceId,
      startDate,
      endDate,
    } = req.query;

    const query = {};

    if (userId) query.userId = userId;
    if (action) query.action = action;
    if (resourceType) query.resourceType = resourceType;
    if (resourceId) query.resourceId = String(resourceId);

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const skip = (Number(page) - 1) * Number(pageSize);

    const [items, total] = await Promise.all([
      AuditLog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(pageSize))
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return res.json({
      items,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    });
  } catch (err) {
    console.error('[audit/listAuditLogs]', err);
    return res.status(500).json({ message: 'Failed to list audit logs' });
  }
}

async function getAuditLogById(req, res) {
  try {
    const log = await AuditLog.findById(req.params.id).lean();
    if (!log) {
      return res.status(404).json({ message: 'Audit log not found' });
    }
    return res.json(log);
  } catch (err) {
    console.error('[audit/getAuditLogById]', err);
    return res.status(500).json({ message: 'Failed to fetch audit log' });
  }
}

module.exports = {
  listAuditLogs,
  getAuditLogById,
};
