import test from "node:test";
import assert from "node:assert/strict";
import { validationResult } from "express-validator";
import { createApp } from "../src/app.js";
import { allowFields } from "../src/middleware/allowFields.js";
import { createInfrastructureValidation } from "../src/validators/infrastructureValidators.js";

test("infrastructure input validators reject invalid utilization and environment values", async () => {
  const req = {
    body: {
      name: "test resource",
      resourceId: "test-resource-01",
      category: "Database",
      environment: "Production",
      utilization: { cpu: 101 }
    },
    query: {},
    params: {}
  };
  await Promise.all(createInfrastructureValidation.map((validator) => validator.run(req)));
  const errors = validationResult(req).array();

  assert.ok(errors.some((error) => error.path === "utilization.cpu"));
  assert.ok(!errors.some((error) => error.path === "environment"));
});

test("write payloads reject unsupported fields instead of accepting mass assignment", () => {
  let responseStatus;
  let responseBody;
  let nextCalled = false;
  allowFields("name", "status")(
    { body: { name: "API", status: "Active", role: "Admin" } },
    {
      status(code) { responseStatus = code; return this; },
      json(body) { responseBody = body; }
    },
    () => { nextCalled = true; }
  );

  assert.equal(responseStatus, 400);
  assert.equal(responseBody.code, "UNEXPECTED_FIELDS");
  assert.equal(nextCalled, false);
});

test("malformed bearer tokens are rejected before database access", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/settings/profile`, {
    headers: { Authorization: "Bearer not-a-valid-jwt" }
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.code, "INVALID_TOKEN");
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});
