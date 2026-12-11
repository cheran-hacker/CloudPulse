import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

test("analytics, team, settings, and notification routes require authentication", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const paths = [
    "/api/analytics/summary",
    "/api/team/users",
    "/api/settings/profile",
    "/api/notifications"
  ];

  const results = await Promise.all(paths.map((path) => fetch(`http://127.0.0.1:${port}${path}`)));
  assert.deepEqual(results.map((response) => response.status), [401, 401, 401, 401]);

  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
