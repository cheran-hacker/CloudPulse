import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";

test("contact endpoint validates required fields and rejects unsupported fields", async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const invalidRes = await fetch(`http://127.0.0.1:${port}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "bad", message: "short" })
    });
    assert.equal(invalidRes.status, 400);

    const extraFieldRes = await fetch(`http://127.0.0.1:${port}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Alex", email: "alex@example.com", message: "Valid message body", extra: "nope" })
    });
    assert.equal(extraFieldRes.status, 400);
  } finally {
    server.close();
  }
});
