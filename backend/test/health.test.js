import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

test("health endpoint reports database readiness", async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.success, false);
  assert.equal(body.data.status, "degraded");
  assert.equal(body.data.database, "disconnected");

  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test("auth endpoints reject missing credentials", async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  const address = server.address();
  const unauthenticated = await fetch(`http://127.0.0.1:${address.port}/api/auth/me`);
  assert.equal(unauthenticated.status, 401);

  const invalid = await fetch(`http://127.0.0.1:${address.port}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "invalid", password: "short" })
  });
  assert.equal(invalid.status, 400);

  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});
