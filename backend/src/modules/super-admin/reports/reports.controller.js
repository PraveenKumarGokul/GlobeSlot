const reportsService = require("./reports.service");

async function getAnalytics(req, res, next) {
  try {
    const data = await reportsService.getAnalyticsData(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function exportAnalytics(req, res, next) {
  try {
    const format = (req.query.format || "csv").toLowerCase();
    const data = await reportsService.getAnalyticsData(req.query);
    if (format === "csv") {
      const headers = [
        "Tenant Name",
        "Domain",
        "Category",
        "Plan Tier",
        "Appointments",
        "Completion Rate (%)",
        "Plan Revenue / Month (INR ₹)",
        "Status",
      ];
      const rows = (data.tenants || []).map((t) => [
        `"${t.name || ""}"`,
        `"${t.domain || ""}"`,
        `"${t.category || ""}"`,
        `"${t.plan || ""}"`,
        t.appointments,
        `"${t.completionRate}%"`,
        `"₹${t.revenue}"`,
        `"${t.status || ""}"`,
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="platform-analytics-${req.query.period || "30d"}-${new Date().toISOString().slice(0, 10)}.csv"`
      );
      return res.send(csv);
    }
    return res.json(data);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAnalytics,
  exportAnalytics,
};
