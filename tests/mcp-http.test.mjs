import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import handler from "../api/mcp.mjs";

async function withServer(run) {
  const server = http.createServer(async (req, res) => {
    res.status = function (code) { this.statusCode = code; return this; };
    res.json = function (data) { this.setHeader("Content-Type", "application/json"); this.end(JSON.stringify(data)); return this; };
    try {
      if (req.method === "POST") {
        let body = "";
        for await (const chunk of req) body += chunk;
        req.body = JSON.parse(body);
      }
      await handler(req, res);
    } catch (error) {
      if (!res.headersSent) res.status(500).json({ error: error.message });
      else res.destroy(error);
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  try { await run("http://127.0.0.1:" + server.address().port + "/api/mcp"); }
  finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
}

test("MCP stateless recusa SSE GET, DELETE e HEAD sem manter conexão", async () => {
  await withServer(async (url) => {
    for (const method of ["GET", "DELETE", "HEAD"]) {
      const response = await fetch(url, { method, headers: { Accept: "text/event-stream" }, signal: AbortSignal.timeout(1500) });
      assert.equal(response.status, 405);
      assert.equal(response.headers.get("allow"), "POST, OPTIONS");
      assert.equal(response.headers.get("content-type"), null);
      assert.equal(await response.text(), "");
    }
    const options = await fetch(url, { method: "OPTIONS", signal: AbortSignal.timeout(1500) });
    assert.equal(options.status, 204);
    assert.match(options.headers.get("access-control-allow-headers"), /MCP-Protocol-Version/i);
  });
});

test("MCP POST inicializa, lista e chama ferramentas pelo transporte real", async () => {
  await withServer(async (url) => {
    const rpc = async (id, method, params) => {
      const response = await fetch(url, { method: "POST", headers: { Accept: "application/json, text/event-stream", "Content-Type": "application/json", "MCP-Protocol-Version": "2025-11-25" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }), signal: AbortSignal.timeout(5000) });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("mcp-session-id"), null);
      assert.match(response.headers.get("content-type"), /application\/json/);
      const data = await response.json();
      assert.equal(data.id, id);
      assert.ok(!data.error, JSON.stringify(data.error));
      return data.result;
    };
    const init = await rpc(1, "initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "qa-local", version: "1" } });
    assert.equal(init.serverInfo.name, "economia-price-comparator");
    const tools = await rpc(2, "tools/list", {});
    assert.deepEqual(tools.tools.map(t => t.name).sort(), ["compare_ai_model_prices", "list_ai_models"]);
    const list = await rpc(3, "tools/call", { name: "list_ai_models", arguments: {} });
    assert.ok(list.structuredContent.models.length > 0);
    const comparison = await rpc(4, "tools/call", { name: "compare_ai_model_prices", arguments: { inputTokens: 1000000, outputTokens: 100000, limit: 3 } });
    assert.equal(comparison.structuredContent.results.length, 3);
    assert.equal(comparison.structuredContent.cheapest.category, "chat");
    assert.deepEqual(comparison.structuredContent.nonConversational.map(m => m.modelId), ["jev"]);
    const retired = await rpc(5, "tools/call", { name: "compare_ai_model_prices", arguments: { inputTokens: 1, outputTokens: 1, baselineModelId: "gpt-5" } });
    assert.equal(retired.isError, true);
    assert.match(retired.content[0].text, /"gpt-5" saiu do catálogo.*list_ai_models/);
  });
});
