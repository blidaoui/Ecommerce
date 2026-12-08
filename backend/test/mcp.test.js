const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");

test("MCP endpoint rejects browser GETs and serves Streamable HTTP requests", async (t) => {
  const server = app.listen(0);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await new Promise((resolve) => server.once("listening", resolve));

  const url = `http://127.0.0.1:${server.address().port}/mcp`;
  const browserResponse = await fetch(url);
  assert.equal(browserResponse.status, 405);
  assert.equal(browserResponse.headers.get("allow"), "POST");

  const initializeResponse = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "test-client", version: "1.0.0" },
      },
    }),
  });
  assert.equal(initializeResponse.status, 200);
  assert.match(await initializeResponse.text(), /ecommerce-mcp-server/);

  const toolsResponse = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
  });
  assert.equal(toolsResponse.status, 200);
  assert.match(await toolsResponse.text(), /list_categories/);
});
