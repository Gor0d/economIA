const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { PRICING, PRICING_META, RETIRED_MODELS } = require("../js/pricing.js");
const { calcCost } = require("../js/calculator.js");
const { CONTEXT_MODELS } = require("../js/context-models.js");

test("tabela possui modelos válidos e IDs únicos", () => {
  assert.ok(PRICING.length >= 25);

  const ids = new Set();
  for (const model of PRICING) {
    assert.ok(model.id && model.provider && model.name, JSON.stringify(model));
    assert.ok(Number.isFinite(model.input) && model.input >= 0, model.id);
    assert.ok(Number.isFinite(model.output) && model.output >= 0, model.id);
    if (model.batchDiscount !== undefined) {
      assert.ok(
        Number.isFinite(model.batchDiscount) && model.batchDiscount > 0 && model.batchDiscount < 1,
        `batchDiscount inválido em ${model.id}`
      );
    }
    assert.equal(ids.has(model.id), false, `ID duplicado: ${model.id}`);
    ids.add(model.id);
  }
});

test("cada provedor possui uma fonte oficial HTTPS", () => {
  const providers = new Set(PRICING.map((model) => model.provider));
  for (const provider of providers) {
    const source = PRICING_META.sources[provider];
    assert.ok(source, `Fonte ausente: ${provider}`);
    assert.equal(new URL(source).protocol, "https:", provider);
  }
});

test("a revisão de preços não ultrapassou a validade configurada", () => {
  const updatedAt = new Date(`${PRICING_META.updatedAt}T23:59:59Z`);
  const ageDays = (Date.now() - updatedAt.getTime()) / 86_400_000;
  assert.ok(ageDays >= -1, "A data de preços está no futuro");
  assert.ok(ageDays <= PRICING_META.maxAgeDays, `Tabela sem revisão há ${Math.floor(ageDays)} dias`);
});

test("DeepSeek usa a tabela oficial vigente por faixa de horário", () => {
  const flash = PRICING.find((model) => model.id === "deepseek-v4-flash");
  const flashPeak = PRICING.find((model) => model.id === "deepseek-v4-1-flash-peak");
  const pro = PRICING.find((model) => model.id === "deepseek-v4-pro");
  const proPeak = PRICING.find((model) => model.id === "deepseek-v4-pro-peak");
  assert.deepEqual([flash.input, flash.output], [0.15, 0.60]);
  assert.deepEqual([flashPeak.input, flashPeak.output], [0.30, 1.20]);
  assert.deepEqual([pro.input, pro.output], [0.66, 1.98]);
  assert.deepEqual([proPeak.input, proPeak.output], [1.32, 3.96]);
  assert.match(flash.note, /0,003/);
  assert.match(flashPeak.note, /0,006/);
});

test("promoções têm data de fim e não expiraram", () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const model of PRICING) {
    if (/promo/i.test(model.note || "")) assert.ok(model.promoUntil, `${model.id}: promoção sem promoUntil`);
    if (model.promoUntil === undefined) continue;
    assert.match(model.promoUntil, /^\d{4}-\d{2}-\d{2}$/, model.id);
    assert.ok(model.promoUntil >= today, `${model.id}: promoção expirou em ${model.promoUntil}`);
  }
});

test("modelos desligados ou redirecionados pelos provedores ficam fora da tabela", () => {
  const report = fs.readFileSync(path.join(__dirname, "..", "docs/pricing-review-2027-01-02.md"), "utf8");
  assert.equal(Object.keys(RETIRED_MODELS).length, 14);
  for (const [id, { provider, removedAt, reason }] of Object.entries(RETIRED_MODELS)) {
    assert.equal(PRICING.some((model) => model.id === id), false, id);
    assert.ok(PRICING_META.sources[provider], id);
    assert.match(removedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(reason, id);
    assert.ok(report.includes(`\`${id}\``), `${id} ausente do relatório`);
  }
});

test("preços conferidos nas fontes oficiais em 02/01/2027", () => {
  const expected = new Map([
    ["claude-fable-5-2", [8, 40, 0.5]],
    ["claude-opus-5-6", [4, 20, 0.5]],
    ["claude-sonnet-5-6", [2, 10, 0.5]],
    ["claude-haiku-5-5", [0.1, 0.5, 0.5]],
    ["gpt-6.3-astra", [8, 40, 0.5]],
    ["gpt-6.2-sol", [2, 10, 0.5]],
    ["gpt-6.1-terra", [1, 5, 0.5]],
    ["gpt-6-luna", [0.1, 0.5, 0.5]],
    ["gpt-5.6-sol", [5, 30, 0.5]],
    ["gemini-4-carbon", [4, 20, 0.5]],
    ["gemini-4-neon", [3, 15, 0.5]],
    ["gemini-helium", [1.5, 7.5, 0.5]],
    ["gemini-3.8-flash", [1.5, 7.5, 0.5]],
    ["gemini-3.6-flash", [1.5, 7.5, 0.5]],
    ["grok-4.7", [2, 6, 0.2]],
    ["mistral-large-4", [0.7, 2.1, 0.5]],
    ["kimi-k3.1-pro", [2, 10, 0.4]],
    ["kimi-k3.2-flash", [0.3, 1.2, undefined]],
    ["glm-5.4", [1.4, 4.4, undefined]],
    ["qwen4-max", [1.5, 4.5, undefined]],
    ["qwen3.8-max", [2, 6, 0.5]],
    ["qwen3.8-flash", [0.15, 0.47, undefined]],
    ["minimax-m4", [0.8, 3.1, undefined]],
    ["cohere-command-r", [0.15, 0.6, undefined]],
    ["perplexity-sonar", [0.25, 2.5, undefined]],
    ["tencent-hy4", [0.417, 1.2505, undefined]],
    ["jev", [0.042, 0, undefined]],
  ]);

  for (const [id, prices] of expected) {
    const model = PRICING.find((item) => item.id === id);
    assert.ok(model, `${id} ausente`);
    assert.deepEqual([model.input, model.output, model.batchDiscount], prices, id);
  }
});

test("textos públicos e contrato OpenAPI acompanham o tamanho do catálogo", () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const models = PRICING.length;
  const providers = new Set(PRICING.map((model) => model.provider)).size;
  const reviewed = PRICING_META.updatedAt.split("-").reverse().join("/");
  const html = read("index.html");

  for (const [, count] of html.matchAll(/(\d+) modelos/g)) assert.equal(Number(count), models, "index.html");
  assert.ok(html.includes(`${models} modelos de IA de ${providers} provedores`));
  assert.ok(html.includes(`<span id="pricingDate">${reviewed}</span>`));
  assert.match(read("README.md"), new RegExp(`\\*\\*${models} modelos em ${providers}\\s+provedores\\*\\*`));
  assert.ok(read("docs/LINKEDIN_POST.md").includes(`${models} modelos de ${providers} provedores`));
  assert.equal(JSON.parse(read("openapi.json")).components.schemas.ComparisonInput.properties.limit.maximum, models);
});

test("exemplos publicados batem com a tabela na faixa-base e na faixa longa", () => {
  const post = fs.readFileSync(path.join(__dirname, "..", "docs/LINKEDIN_POST.md"), "utf8");
  const readme = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
  const creative = fs.readFileSync(path.join(__dirname, "..", "docs/social/criativo-custo-ia.html"), "utf8");
  const price = (id) => PRICING.find((model) => model.id === id);
  const usd = (value) => value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const long = (model, tier) => ({ input: model.input * tier.inputMultiplier, output: model.output * tier.outputMultiplier });
  const solTier = CONTEXT_MODELS.find((model) => model.id === "gpt-6.2-sol").longContext;
  const preset = [267_400_000, 114_600_000];

  // O GPT-5.5 Pro não está no catálogo de contexto; a faixa dele é a mesma (2× e 1,5×), como diz a nota.
  assert.match(price("gpt-5.5-pro").note, />272k: input 2× e output 1,5×/);
  for (const [name, base, longCost] of [
    ["Tencent Hy4.1 flash", calcCost(price("tencent-hy4-flash"), ...preset), null],
    ["Gemini 3.8 Flash", calcCost(price("gemini-3.8-flash"), ...preset), null],
    ["Claude Sonnet 5.6", calcCost(price("claude-sonnet-5-6"), ...preset), null],
    ["GPT-6.2 Sol", calcCost(price("gpt-6.2-sol"), ...preset), calcCost(long(price("gpt-6.2-sol"), solTier), ...preset)],
    ["GPT-5.5 Pro", calcCost(price("gpt-5.5-pro"), ...preset), calcCost(long(price("gpt-5.5-pro"), solTier), ...preset)],
  ]) {
    assert.ok(post.includes(`| ${name} | US$ ${usd(base)} | US$ ${usd(longCost ?? base)}`), name);
    assert.ok(creative.includes(`<dt>${name}</dt><dd>US$ ${Math.round(base).toLocaleString("pt-BR")}</dd>`), `criativo: ${name}`);
  }

  const reviewed = PRICING_META.updatedAt.split("-").reverse().join("/");
  assert.ok(creative.includes(`revisados em ${reviewed}`));
  assert.ok(post.includes(`${PRICING.filter((model) => !model.category).length} modelos de conversa`));

  const call = [1_000_000, 100_000];
  assert.ok(readme.includes(`US$ ${usd(calcCost(long(price("gpt-6.2-sol"), solTier), ...call))}`));
  assert.ok(readme.includes(`US$ ${usd(calcCost(price("gpt-6.2-sol"), ...call))}`));
});
