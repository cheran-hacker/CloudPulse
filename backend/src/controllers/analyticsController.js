import Incident from "../models/Incident.js";
import Metric from "../models/Metric.js";
import Service from "../models/Service.js";
import { success } from "../utils/apiResponse.js";

const RANGE_DAYS = { "7d": 7, "30d": 30, "90d": 90, "365d": 365 };

function getStartDate(range) {
  const days = RANGE_DAYS[range];
  if (!days) {
    const error = new Error("Use a supported analytics range: 7d, 30d, 90d, or 365d");
    error.status = 400;
    error.code = "INVALID_TIME_RANGE";
    throw error;
  }
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function buildAnalytics(range) {
  const start = getStartDate(range);
  const [serviceCounts, healthHistory, incidentCount, incidentsByDay, resolutions, utilizationByDay, responseTimeByDay, uptime] = await Promise.all([
    Service.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Service.aggregate([
      { $unwind: "$healthHistory" },
      { $match: { "healthHistory.changedAt": { $gte: start } } },
      { $group: { _id: { day: { $dateToString: { format: "%Y-%m-%d", date: "$healthHistory.changedAt", timezone: "UTC" } }, status: "$healthHistory.status" }, count: { $sum: 1 } } },
      { $sort: { "_id.day": 1 } }
    ]),
    Incident.countDocuments({ createdAt: { $gte: start } }),
    Incident.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, severity: "$severity" }, count: { $sum: 1 } } },
      { $sort: { "_id.day": 1 } }
    ]),
    Incident.aggregate([
      { $match: { status: "Resolved", resolvedAt: { $gte: start } } },
      { $project: { severity: 1, durationMs: { $subtract: ["$resolvedAt", "$createdAt"] } } },
      { $group: { _id: "$severity", count: { $sum: 1 }, averageDurationMs: { $avg: "$durationMs" } } }
    ]),
    Metric.aggregate([
      { $match: { recordedAt: { $gte: start }, name: { $in: ["cpu", "memory", "disk"] } } },
      { $group: { _id: { day: { $dateToString: { format: "%Y-%m-%d", date: "$recordedAt", timezone: "UTC" } }, metric: "$name" }, average: { $avg: "$value" } } },
      { $sort: { "_id.day": 1 } }
    ]),
    Metric.aggregate([
      { $match: { recordedAt: { $gte: start }, name: "response_time" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$recordedAt", timezone: "UTC" } }, average: { $avg: "$value" } } },
      { $sort: { _id: 1 } }
    ]),
    Metric.aggregate([
      { $match: { recordedAt: { $gte: start }, name: "uptime" } },
      { $group: { _id: null, average: { $avg: "$value" } } }
    ])
  ]);
  const totalServices = serviceCounts.reduce((sum, item) => sum + item.count, 0);
  const operationalServices = serviceCounts.find((item) => item._id === "Operational")?.count || 0;
  const incidentSeverity = Object.fromEntries(incidentsByDay.reduce((counts, item) => {
    counts.set(item._id.severity, (counts.get(item._id.severity) || 0) + item.count);
    return counts;
  }, new Map()));

  return {
    mode: "database",
    range,
    start: start.toISOString(),
    generatedAt: new Date().toISOString(),
    availability: {
      percent: totalServices ? Number(((operationalServices / totalServices) * 100).toFixed(2)) : null,
      operationalServices,
      totalServices,
      averageUptimePercent: uptime[0]?.average == null ? null : Number(uptime[0].average.toFixed(3))
    },
    incidents: {
      total: incidentCount,
      bySeverity: ["Critical", "High", "Medium", "Low"].map((severity) => ({ severity, count: incidentSeverity[severity] || 0 })),
      byDay: incidentsByDay.map((item) => ({ day: item._id.day, severity: item._id.severity, count: item.count })),
      resolutionTimes: resolutions.map((item) => ({
        severity: item._id,
        count: item.count,
        averageMinutes: Number((item.averageDurationMs / 60000).toFixed(1))
      }))
    },
    serviceHealthHistory: healthHistory.map((item) => ({ day: item._id.day, status: item._id.status, count: item.count })),
    resourceUtilization: utilizationByDay.map((item) => ({
      day: item._id.day,
      metric: item._id.metric,
      average: Number(item.average.toFixed(2))
    })),
    responseTime: responseTimeByDay.map((item) => ({ day: item._id, averageMs: Number(item.average.toFixed(1)) }))
  };
}

export async function getAnalytics(req, res, next) {
  try {
    success(res, await buildAnalytics(req.query.range || "30d"), "Analytics summary");
  } catch (error) {
    next(error);
  }
}

function csvCell(value) {
  const stringValue = String(value ?? "");
  return `"${stringValue.replaceAll('"', '""')}"`;
}

export async function exportAnalyticsCsv(req, res, next) {
  try {
    const report = await buildAnalytics(req.query.range || "30d");
    const rows = [
      ["section", "metric", "period", "value", "unit"],
      ["availability", "service_availability", report.range, report.availability.percent, "%"],
      ["availability", "average_uptime", report.range, report.availability.averageUptimePercent, "%"],
      ["incidents", "total_incidents", report.range, report.incidents.total, "count"]
    ];
      for (const item of report.serviceHealthHistory) rows.push(["service_health", item.status, item.day, item.count, "status changes"]);
    for (const item of report.incidents.byDay) rows.push(["incidents", item.severity, item.day, item.count, "count"]);
    for (const item of report.resourceUtilization) rows.push(["resource_utilization", item.metric, item.day, item.average, "%"]);
    for (const item of report.responseTime) rows.push(["performance", "average_response_time", item.day, item.averageMs, "ms"]);
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="cloudpulse-analytics-${report.range}.csv"`);
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
}
