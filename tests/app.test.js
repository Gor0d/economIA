const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { PRICING, PRICING_META } = require("../js/pricing.js");
const { PRICING_STATUS } = require("../js/pricing-status.js");

function createElement(id = "", dataset = {}) {
  const classes = new Set();
  return {
    id,
    dataset,
    value: "",
    innerHTML: "",
    textContent: "",
    hidden: false,
    disabled: false,
    children: [],
    listeners: {},
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      },
    },
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    addEventListener(type, listener) {
      this.listeners[type] = listener;
    },
    appendChild(child) {
      this.children.push(child);
      if (this.id === "modelUsed" && !this.value && child.children[0]) {
        this.value = child.children[0].value;
      }
    },
  };
}

function createAppContext({ prefs } = {}) {
  const ids = [
    "inputTokens",
    "outputTokens",
    "totalTokens",
    "outputShare",
    "shareValue",
    "splitSummary",
    "detailedFields",
    "totalFields",
    "modelUsed",
    "modelSearch",
    "providerFilter",
    "currency",
    "rate",
    "rateWrap",
    "rateStatus",
    "refreshRate",
    "presetBtn",
    "results",
    "resultCount",
    "noResults",
    "usedSummary",
    "emptyState",
    "pricingDate",
    "pricingDateTop",
    "themeToggle",
    "themeColor",
    "summaryFootnoteText",
    "modelCountBadge",
    "providerCountBadge",
    "otherProvidersCount",
  ];
  const elements = Object.fromEntries(ids.map((id) => [id, createElement(id)]));
  elements.inputTokens.value = "1000000";
  elements.outputTokens.value = "200000";
  elements.totalTokens.value = "1200000";
  elements.outputShare.value = "20";
  elements.currency.value = "USD";
  elements.rate.value = "5.30";
  elements.modelSearch.value = "";
  elements.providerFilter.value = "";

  const usageModeButtons = [
    createElement("", { usageMode: "detailed" }),
    createElement("", { usageMode: "total" }),
  ];
  const ratioPresetButtons = [
    createElement("", { outputShare: "15" }),
    createElement("", { outputShare: "30" }),
    createElement("", { outputShare: "40" }),
  ];
  const volumeButtons = [
    createElement("", { tokenTotal: "100000" }),
    createElement("", { tokenTotal: "1000000" }),
  ];
  const pricingModeButtons = [
    createElement("", { pricingMode: "standard" }),
    createElement("", { pricingMode: "batch" }),
  ];

  const storage = new Map();
  if (prefs) storage.set("calc-tokens-prefs", JSON.stringify(prefs));
  const context = vm.createContext({
    AbortController,
    console,
    Date,
    fetch: async () => ({
      ok: true,
      json: async () => ({ date: "2026-08-26", base: "USD", quote: "BRL", rate: 5.1526 }),
    }),
    Intl,
    localStorage: {
      getItem(key) {
        return storage.get(key) ?? null;
      },
      setItem(key, value) {
        storage.set(key, value);
      },
    },
    document: {
      documentElement: { dataset: { theme: "dark" } },
      createElement: () => createElement(),
      getElementById: (id) => elements[id],
      querySelectorAll(selector) {
        if (selector === "[data-usage-mode]") return usageModeButtons;
        if (selector === "[data-output-share]") return ratioPresetButtons;
        if (selector === "[data-token-total]") return volumeButtons;
        if (selector === "[data-pricing-mode]") return pricingModeButtons;
        return [];
      },
    },
    setTimeout,
    clearTimeout,
  });

  for (const file of ["js/pricing-status.js", "js/pricing.js", "js/calculator.js", "js/app.js"]) {
    const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    vm.runInContext(source, context, { filename: file });
  }

  return { elements, usageModeButtons, ratioPresetButtons, volumeButtons, pricingModeButtons };
}

test("interface renderiza, atualiza câmbio e executa o preset", async () => {
  const { elements, usageModeButtons } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal((elements.results.innerHTML.match(/class="rank-cell"/g) || []).length, PRICING.length);
  assert.match(elements.usedSummary.innerHTML, /\$16\.00/);
  assert.equal(elements.rateWrap.hidden, true);
  assert.equal(elements.rate.value, "5.1526");
  assert.match(elements.rateStatus.textContent, /Automático/);
  assert.equal(elements.pricingDateTop.textContent, PRICING_STATUS.checkedAt.split("-").reverse().join("/"));
  assert.equal(elements.pricingDate.textContent, PRICING_META.updatedAt.split("-").reverse().join("/"));

  elements.themeToggle.listeners.click();
  assert.equal(elements.themeToggle.attributes["aria-label"], "Ativar modo escuro");
  assert.equal(elements.themeToggle.attributes["aria-pressed"], "true");

  elements.presetBtn.listeners.click();
  assert.equal(elements.modelUsed.value, "deepseek-v4-flash");
  assert.equal(elements.inputTokens.value, "267400000");
  assert.equal(elements.outputTokens.value, "114600000");
  assert.match(elements.usedSummary.innerHTML, /\$108\.87/);

  usageModeButtons[1].listeners.click();
  assert.equal(elements.totalFields.hidden, false);
  assert.equal(elements.detailedFields.hidden, true);
  elements.outputShare.value = "20";
  elements.totalTokens.value = "10000000";
  elements.totalTokens.listeners.input();
  assert.equal(elements.inputTokens.value, "8000000");
  assert.equal(elements.outputTokens.value, "2000000");

  elements.currency.value = "BRL";
  elements.currency.listeners.input();
  assert.equal(elements.rateWrap.hidden, false);
  assert.match(elements.usedSummary.innerHTML, /R\$/);

  elements.modelUsed.value = "gpt-5.6-sol";
  elements.inputTokens.value = "267400000";
  elements.outputTokens.value = "114600000";
  elements.inputTokens.listeners.input();
  assert.match(elements.usedSummary.innerHTML, /used-value is-long/);

  elements.rate.value = "-2";
  elements.rate.listeners.input();
  assert.equal(elements.emptyState.hidden, false);
  assert.match(elements.emptyState.textContent, /maior que zero/);
});

test("preferência salva de modelo aposentado volta ao padrão sem erro", async () => {
  const { elements } = createAppContext({ prefs: { modelUsed: "gpt-5", inputTokens: "2000000", outputTokens: "1000" } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(elements.modelUsed.value, PRICING[0].id);
  assert.equal(elements.inputTokens.value, "2000000");
  assert.equal(elements.emptyState.hidden, true);
  assert.match(elements.summaryFootnoteText.textContent, /\(gpt-5\) saiu da tabela: desligado pela OpenAI/);

  elements.modelUsed.value = "gpt-6.2-sol";
  elements.modelUsed.listeners.input();
  assert.doesNotMatch(elements.summaryFootnoteText.textContent, /saiu da tabela/);

  const kept = createAppContext({ prefs: { modelUsed: "glm-4.6" } });
  assert.equal(kept.elements.modelUsed.value, "glm-4.6");
  assert.doesNotMatch(kept.elements.summaryFootnoteText.textContent, /saiu da tabela/);
});

test("recusa volumes acima do teto por cenário com mensagem clara", async () => {
  const { elements } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));

  elements.inputTokens.value = "600B";
  elements.outputTokens.value = "500B";
  elements.inputTokens.listeners.input();

  assert.equal(elements.emptyState.hidden, false);
  assert.match(elements.emptyState.textContent, /1 trilhão/);
  assert.equal(elements.inputTokens.attributes["aria-invalid"], "true");
  assert.equal(elements.outputTokens.attributes["aria-invalid"], "true");
  assert.equal(elements.usedSummary.hidden, true);
  assert.equal((elements.results.innerHTML.match(/<tr/g) || []).length, 0);
});

test("modo Batch reduz custo só nos modelos com desconto documentado", async () => {
  const { elements, pricingModeButtons } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));

  // Claude Haiku 4.5 (Anthropic) publica Batch API com 50% off.
  elements.modelUsed.value = "claude-haiku-4-5";
  elements.modelUsed.listeners.input();
  assert.match(elements.usedSummary.innerHTML, /\$2\.00/);

  pricingModeButtons[1].listeners.click();
  assert.equal(pricingModeButtons[1].attributes["aria-pressed"], "true");
  assert.match(elements.usedSummary.innerHTML, /\$1\.00/);
  assert.match(elements.summaryFootnoteText.textContent, /Batch/);

  // GLM-4.6 (Z.ai) não publica desconto de Batch — preço não deve mudar.
  elements.modelUsed.value = "glm-4.6";
  elements.modelUsed.listeners.input();
  assert.match(elements.usedSummary.innerHTML, /\$1\.04/);
  assert.match(elements.summaryFootnoteText.textContent, /não publica desconto de Batch/);

  pricingModeButtons[0].listeners.click();
  assert.equal(pricingModeButtons[0].attributes["aria-pressed"], "true");
  assert.match(elements.summaryFootnoteText.textContent, /^Estimativa padrão/);
});

test("busca reduz o ranking sem alterar o cálculo principal", async () => {
  const { elements } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));

  elements.modelSearch.value = "deepseek";
  elements.modelSearch.listeners.input();
  const deepSeekCount = PRICING.filter((model) => model.provider === "DeepSeek").length;
  assert.equal((elements.results.innerHTML.match(/<tr/g) || []).length, deepSeekCount);
  assert.equal(elements.resultCount.textContent, `${deepSeekCount} modelos`);
  assert.match(elements.usedSummary.innerHTML, /\$16\.00/);
});

test("Jev fica em categoria própria e nunca vira sugestão de menor custo", async () => {
  const { elements } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));
  elements.presetBtn.listeners.click();
  elements.modelUsed.value = "gpt-5.5-pro";
  elements.modelUsed.listeners.input();

  const html = elements.results.innerHTML;
  const [chat, others] = html.split("Não conversacionais");
  assert.ok(others, "seção própria ausente");
  assert.doesNotMatch(chat, />Jev/);
  assert.match(others, />Jev/);
  assert.match(others, /Outra categoria, sem comparação/);
  assert.doesNotMatch(others, /Menor custo|Economiza|rank-number best/);
  assert.match(chat.split("</tr>")[0], /Tencent Hy4\.1 flash.*Menor custo/s);

  assert.match(elements.usedSummary.innerHTML, /Tencent Hy4\.1 flash/);
  assert.doesNotMatch(elements.usedSummary.innerHTML, /Jev/);
  assert.match(elements.usedSummary.innerHTML, /Modelos comparados<\/span><strong>71</);

  // US$ 28.650 contra US$ 50,92 é 99,8%: arredondar para 100% diria que sai de graça.
  assert.match(elements.usedSummary.innerHTML, /−99,8%/);
  assert.doesNotMatch(html + elements.usedSummary.innerHTML, /[^\d]100%/);
});

test("escolher o Jev não gera economia contra modelos de conversa", async () => {
  const { elements } = createAppContext();
  await new Promise((resolve) => setImmediate(resolve));
  elements.modelUsed.value = "jev";
  elements.modelUsed.listeners.input();
  assert.match(elements.usedSummary.innerHTML, /Não é um modelo de conversa/);
  assert.doesNotMatch(elements.usedSummary.innerHTML, /Maior economia|mais econômico/);
  assert.doesNotMatch(elements.results.innerHTML, /Economiza|a mais/);

  elements.providerFilter.value = "TypeSafe AI";
  elements.providerFilter.listeners.input();
  assert.equal(elements.resultCount.textContent, "1 modelo");
  assert.match(elements.results.innerHTML, /Não conversacionais/);
});
