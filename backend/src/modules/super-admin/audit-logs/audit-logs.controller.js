const auditService = require("./audit-logs.service");

async function listAuditLogs(req, res, next) {
  try {
    const data = await auditService.getAuditLogs(req.query);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function getAuditLogById(req, res, next) {
  try {
    const data = await auditService.getAuditLogById(req.params.id);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function getAuditStats(req, res, next) {
  try {
    const data = await auditService.getAuditStats();
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function exportAuditLogs(req, res, next) {
  try {
    const csvData = await auditService.exportAuditLogs(req.query);
    const filename = `audit-logs-export-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.status(200).send(csvData);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listAuditLogs,
  getAuditLogById,
  getAuditStats,
  exportAuditLogs,
};

