import test from "node:test";
import assert from "node:assert/strict";
import { SimulatedTelemetryProvider } from "../src/services/monitoring/SimulatedTelemetryProvider.js";
import { createApp } from "../src/app.js";

test("simulated telemetry is explicitly labeled and deterministic", async () => {
  const provider = new SimulatedTelemetryProvider();
  const first = await provider.getTelemetry("24h");
  const second = await provider.getTelemetry("24h");

  assert.equal(first.mode, "simulated");
  assert.match(first.source, /deterministic demo simulator/);
  assert.equal(first.points.length, 24);
  assert.deepEqual(first.points.map((point) => point.cpu), second.points.map((point) => point.cpu));
  assert.ok(first.points.every((point) => point.cpu >= 0 && point.cpu <= 100));
});

test("simulated overview provides dashboard summaries and supported ranges", async () => {
  const provider = new SimulatedTelemetryProvider();
  const overview = await provider.getOverview("7d");

  assert.equal(overview.mode, "simulated");
  assert.equal(overview.telemetry.range, "7d");
  assert.equal(overview.metrics.totalResources, 148);
  assert.equal(overview.serviceDistribution.reduce((sum, item) => sum + item.value, 0), 26);
  await assert.rejects(provider.getTelemetry("90d"), (error) => error.status === 400);
});

test("monitoring routes require authentication", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/api/monitoring/telemetry?range=24h`);
  assert.equal(response.status, 401);

  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
