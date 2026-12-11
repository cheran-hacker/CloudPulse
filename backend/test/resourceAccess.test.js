import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { authorize } from "../src/middleware/auth.js";
import { escapeSearch, getPagination, paginationResult } from "../src/utils/listQuery.js";

test("resource endpoints require an authenticated user", async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();

  const resourceResponse = await fetch(`http://127.0.0.1:${port}/api/infrastructure`);
  const serviceResponse = await fetch(`http://127.0.0.1:${port}/api/services`);
  assert.equal(resourceResponse.status, 401);
  assert.equal(serviceResponse.status, 401);

  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("write authorization is enforced by role middleware", () => {
  const middleware = authorize("Admin");
  let forbiddenStatus;
  let nextCalled = false;
  middleware(
    { user: { role: "Viewer" } },
    { status(code) { forbiddenStatus = code; return this; }, json() {} },
    () => { nextCalled = true; }
  );
  assert.equal(forbiddenStatus, 403);
  assert.equal(nextCalled, false);

  middleware({ user: { role: "Admin" } }, {}, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
});

test("list query helpers clamp page size and escape search syntax", () => {
  assert.deepEqual(getPagination({ page: "3", limit: "500" }), { page: 3, limit: 100, skip: 200 });
  assert.deepEqual(paginationResult(2, 10, 21), { page: 2, limit: 10, total: 21, pages: 3 });
  assert.equal(escapeSearch("api.*(prod)"), "api\\.\\*\\(prod\\)");
});
