const reportsService = require("./reports.service");

function escapeCsvField(field) {
  if (field === null || field === undefined) return '""';
  const str = String(field).replace(/"/g, '""');
  return `"${str}"`;
}

async function getAnalytics(req, res, next) {
  try {
    const data = await reportsService.getAnalyticsData(req.user, req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function exportAnalytics(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const data = await reportsService.getAnalyticsData(req.user, req.query);

    if (format === "csv") {
      let tenants = data.tenants || [];

      // Filter by search query if provided
      const q = (req.query.search || "").trim().toLowerCase();
      if (q) {
        tenants = tenants.filter(
          (t) =>
            (t.name && t.name.toLowerCase().includes(q)) ||
            (t.domain && t.domain.toLowerCase().includes(q)) ||
            (t.category && t.category.toLowerCase().includes(q))
        );
      }

      // Filter by category if provided
      if (req.query.category && req.query.category !== "ALL") {
        tenants = tenants.filter((t) => t.category === req.query.category);
      }

      // Filter by plan if provided
      if (req.query.plan && req.query.plan !== "ALL") {
        tenants = tenants.filter((t) => (t.plan || "").toUpperCase() === req.query.plan.toUpperCase());
      }

      // Filter by status if provided
      if (req.query.status && req.query.status !== "ALL") {
        tenants = tenants.filter((t) => {
          if (req.query.status === "COMPLETED") return t.completed > 0;
          if (req.query.status === "PENDING") return t.pending > 0;
          if (req.query.status === "CANCELLED") return t.cancelled > 0;
          if (req.query.status === "REJECTED") return t.rejected > 0;
          return true;
        });
      }

      const headers = [
        "Tenant Name",
        "Domain",
        "Category",
        "Plan Tier",
        "Appointments",
        "Completed",
        "Pending",
        "Cancelled",
        "Rejected",
        "Completion Rate (%)",
        "Monthly Revenue ($)",
        "Status"
      ];

      const rows = tenants.map((t) => [
        escapeCsvField(t.name),
        escapeCsvField(t.domain),
        escapeCsvField(t.category),
        escapeCsvField(t.plan),
        t.appointments ?? 0,
        t.completed ?? 0,
        t.pending ?? 0,
        t.cancelled ?? 0,
        t.rejected ?? 0,
        escapeCsvField(`${t.completionRate ?? 0}%`),
        escapeCsvField(`$${t.revenue ?? 0}`),
        escapeCsvField(t.status)
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const period = req.query.period || "30d";
      const filename = `platform-analytics-${period}-${new Date().toISOString().slice(0, 10)}.csv`;

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(csv);
    }

    return res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getSummary(req, res, next) {
  try {
    const data = await reportsService.getAnalyticsData(req.user, req.query);
    res.json(data.metrics || {});
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAnalytics,
  exportAnalytics,
  getSummary
};
