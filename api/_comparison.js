const { PRICING, PRICING_META, RETIRED_MODELS } = require("../js/pricing.js");
const {
  calcCost,
  effectiveRates,
  isConversational,
  MAX_TOKENS_PER_SCENARIO,
  modelCategory,
} = require("../js/calculator.js");

function httpError(status, message, details) {
  const error = new Error(message);
  error.status = status;
  error.details = details;
  return error;
}

const ALLOWED_COMPARE_FIELDS = new Set([
  "inputTokens",
  "outputTokens",
  "baselineModelId",
  "batch",
  "provider",
  "limit",
]);

function finiteTokens(value, field) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > MAX_TOKENS_PER_SCENARIO) {
    throw httpError(400, `${field} deve ser um número entre 0 e ${MAX_TOKENS_PER_SCENARIO}.`);
  }
  return value;
}

function validateCompareInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw httpError(400, "O corpo deve ser um objeto JSON.");
  }
  const unknownFields = Object.keys(input).filter((field) => !ALLOWED_COMPARE_FIELDS.has(field));
  if (unknownFields.length > 0) {
    throw httpError(400, "Campos não reconhecidos.", { unknownFields });
  }
  if (input.baselineModelId !== undefined && typeof input.baselineModelId !== "string") {
    throw httpError(400, "baselineModelId deve ser uma string.");
  }
  if (input.batch !== undefined && typeof input.batch !== "boolean") {
    throw httpError(400, "batch deve ser booleano.");
  }
  if (input.provider !== undefined && typeof input.provider !== "string") {
    throw httpError(400, "provider deve ser uma string.");
  }
  if (input.limit !== undefined && (!Number.isInteger(input.limit) || input.limit < 1 || input.limit > PRICING.length)) {
    throw httpError(400, `limit deve ser um inteiro entre 1 e ${PRICING.length}.`);
  }
}

function unknownModelError(id) {
  const validModelIds = PRICING.map((model) => model.id);
  if (!Object.hasOwn(RETIRED_MODELS, id)) {
    return httpError(400, "baselineModelId não encontrado.", { code: "model_not_found", validModelIds });
  }
  const { provider, removedAt, reason } = RETIRED_MODELS[id];
  const date = removedAt.split("-").reverse().join("/");
  return httpError(
    400,
    `baselineModelId "${id}" saiu do catálogo em ${date}: ${reason}. Não há substituto automático; escolha outro ID.`,
    { code: "model_retired", retiredModel: { id, provider, removedAt, reason }, validModelIds }
  );
}

function comparePrices(input = {}) {
  validateCompareInput(input);
  const inputTokens = finiteTokens(input.inputTokens, "inputTokens");
  const outputTokens = finiteTokens(input.outputTokens, "outputTokens");
  const batch = input.batch === true;
  const provider = input.provider?.trim() || null;
  const normalizedProvider = provider?.toLocaleLowerCase("pt-BR");
  const baseline = input.baselineModelId
    ? PRICING.find((model) => model.id === input.baselineModelId)
    : null;

  if (input.baselineModelId && !baseline) {
    throw unknownModelError(input.baselineModelId);
  }
  if (provider && !PRICING.some((model) => model.provider.toLocaleLowerCase("pt-BR") === normalizedProvider)) {
    throw httpError(400, "provider não encontrado.", {
      validProviders: [...new Set(PRICING.map((model) => model.provider))],
    });
  }

  const baselineCost = baseline ? calcCost(baseline, inputTokens, outputTokens, { batch }) : null;
  const rows = PRICING.filter(
    (model) => !normalizedProvider || model.provider.toLocaleLowerCase("pt-BR") === normalizedProvider
  ).map((model) => {
    const costUsd = calcCost(model, inputTokens, outputTokens, { batch });
    const rates = effectiveRates(model, { batch });
    // Só há economia a informar entre modelos que fazem o mesmo tipo de trabalho.
    const comparable = baseline !== null && modelCategory(model) === modelCategory(baseline);
    return {
      modelId: model.id,
      provider: model.provider,
      model: model.name,
      category: modelCategory(model),
      costUsd,
      inputUsdPerMillion: rates.input,
      outputUsdPerMillion: rates.output,
      batchApplied: batch && typeof model.batchDiscount === "number",
      differenceFromBaselineUsd: comparable ? costUsd - baselineCost : null,
      savingsVsBaselinePercent:
        comparable && baselineCost > 0 ? ((baselineCost - costUsd) / baselineCost) * 100 : null,
      note: model.note || null,
    };
  }).sort((a, b) => a.costUsd - b.costUsd || a.model.localeCompare(b.model));
  const results = rows.filter(isConversational).slice(0, input.limit || PRICING.length);

  return {
    input: { inputTokens, outputTokens, batch, baselineModelId: baseline?.id || null, provider, limit: input.limit || null },
    pricing: {
      currency: "USD",
      unit: "per 1M tokens",
      reviewedAt: PRICING_META.updatedAt,
      sources: PRICING_META.sources,
    },
    cheapest: results[0] || null,
    baseline: baseline
      ? {
          modelId: baseline.id,
          provider: baseline.provider,
          model: baseline.name,
          category: modelCategory(baseline),
          costUsd: baselineCost,
        }
      : null,
    results,
    nonConversational: rows.filter((row) => !isConversational(row)),
    disclaimer: "Estimativa com o mesmo volume de tokens em todos os modelos, na faixa-base de contexto: prompts longos custam mais em alguns modelos (veja note). Cache, impostos e taxas por requisição não estão incluídos. Modelos que não conversam ficam em nonConversational e não entram em results nem em cheapest.",
  };
}

function listModels(provider) {
  const normalized = provider ? String(provider).toLocaleLowerCase("pt-BR") : null;
  const models = PRICING.filter((model) => !normalized || model.provider.toLocaleLowerCase("pt-BR") === normalized)
    .map((model) => ({ ...model, category: modelCategory(model) }));
  return {
    reviewedAt: PRICING_META.updatedAt,
    count: models.length,
    models,
    sources: PRICING_META.sources,
  };
}

module.exports = { comparePrices, httpError, listModels, validateCompareInput };
