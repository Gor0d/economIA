const test = require("node:test");
const assert = require("node:assert/strict");
const { comparePrices, listModels } = require("../api/_comparison.js");
const { PRICING, RETIRED_MODELS } = require("../js/pricing.js");
const compareHandler = require("../api/compare.js");

test("API ordena resultados por custo e calcula baseline", () => {
  const result = comparePrices({ inputTokens: 1_000_000, outputTokens: 100_000, baselineModelId: "gpt-6.2-sol" });
  assert.ok(result.results.length > 30);
  assert.equal(result.results[0].modelId, result.cheapest.modelId);
  assert.equal(result.baseline.modelId, "gpt-6.2-sol");
  assert.ok(result.results.every((row, index, rows) => index === 0 || rows[index - 1].costUsd <= row.costUsd));
});

test("API rejeita modelo e tokens inválidos", () => {
  assert.throws(() => comparePrices({ inputTokens: -1, outputTokens: 0 }), /inputTokens/);
  assert.throws(() => comparePrices({ inputTokens: 1, outputTokens: 1, baselineModelId: "inexistente" }), /não encontrado/);
  assert.throws(() => comparePrices({ inputTokens: "1000", outputTokens: 1 }), /inputTokens/);
  assert.throws(() => comparePrices({ inputTokens: 1, outputTokens: 1, batch: "true" }), /booleano/);
  assert.throws(() => comparePrices({ inputTokens: 1, outputTokens: 1, surpresa: true }), /não reconhecidos/);
});

test("API filtra provedor e limita a resposta para clientes de IA", () => {
  const result = comparePrices({ inputTokens: 1_000, outputTokens: 100, provider: "OpenAI", limit: 2 });
  assert.equal(result.results.length, 2);
  assert.ok(result.results.every((row) => row.provider === "OpenAI"));
  assert.throws(() => comparePrices({ inputTokens: 1, outputTokens: 1, provider: "inexistente" }), /provider/);
});

test("catálogo pode ser filtrado por provedor", () => {
  const result = listModels("OpenAI");
  assert.ok(result.count > 0);
  assert.ok(result.models.every((model) => model.provider === "OpenAI"));
});

test("API separa modelos não conversacionais do ranking e do menor custo", () => {
  const tokens = { inputTokens: 267_400_000, outputTokens: 114_600_000 };
  const result = comparePrices({ ...tokens, baselineModelId: "gpt-5.5-pro" });
  assert.equal(result.cheapest.modelId, "tencent-hy4-flash");
  assert.ok(result.results.every((row) => row.category === "chat"));
  assert.deepEqual(result.nonConversational.map((row) => row.modelId), ["jev"]);
  assert.equal(result.nonConversational[0].savingsVsBaselinePercent, null);
  assert.equal(result.nonConversational[0].differenceFromBaselineUsd, null);
  assert.ok(result.results.every((row) => row.savingsVsBaselinePercent < 100));
  assert.ok(result.cheapest.savingsVsBaselinePercent > 99.8);

  const fromJev = comparePrices({ ...tokens, baselineModelId: "jev" });
  assert.equal(fromJev.baseline.category, "structured_decision");
  assert.ok(fromJev.results.every((row) => row.savingsVsBaselinePercent === null));

  const typeSafe = comparePrices({ ...tokens, provider: "TypeSafe AI" });
  assert.equal(typeSafe.cheapest, null);
  assert.deepEqual(typeSafe.results, []);
  assert.equal(typeSafe.nonConversational.length, 1);

  const catalog = listModels();
  assert.equal(catalog.count, PRICING.length);
  assert.deepEqual(catalog.models.filter((model) => model.category !== "chat").map((model) => model.id), ["jev"]);
});

test("API explica IDs retirados sem trocar o modelo por outro", () => {
  for (const [id, { reason }] of Object.entries(RETIRED_MODELS)) {
    assert.throws(() => comparePrices({ inputTokens: 1, outputTokens: 1, baselineModelId: id }), (error) => {
      assert.equal(error.status, 400);
      assert.ok(error.message.includes(id) && error.message.includes(reason), id);
      assert.equal(error.details.code, "model_retired");
      assert.equal(error.details.validModelIds.includes(id), false);
      return true;
    });
  }
  for (const id of ["inexistente", "constructor", "__proto__"]) {
    assert.throws(
      () => comparePrices({ inputTokens: 1, outputTokens: 1, baselineModelId: id }),
      (error) => error.status === 400 && error.details.code === "model_not_found"
    );
  }

  const res = { headers: {}, setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  compareHandler({ method: "POST", headers: {}, body: { inputTokens: 1, outputTokens: 1, baselineModelId: "gpt-5" } }, res);
  assert.equal(res.code, 400);
  assert.match(res.body.error, /saiu do catálogo em 02\/01\/2027: desligado pela OpenAI/);
  assert.equal(res.body.details.retiredModel.id, "gpt-5");
});
