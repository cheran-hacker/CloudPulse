import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { canManageIncident, canTransitionIncident, allowedIncidentTransitions } from "../src/services/incidentLifecycle.js";
import { createApp } from "../src/app.js";

test("engineers can only manage their own assigned incidents", () => {
  const engineerId = new mongoose.Types.ObjectId();
  const otherEngineerId = new mongoose.Types.ObjectId();
  const incident = { assignedTo: engineerId };

  assert.equal(canManageIncident({ _id: engineerId, role: "Engineer" }, incident), true);
  assert.equal(canManageIncident({ _id: otherEngineerId, role: "Engineer" }, incident), false);
  assert.equal(canManageIncident({ _id: otherEngineerId, role: "Admin" }, incident), true);
  assert.equal(canManageIncident({ _id: engineerId, role: "Viewer" }, incident), false);
  assert.equal(canManageIncident({ _id: engineerId, role: "Engineer" }, { assignedTo: { _id: engineerId } }), true);
});

test("incident status lifecycle rejects skipped and terminal transitions", () => {
  assert.equal(canTransitionIncident("Open", "Investigating"), true);
  assert.equal(canTransitionIncident("Open", "Monitoring"), false);
  assert.equal(canTransitionIncident("Resolved", "Open"), false);
  assert.deepEqual(allowedIncidentTransitions("Open"), ["Investigating", "Identified"]);
  assert.deepEqual(allowedIncidentTransitions("Resolved"), []);
});

test("activity and incident endpoints require authentication and demo registration cannot grant roles", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();

  const incidentResponse = await fetch(`http://127.0.0.1:${port}/api/incidents`);
  const activityResponse = await fetch(`http://127.0.0.1:${port}/api/activity-logs`);
  const roleEscalationResponse = await fetch(`http://127.0.0.1:${port}/api/auth/demo/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test User", email: "test@example.test", password: "Asecure123!", role: "Admin" })
  });

  assert.equal(incidentResponse.status, 401);
  assert.equal(activityResponse.status, 401);
  assert.equal(roleEscalationResponse.status, 400);

  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
