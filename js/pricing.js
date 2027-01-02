/*
 * Tabela de preços das principais APIs de IA (US$ por 1 milhão de tokens).
 * Fonte: páginas oficiais de pricing de cada provedor (ver README.md para os links).
 * Atualizado em: 2027-01-02
 *
 * Para atualizar um preço: edite os campos `input` e `output` do modelo.
 * Para adicionar um modelo novo: copie um objeto existente e ajuste os campos.
 *
 * `input`         = US$ por 1M tokens de entrada (preço padrão, sem cache)
 * `output`        = US$ por 1M tokens de saída
 * `batchDiscount` = desconto (0 a 1) da Batch API do provedor, se houver e for
 *                   publicado oficialmente (ex: 0.5 = 50% off). Omitir o campo
 *                   quando o provedor não publica desconto de Batch.
 * `promoUntil`    = último dia (AAAA-MM-DD) de um preço promocional; `npm test` falha
 *                   depois dessa data, para a promoção não expirar em silêncio.
 * `category`      = omitir em modelos de conversa. "structured_decision" marca modelos que não
 *                   conversam: eles aparecem à parte e nunca como "menor custo".
 * `note`          = observação curta (contexto longo, cache, preço promocional, etc.)
 */

const PRICING_META = {
  updatedAt: "2027-01-02",
  maxAgeDays: 45,
  sources: {
    Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
    OpenAI: "https://developers.openai.com/api/docs/pricing",
    Google: "https://aistudio.google.com/docs/pricing",
    DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing/",
    xAI: "https://docs.grok.com/developers/pricing",
    Mistral: "https://docs.mistral.ai/inference/pricing",
    "Moonshot AI": "https://platform.kimi.ai/docs/pricing/chat",
    "Z.ai": "https://docs.z.ai/guides/overview/pricing",
    Qwen: "https://www.alibabacloud.com/help/en/model-studio/model-pricing",
    MiniMax: "https://platform.minimax.io/docs/pricing/overview.md",
    Cohere: "https://cohere.com/pricing",
    Perplexity: "https://docs.perplexity.ai/docs/agent-api/models.md",
    Tencent: "https://www.tencentcloud.com/document/product/1300/78937",
    "TypeSafe AI": "https://typesafe.ai/pricing",
  },
};

const PRICING = [
  // ---- Anthropic (Claude) ----
  // batchDiscount: Message Batches API, 50% off (documentado pela Anthropic)
  { id: "claude-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2", input: 8.00, output: 40.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "claude-fable-5.1", provider: "Anthropic", name: "Claude Fable 5.1", input: 10.00, output: 50.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,25 por 1M tokens de input" },
  { id: "claude-opus-5-6", provider: "Anthropic", name: "Claude Opus 5.6", input: 4.00, output: 20.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "claude-opus-5-5", provider: "Anthropic", name: "Claude Opus 5.5", input: 4.00, output: 20.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "claude-opus-5", provider: "Anthropic", name: "Claude Opus 5", input: 5.00, output: 25.00, batchDiscount: 0.5 },
  { id: "claude-sonnet-5-6", provider: "Anthropic", name: "Claude Sonnet 5.6", input: 2.00, output: 10.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,10 por 1M tokens de input" },
  { id: "claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", input: 2.00, output: 10.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,10 por 1M tokens de input" },
  { id: "claude-sonnet-5", provider: "Anthropic", name: "Claude Sonnet 5", input: 2.00, output: 10.00, batchDiscount: 0.5 },
  { id: "claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", input: 0.10, output: 0.50, batchDiscount: 0.5, note: "Prompts ≤100k tokens; acima disso US$ 0,50 / US$ 2,50" },
  { id: "claude-haiku-4-5", provider: "Anthropic", name: "Claude Haiku 4.5", input: 1.00, output: 5.00, batchDiscount: 0.5 },
  { id: "claude-opus-4-6", provider: "Anthropic", name: "Claude Opus 4.6 (legado)", input: 5.00, output: 25.00, batchDiscount: 0.5 },
  { id: "claude-sonnet-4-6", provider: "Anthropic", name: "Claude Sonnet 4.6 (legado)", input: 3.00, output: 15.00, batchDiscount: 0.5 },

  // ---- OpenAI ----
  // batchDiscount: Batch API, 50% off (documentado pela OpenAI)
  { id: "gpt-6.3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", input: 8.00, output: 40.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,40; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6.2-astra", provider: "OpenAI", name: "GPT-6.2 Astra", input: 8.00, output: 40.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,40; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6-astra", provider: "OpenAI", name: "GPT-6 Astra", input: 10.00, output: 50.00, batchDiscount: 0.5, note: "Cache hit: US$ 1,00; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6.2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", input: 2.00, output: 10.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,10; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6.1-sol", provider: "OpenAI", name: "GPT-6.1 Sol", input: 2.00, output: 10.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,10; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6-sol", provider: "OpenAI", name: "GPT-6 Sol", input: 2.00, output: 10.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6.1-terra", provider: "OpenAI", name: "GPT-6.1 Terra", input: 1.00, output: 5.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,05; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", input: 0.10, output: 0.50, batchDiscount: 0.5, note: "Cache hit: US$ 0,01; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-5.6-sol", provider: "OpenAI", name: "GPT-5.6 Sol", input: 5.00, output: 30.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,50; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-5.6-terra", provider: "OpenAI", name: "GPT-5.6 Terra", input: 2.00, output: 12.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-5.6-luna", provider: "OpenAI", name: "GPT-5.6 Luna", input: 0.20, output: 1.20, batchDiscount: 0.5, note: "Cache hit: US$ 0,02; prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-5.5", provider: "OpenAI", name: "GPT-5.5", input: 5.00, output: 30.00, batchDiscount: 0.5, note: "Prompts >272k: input/cache 2× e output 1,5×" },
  { id: "gpt-5.5-pro", provider: "OpenAI", name: "GPT-5.5 Pro", input: 30.00, output: 180.00, batchDiscount: 0.5, note: "Prompts >272k: input 2× e output 1,5×" },

  // ---- Google (Gemini) ----
  // batchDiscount: Batch API, 50% off (documentado pelo Google)
  { id: "gemini-4-carbon", provider: "Google", name: "Gemini Carbon", input: 4.00, output: 20.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "gemini-4-neon", provider: "Google", name: "Gemini Neon", input: 3.00, output: 15.00, batchDiscount: 0.5, note: "Cache hit: US$ 0,15 por 1M tokens de input" },
  { id: "gemini-helium", provider: "Google", name: "Gemini Helium", input: 1.50, output: 7.50, batchDiscount: 0.5, note: "Cache hit: US$ 0,075 por 1M tokens de input" },
  { id: "gemini-4-hydrogen", provider: "Google", name: "Gemini Hydrogen", input: 1.50, output: 7.50, batchDiscount: 0.5, note: "Cache hit: US$ 0,075 por 1M tokens de input" },
  { id: "gemini-3.8-flash", provider: "Google", name: "Gemini 3.8 Flash", input: 1.50, output: 7.50, batchDiscount: 0.5, note: "Preço de tabela desde 01/01/2027 (antes US$ 0,75 / US$ 3,75)" },
  { id: "gemini-3.6-flash", provider: "Google", name: "Gemini 3.6 Flash", input: 1.50, output: 7.50, batchDiscount: 0.5, note: "Preço de tabela desde 01/01/2027 (antes US$ 0,75 / US$ 3,75)" },
  { id: "gemini-3.5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", input: 0.30, output: 2.50, batchDiscount: 0.5 },
  { id: "gemini-3.1-pro", provider: "Google", name: "Gemini 3.1 Pro Preview", input: 2.00, output: 12.00, batchDiscount: 0.5, note: "Prompts ≤200k tokens; acima disso US$ 4 / US$ 18" },
  { id: "gemini-3.1-flash-lite", provider: "Google", name: "Gemini 3.1 Flash-Lite", input: 0.25, output: 1.50, batchDiscount: 0.5, note: "Texto, imagem e vídeo; áudio custa US$ 0,50 de input. Desligamento previsto para 07/05/2027" },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", input: 0.10, output: 0.40, batchDiscount: 0.5, note: "Acesso só para quem já usava Gemini 2.5; áudio custa US$ 0,30 de input" },

  // ---- DeepSeek ----
  // O nome oficial do Flash passou a ser `deepseek-flash`; `deepseek-v4-flash` segue aceito pela API com a mesma tarifa.
  { id: "deepseek-v4-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash · fora do pico", input: 0.15, output: 0.60, note: "Cache hit: US$ 0,003 por 1M. Fora do pico: demais horários, feriados chineses e fins de semana (UTC)" },
  { id: "deepseek-v4-1-flash-peak", provider: "DeepSeek", name: "DeepSeek V4.1 Flash · pico", input: 0.30, output: 1.20, note: "Cache hit: US$ 0,006 por 1M. Pico: 01:00–04:00 e 06:00–10:00 UTC, segunda a sexta, exceto feriados chineses" },
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro · fora do pico", input: 0.66, output: 1.98, note: "Cache hit: US$ 0,022 por 1M. Fora do pico: demais horários, feriados chineses e fins de semana (UTC)" },
  { id: "deepseek-v4-pro-peak", provider: "DeepSeek", name: "DeepSeek V4 Pro · pico", input: 1.32, output: 3.96, note: "Cache hit: US$ 0,044 por 1M. Pico: 01:00–04:00 e 06:00–10:00 UTC, segunda a sexta, exceto feriados chineses" },

  // ---- xAI (Grok) ----
  // batchDiscount: Batch API, 20% off nos modelos listados pela xAI
  { id: "grok-4.7", provider: "xAI", name: "Grok 4.7", input: 2.00, output: 6.00, batchDiscount: 0.2, note: "Prompts <200k tokens; a partir disso dobra" },
  { id: "grok-4.6", provider: "xAI", name: "Grok 4.6", input: 2.00, output: 6.00, batchDiscount: 0.2, note: "Prompts <200k tokens; a partir disso dobra" },
  { id: "grok-4.5", provider: "xAI", name: "Grok 4.5", input: 2.00, output: 6.00, batchDiscount: 0.2, note: "Prompts <200k tokens; a partir disso dobra" },
  { id: "grok-4.3", provider: "xAI", name: "Grok 4.3", input: 1.25, output: 2.50, batchDiscount: 0.2, note: "Prompts <200k tokens; a partir disso dobra" },

  // ---- Mistral ----
  // batchDiscount: Batch Processing, 50% off nos modelos com suporte a batching
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", input: 0.70, output: 2.10, batchDiscount: 0.5, note: "Cache hit: US$ 0,07 por 1M tokens de input" },
  { id: "mistral-5-flash", provider: "Mistral", name: "Mistral 5 Flash (preview)", input: 0.21, output: 0.60, batchDiscount: 0.5, note: "Preview público. Cache hit: US$ 0,025 por 1M tokens de input" },
  { id: "mistral-5-nano", provider: "Mistral", name: "Mistral 5 Nano (preview)", input: 0.105, output: 0.30, batchDiscount: 0.5, note: "Preview público. Cache hit: US$ 0,0125 por 1M tokens de input" },
  { id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", input: 0.15, output: 0.60, batchDiscount: 0.5 },

  // ---- Moonshot AI (Kimi) ----
  // batchDiscount: Batch a 60% do preço padrão (40% off), só em K3.1 Pro e K3
  { id: "kimi-k3.1-pro", provider: "Moonshot AI", name: "Kimi K3.1 Pro", input: 2.00, output: 10.00, batchDiscount: 0.4, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "kimi-k3.1-pro-highspeed", provider: "Moonshot AI", name: "Kimi K3.1 Pro · High-speed", input: 4.00, output: 20.00, note: "Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "kimi-k3.2-flash", provider: "Moonshot AI", name: "Kimi K3.2 Flash", input: 0.30, output: 1.20, note: "Cache hit: US$ 0,006 por 1M tokens de input" },
  { id: "kimi-k3", provider: "Moonshot AI", name: "Kimi K3", input: 3.00, output: 15.00, batchDiscount: 0.4, note: "Cache hit: US$ 0,30 por 1M tokens de input" },

  // ---- Z.ai (Zhipu / GLM) ----
  { id: "glm-5.4", provider: "Z.ai", name: "GLM-5.4", input: 1.40, output: 4.40, note: "Cache hit: US$ 0,26 por 1M tokens de input" },
  { id: "glm-5.3", provider: "Z.ai", name: "GLM-5.3", input: 1.40, output: 4.40, note: "Cache hit: US$ 0,26 por 1M tokens de input" },
  { id: "glm-5.3-flash", provider: "Z.ai", name: "GLM-5.3 Flash", input: 0.15, output: 0.50, note: "Cache hit: US$ 0,03 por 1M tokens de input" },
  { id: "glm-5.3-flashx", provider: "Z.ai", name: "GLM-5.3 FlashX", input: 0.37, output: 1.25, note: "Cache hit: US$ 0,075 por 1M tokens de input" },
  { id: "glm-5.2", provider: "Z.ai", name: "GLM-5.2", input: 1.40, output: 4.40, note: "Cache hit: US$ 0,26 por 1M tokens de input" },
  { id: "glm-4.6", provider: "Z.ai", name: "GLM-4.6", input: 0.60, output: 2.20, note: "Cache hit: US$ 0,11 por 1M tokens de input" },

  // ---- Qwen (Alibaba Cloud Model Studio) ----
  // Preço do endpoint internacional (Singapura). Lá o Batch (50% off) só cobre o
  // qwen3.8-max entre os modelos abaixo; nos outros ele existe apenas em Pequim.
  { id: "qwen4-max", provider: "Qwen", name: "Qwen4 Max", input: 1.50, output: 4.50, note: "Endpoint internacional. Cache hit: US$ 0,15 por 1M tokens de input" },
  { id: "qwen3.8-max", provider: "Qwen", name: "Qwen3.8 Max", input: 2.00, output: 6.00, batchDiscount: 0.5, note: "Endpoint internacional. Cache hit: US$ 0,20 por 1M tokens de input" },
  { id: "qwen3.8-flash", provider: "Qwen", name: "Qwen3.8 Flash", input: 0.15, output: 0.47, note: "Endpoint internacional. Cache hit: US$ 0,015 por 1M tokens de input" },

  // ---- MiniMax ----
  { id: "minimax-m4", provider: "MiniMax", name: "MiniMax M4", input: 0.80, output: 3.10, note: "Cache hit: US$ 0,05 por 1M tokens de input" },
  { id: "minimax-m4-highspeed", provider: "MiniMax", name: "MiniMax M4 · High-speed", input: 1.60, output: 6.20, note: "Cache hit: US$ 0,10 por 1M tokens de input" },
  { id: "minimax-m3.1-flash", provider: "MiniMax", name: "MiniMax M3.1 Flash", input: 0.15, output: 0.60, note: "Cache hit: US$ 0,015 por 1M tokens de input" },
  { id: "minimax-m3", provider: "MiniMax", name: "MiniMax M3 · Standard (legado)", input: 0.30, output: 1.20, note: "Desconto permanente de 50%. Prompts >512k: input/output/cache dobram. Cache hit: US$ 0,06" },
  { id: "minimax-m3-priority", provider: "MiniMax", name: "MiniMax M3 · Priority (legado)", input: 0.45, output: 1.80, note: "Prioridade de admissão (service_tier=priority). Prompts >512k: input/output/cache dobram. Cache hit: US$ 0,09" },

  // ---- Cohere ----
  { id: "cohere-command-r-plus", provider: "Cohere", name: "Command R+ (08-2024)", input: 2.50, output: 10.00 },
  { id: "cohere-command-r", provider: "Cohere", name: "Command R (08-2024)", input: 0.15, output: 0.60 },

  // ---- Perplexity (Agent API) ----
  { id: "perplexity-sonar", provider: "Perplexity", name: "Sonar (Agent API)", input: 0.25, output: 2.50, note: "Cache hit: US$ 0,0625. Busca na web à parte: US$ 2,50 por 1.000 chamadas, não incluída aqui" },
  { id: "perplexity-hydra-1-flash", provider: "Perplexity", name: "Hydra 1 Flash (Agent API)", input: 0.15, output: 0.50, note: "Cache hit: US$ 0,03. Busca na web à parte: US$ 2,50 por 1.000 chamadas, não incluída aqui" },

  // ---- Tencent Hy (antiga Hunyuan), Tencent Cloud TokenHub internacional ----
  { id: "tencent-hy4", provider: "Tencent", name: "Tencent Hy4", input: 0.417, output: 1.2505, promoUntil: "2027-03-31", note: "Promoção de 50% até 31/03/2027; depois volta a US$ 0,834 / US$ 2,501" },
  { id: "tencent-hy4-flash", provider: "Tencent", name: "Tencent Hy4.1 flash", input: 0.07, output: 0.281, note: "Cache hit: US$ 0,003 por 1M tokens de input" },

  // ---- TypeSafe AI (Jev) ----
  { id: "jev", provider: "TypeSafe AI", name: "Jev", category: "structured_decision", input: 0.042, output: 0, note: "Modelo de decisão estruturada (não conversacional); tokens de saída gratuitos" },
];

/*
 * IDs que já estiveram na tabela e saíram. Servem só para explicar o erro a quem ainda os usa:
 * não são aliases, porque trocar o modelo em silêncio mudaria o custo sem avisar.
 * Motivos e fontes: docs/pricing-review-2027-01-02.md.
 */
const RETIRED_REASONS = {
  openai: "desligado pela OpenAI em 11/12/2026",
  google: "o Google não atende mais este ID com o modelo original e redireciona para outro",
  xai: "encerrado pela xAI em 19/11/2026",
  mistral: "descontinuado pela Mistral em 31/10/2026 e sem preço publicado; sai do ar em 30/04/2027",
  moonshot: "fechado a novos usuários pela Moonshot AI, com retirada anunciada para o fim de dezembro de 2026",
  perplexity: "a Perplexity encerrou a Chat Completions dos modelos Sonar em 27/09/2026",
  tencent: "a Tencent substituiu o preview pelo Hy4, que tem outro preço",
};

const RETIRED_MODELS = {
  "gpt-5": { provider: "OpenAI", removedAt: "2027-01-02", reason: RETIRED_REASONS.openai },
  "gpt-5-nano": { provider: "OpenAI", removedAt: "2027-01-02", reason: RETIRED_REASONS.openai },
  "gemini-3.7-flash": { provider: "Google", removedAt: "2027-01-02", reason: RETIRED_REASONS.google },
  "gemini-3.5-flash": { provider: "Google", removedAt: "2027-01-02", reason: RETIRED_REASONS.google },
  "gemini-2.5-pro": { provider: "Google", removedAt: "2027-01-02", reason: RETIRED_REASONS.google },
  "gemini-2.5-flash": { provider: "Google", removedAt: "2027-01-02", reason: RETIRED_REASONS.google },
  "grok-build-0.1": { provider: "xAI", removedAt: "2027-01-02", reason: RETIRED_REASONS.xai },
  "mistral-medium-3.5": { provider: "Mistral", removedAt: "2027-01-02", reason: RETIRED_REASONS.mistral },
  "mistral-large-3": { provider: "Mistral", removedAt: "2027-01-02", reason: RETIRED_REASONS.mistral },
  "kimi-k2.7-code": { provider: "Moonshot AI", removedAt: "2027-01-02", reason: RETIRED_REASONS.moonshot },
  "kimi-k2.7-code-highspeed": { provider: "Moonshot AI", removedAt: "2027-01-02", reason: RETIRED_REASONS.moonshot },
  "kimi-k2.6": { provider: "Moonshot AI", removedAt: "2027-01-02", reason: RETIRED_REASONS.moonshot },
  "perplexity-sonar-pro": { provider: "Perplexity", removedAt: "2027-01-02", reason: RETIRED_REASONS.perplexity },
  "tencent-hy4-preview": { provider: "Tencent", removedAt: "2027-01-02", reason: RETIRED_REASONS.tencent },
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { PRICING, PRICING_META, RETIRED_MODELS };
}
