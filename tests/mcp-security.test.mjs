// Regressão dos avisos de segurança do SDK do MCP e do Zod (ver docs/dependency-audit-2027-01-02.md).
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync } from "node:fs";
import handler from "../api/mcp.mjs";

// Cada teste usa um IP próprio para não esbarrar no rate limit do handler.
let lastClient = 0;

async function withServer(run) {
  const server = http.createServer(async (req, res) => {
    res.status = function (code) { this.statusCode = code; return this; };
    res.json = function (data) { this.setHeader("Content-Type", "application/json"); this.end(JSON.stringify(data)); return this; };
    let body = "";
    for await (const chunk of req) body += chunk;
    req.body = JSON.parse(body);
    await handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/mcp`;
  const client = `10.0.0.${++lastClient}`;
  const post = (payload) => fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      "MCP-Protocol-Version": "2025-03-26",
      "X-Forwarded-For": client,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  try { await run(post); }
  finally { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); }
}

const call = (id, args, name = "compare_ai_model_prices") => ({
  jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args },
});

test("recusa lote JSON-RPC com mais de 100 mensagens (GHSA-f897-62hf-6gxq)", async () => {
  await withServer(async (post) => {
    const batch = Array.from({ length: 101 }, (_, id) => ({ jsonrpc: "2.0", id, method: "ping" }));
    assert.equal((await post(batch)).status, 400);
  });
});

test("recusa argumentos com elementos demais antes de validar (GHSA-46jr-4wx8-v453)", async () => {
  await withServer(async (post) => {
    const filler = Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`k${i}`, 0]));
    const response = await post(call(1, { inputTokens: 1, outputTokens: 1, ...filler }));
    const { result } = await response.json();
    assert.equal(result.isError, true, "argumentos em excesso foram aceitos");

    const normal = await (await post(call(2, {
      inputTokens: 1_000_000, outputTokens: 100_000, baselineModelId: "claude-opus-5", batch: true, provider: "OpenAI", limit: 3,
    }))).json();
    assert.ok(!normal.result.isError, "chamada com todos os campos foi recusada");
    assert.equal(normal.result.structuredContent.results.length, 3);
  });
});

test("corpo acima de 64 KiB recebe 413", async () => {
  await withServer(async (post) => {
    assert.equal((await post(call(1, { inputTokens: 1, outputTokens: 1, provider: "x".repeat(70_000) }))).status, 413);
  });
});

test("clientes simultâneos com o mesmo id recebem a própria resposta (GHSA-jm63-cq47-j5jp)", async () => {
  await withServer(async (post) => {
    await Promise.all(Array.from({ length: 30 }, async (_, i) => {
      const inputTokens = (i + 1) * 1_000;
      const { id, result } = await (await post(call(0, { inputTokens, outputTokens: 0, limit: 1 }))).json();
      assert.equal(id, 0);
      assert.equal(result.structuredContent.input.inputTokens, inputTokens);
    }));
  });
});

test("package-lock mantém as versões corrigidas", () => {
  const { packages } = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const minimum = {
    "@modelcontextprotocol/server": "2.3.0",
    "@modelcontextprotocol/node": "2.1.0",
    "@hono/node-server": "2.1.6",
    hono: "4.13.26",
    zod: "4.6.6",
  };
  for (const [name, wanted] of Object.entries(minimum)) {
    const copies = Object.entries(packages).filter(([path]) => path.endsWith(`node_modules/${name}`));
    assert.ok(copies.length > 0, `${name} ausente`);
    for (const [path, { version }] of copies) {
      assert.ok(version.localeCompare(wanted, "en", { numeric: true }) >= 0, `${path}: ${version} < ${wanted}`);
    }
  }
});
