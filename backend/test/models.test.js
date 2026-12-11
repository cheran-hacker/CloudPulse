import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Team from "../src/models/Team.js";
import Infrastructure from "../src/models/Infrastructure.js";
import Service from "../src/models/Service.js";
import Metric from "../src/models/Metric.js";
import Incident from "../src/models/Incident.js";
import ActivityLog from "../src/models/ActivityLog.js";
import Notification from "../src/models/Notification.js";
import SystemSetting from "../src/models/SystemSetting.js";

test("all persistent domain models are registered", () => {
  assert.deepEqual(
    [User, Team, Infrastructure, Service, Metric, Incident, ActivityLog, Notification, SystemSetting]
      .map((model) => model.modelName),
    ["User", "Team", "Infrastructure", "Service", "Metric", "Incident", "ActivityLog", "Notification", "SystemSetting"]
  );
});

test("user security and notification preferences have safe defaults", () => {
  const user = new User({
    name: "Preference User",
    email: "pref@example.test",
    passwordHash: "hashed-password"
  });
  assert.equal(user.tokenVersion, 0);
  assert.equal(user.preferences.theme, "dark");
  assert.equal(user.preferences.notifications.incidents, true);
  assert.equal(user.preferences.notifications.email, false);
});

test("infrastructure validates category, environment, and utilization bounds", async () => {
  const resource = new Infrastructure({
    name: "demo database",
    resourceId: "demo-db-01",
    category: "Database",
    environment: "Production",
    utilization: { cpu: 101 },
    isDemo: true
  });

  await assert.rejects(resource.validate(), (error) => {
    assert.ok(error.errors["utilization.cpu"]);
    return true;
  });
});

test("metrics require a resource or service and non-negative values", async () => {
  const missingTarget = new Metric({ name: "cpu", value: 42, unit: "%", isSimulated: true });
  await assert.rejects(missingTarget.validate(), /associated with an infrastructure resource or service/);

  const negative = new Metric({
    resource: new mongoose.Types.ObjectId(),
    name: "cpu",
    value: -1,
    unit: "%",
    isSimulated: true
  });
  await assert.rejects(negative.validate(), /less than minimum allowed value/);
});

test("incidents require valid severity and creator references", async () => {
  const incident = new Incident({
    title: "Test incident",
    severity: "Urgent",
    createdBy: new mongoose.Types.ObjectId()
  });
  await assert.rejects(incident.validate(), (error) => {
    assert.ok(error.errors.severity);
    return true;
  });
});

test("invalid roles and activity actions fail schema validation", async () => {
  const user = new User({
    name: "Invalid role",
    email: "invalid-role@example.test",
    passwordHash: "hashed-password",
    role: "Owner"
  });
  const activity = new ActivityLog({
    action: "something.else",
    targetType: "User",
    summary: "Invalid action"
  });

  await assert.rejects(user.validate(), /`Owner` is not a valid enum value/);
  await assert.rejects(activity.validate(), /`something.else` is not a valid enum value/);
});
