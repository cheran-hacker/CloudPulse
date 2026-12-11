import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import User from "./models/User.js";
import Team from "./models/Team.js";
import Infrastructure from "./models/Infrastructure.js";
import Service from "./models/Service.js";
import Metric from "./models/Metric.js";
import Incident from "./models/Incident.js";
import ActivityLog from "./models/ActivityLog.js";

async function seedDemoData() {
  if (env.nodeEnv === "production") {
    throw new Error("Demo seeding is disabled in production");
  }

  await connectDatabase(env.mongoUri);
  const demoUsers = [
    { name: "Alex Morgan", email: "admin@cloudpulse.demo", role: "Admin", password: "Admin123!" },
    { name: "Sam Rivera", email: "engineer@cloudpulse.demo", role: "Engineer", password: "Engineer123!" },
    { name: "Taylor Chen", email: "viewer@cloudpulse.demo", role: "Viewer", password: "Viewer123!" }
  ];

  const users = [];
  for (const demoUser of demoUsers) {
    const passwordHash = await bcrypt.hash(demoUser.password, 12);
    const user = await User.findOneAndUpdate(
      { email: demoUser.email },
      { $setOnInsert: { name: demoUser.name, role: demoUser.role, passwordHash, status: "Active", isDemo: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    users.push(user);
  }

  const [admin, engineer] = users;
  const team = await Team.findOneAndUpdate(
    { name: "Platform Engineering Demo" },
    { $setOnInsert: {
      description: "Seeded demo team; its records are not connected to a cloud provider.",
      members: users.map((user) => ({ user: user._id, role: user.role })),
      isDemo: true
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const resourceData = [
    { resourceId: "demo-vm-us-east-1-01", name: "api-node-01", category: "Virtual machine", provider: "Simulated provider", region: "us-east-1", environment: "Production", status: "Healthy", utilization: { cpu: 38, memory: 61, storage: 52 } },
    { resourceId: "demo-db-us-east-1-01", name: "orders-primary", category: "Database", provider: "Simulated provider", region: "us-east-1", environment: "Production", status: "Degraded", utilization: { cpu: 72, memory: 83, storage: 68 } },
    { resourceId: "demo-container-eu-west-1-01", name: "worker-pool", category: "Container", provider: "Simulated provider", region: "eu-west-1", environment: "Staging", status: "Healthy", utilization: { cpu: 44, memory: 49, storage: 37 } }
  ];
  const resources = [];
  for (const resource of resourceData) {
    resources.push(await Infrastructure.findOneAndUpdate(
      { resourceId: resource.resourceId },
      { $setOnInsert: { ...resource, isDemo: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }

  const serviceData = [
    { slug: "api-gateway", name: "API Gateway", description: "Simulated edge API service", owner: engineer._id, environments: ["Production", "Staging"], status: "Operational" },
    { slug: "orders-service", name: "Orders Service", description: "Simulated order processing service", owner: admin._id, environments: ["Production"], status: "Degraded" },
    { slug: "worker-service", name: "Worker Service", description: "Simulated asynchronous workers", owner: engineer._id, environments: ["Staging"], status: "Operational" }
  ];
  const services = [];
  for (const service of serviceData) {
    services.push(await Service.findOneAndUpdate(
      { slug: service.slug },
      { $setOnInsert: { ...service, healthHistory: [{ status: service.status, changedAt: new Date(), changedBy: service.owner }], isDemo: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ));
  }
  await Service.updateOne(
    { slug: "orders-service", dependencies: { $size: 0 } },
    { $set: { dependencies: [services[0]._id] } }
  );

  const now = new Date();
  const timestamp = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours()));
  const metricSamples = [];
  for (let point = 0; point < 24; point += 1) {
    const recordedAt = new Date(timestamp.getTime() - (23 - point) * 60 * 60 * 1000);
    metricSamples.push({
      resource: resources[0]._id,
      name: "cpu",
      value: 32 + ((point * 7) % 31),
      unit: "%",
      recordedAt,
      isSimulated: true
    });
    metricSamples.push({
      service: services[0]._id,
      name: "response_time",
      value: 145 + ((point * 19) % 90),
      unit: "ms",
      recordedAt,
      isSimulated: true
    });
  }
  await Metric.bulkWrite(metricSamples.map((sample) => ({
    updateOne: {
      filter: { name: sample.name, resource: sample.resource ?? null, service: sample.service ?? null, recordedAt: sample.recordedAt },
      update: { $setOnInsert: sample },
      upsert: true
    }
  })));

  await Incident.findOneAndUpdate(
    { title: "Elevated order database latency" },
    { $setOnInsert: {
      description: "Seeded simulation: database response times exceed the demo threshold.",
      severity: "High",
      status: "Investigating",
      service: services[1]._id,
      assignedTo: engineer._id,
      createdBy: admin._id,
      timeline: [{ type: "created", message: "Demo incident created from simulated telemetry.", actor: admin._id }],
      isDemo: true
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await ActivityLog.findOneAndUpdate(
    { action: "team.updated", targetType: "Team", targetId: team._id },
    { $setOnInsert: {
      actor: admin._id,
      action: "team.updated",
      targetType: "Team",
      targetId: team._id,
      summary: "Seeded the demo Platform Engineering team",
      isDemo: true
    } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log("CloudPulse demo records are ready. All seeded measurements and resources are simulated.");
}

seedDemoData()
  .catch((error) => {
    console.error("Demo seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
