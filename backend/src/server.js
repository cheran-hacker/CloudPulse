import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer() {
  if (env.nodeEnv === "production") {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("Production requires JWT_SECRET to be set to at least 32 characters");
    }
    if (!process.env.MONGODB_URI) {
      throw new Error("Production requires MONGODB_URI to be configured");
    }
  }

  try {
    await connectDatabase(env.mongoUri);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`CloudPulse API listening on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("CloudPulse API startup failed:", error.message);
  process.exitCode = 1;
});
