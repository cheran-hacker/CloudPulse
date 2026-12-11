import { TelemetryProvider } from "./TelemetryProvider.js";

const RANGE_CONFIG = {
  "1h": { durationMs: 60 * 60 * 1000, intervalMs: 2.5 * 60 * 1000, label: "Last hour" },
  "6h": { durationMs: 6 * 60 * 60 * 1000, intervalMs: 15 * 60 * 1000, label: "Last 6 hours" },
  "24h": { durationMs: 24 * 60 * 60 * 1000, intervalMs: 60 * 60 * 1000, label: "Last 24 hours" },
  "7d": { durationMs: 7 * 24 * 60 * 60 * 1000, intervalMs: 7 * 60 * 60 * 1000, label: "Last 7 days" },
  "30d": { durationMs: 30 * 24 * 60 * 60 * 1000, intervalMs: 30 * 60 * 60 * 1000, label: "Last 30 days" }
};

const bounds = (value, min, max) => Math.min(max, Math.max(min, value));

export class SimulatedTelemetryProvider extends TelemetryProvider {
  async getTelemetry(range = "24h") {
    const config = RANGE_CONFIG[range];
    if (!config) {
      const error = new Error("Unsupported monitoring time range");
      error.status = 400;
      error.code = "INVALID_TIME_RANGE";
      throw error;
    }

    const count = 24;
    const end = Math.floor(Date.now() / config.intervalMs) * config.intervalMs;
    const start = end - config.durationMs + config.intervalMs;
    const points = Array.from({ length: count }, (_, index) => {
      const progress = index / (count - 1);
      const wave = (step, scale = 1) => Math.sin((index + step) * 0.63) * scale;
      const timestamp = new Date(start + (config.durationMs - config.intervalMs) * progress);
      return {
        timestamp: timestamp.toISOString(),
        cpu: Number(bounds(48 + wave(1, 16) + Math.sin(index * 0.19) * 8, 18, 88).toFixed(1)),
        memory: Number(bounds(57 + wave(4, 12) + Math.cos(index * 0.11) * 6, 25, 90).toFixed(1)),
        disk: Number(bounds(64 + wave(8, 5), 35, 88).toFixed(1)),
        networkIn: Number(bounds(340 + wave(0, 115) + Math.cos(index * 0.31) * 55, 80, 650).toFixed(1)),
        networkOut: Number(bounds(255 + wave(3, 92) + Math.sin(index * 0.23) * 45, 50, 520).toFixed(1)),
        responseTime: Number(bounds(176 + wave(6, 42) + Math.cos(index * 0.17) * 22, 90, 330).toFixed(1)),
        errorRate: Number(bounds(0.35 + (wave(10, 0.19) / 2) + (index === 17 ? 0.72 : 0), 0.05, 1.8).toFixed(2)),
        uptime: Number(bounds(99.96 + wave(13, 0.025), 99.8, 100).toFixed(3))
      };
    });

    return {
      mode: "simulated",
      source: "CloudPulse deterministic demo simulator",
      range,
      rangeLabel: config.label,
      generatedAt: new Date().toISOString(),
      unitLabels: { cpu: "%", memory: "%", disk: "%", networkIn: "Mbps", networkOut: "Mbps", responseTime: "ms", errorRate: "%", uptime: "%" },
      points
    };
  }

  async getOverview(range = "24h") {
    const telemetry = await this.getTelemetry(range);
    const latest = telemetry.points.at(-1);
    return {
      mode: "simulated",
      source: telemetry.source,
      generatedAt: telemetry.generatedAt,
      metrics: {
        totalResources: 148,
        healthyServices: 22,
        degradedServices: 3,
        criticalServices: 1,
        activeIncidents: 3,
        averageResponseTime: latest.responseTime,
        cpuUtilization: latest.cpu,
        memoryUtilization: latest.memory,
        networkActivity: latest.networkIn + latest.networkOut,
        uptimePercentage: latest.uptime
      },
      health: { score: 94, status: "Operational" },
      serviceDistribution: [
        { name: "Operational", value: 22 },
        { name: "Degraded", value: 3 },
        { name: "Critical", value: 1 }
      ],
      telemetry,
      incidentTrend: Array.from({ length: 14 }, (_, index) => ({
        day: new Date(Date.now() - (13 - index) * 24 * 60 * 60 * 1000).toISOString(),
        opened: [2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 2, 3, 1][index],
        resolved: [1, 2, 2, 1, 3, 2, 2, 2, 2, 3, 2, 3, 2, 2][index]
      })),
      recentIncidents: [
        { title: "Elevated order database latency", severity: "High", status: "Investigating", service: "Orders Service", age: "12 min ago" },
        { title: "Intermittent payment gateway errors", severity: "Medium", status: "Monitoring", service: "API Gateway", age: "48 min ago" },
        { title: "Worker queue processing delay", severity: "Low", status: "Open", service: "Worker Service", age: "2 hr ago" }
      ]
    };
  }
}

export const simulatedTelemetryProvider = new SimulatedTelemetryProvider();
