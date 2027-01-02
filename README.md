<p align="center">
  <img src="assets/brand/economia-banner.svg" alt="EconomIA — descubra quanto sua IA realmente custa" width="100%">
</p>

# EconomIA — Calculadora de Custo de Tokens de IA

**[economia-calculadora.vercel.app](https://economia-calculadora.vercel.app)**

Site que responde uma pergunta simples: *"quanto eu gastei, e quanto teria gasto se
tivesse usado outro modelo?"*. Você informa os tokens de entrada/saída e o modelo usado; a
calculadora mostra o custo com todos os modelos cadastrados — hoje **72 modelos em 14
provedores** (Anthropic, OpenAI, Google, DeepSeek, xAI, Mistral, Moonshot AI, Z.ai,
Qwen, MiniMax, Cohere, Perplexity, Tencent e TypeSafe AI) —
ordenados do mais barato ao mais caro, com a economia (ou o quanto custaria a mais) em
relação ao que você usou. Modelos que não conversam, como o Jev, aparecem em uma categoria
própria e não entram no menor custo.

## Origem

O projeto nasceu de um problema recorrente: entender quanto o consumo de tokens realmente
custa e comparar esse valor entre modelos e provedores diferentes. O gatilho específico veio
de um [post de Will Dobrev no X](https://x.com/WillDobrev) sobre uma calculadora para pesquisar
esses custos. A ideia evoluiu para uma ferramenta que recebe o consumo uma única vez e mostra
quanto o mesmo volume custaria em cada modelo disponível.

O exemplo de **382 milhões de tokens**, disponível no botão "Usar exemplo de 382M tokens",
permanece como um cenário prático para visualizar como pequenas diferenças de preço crescem
em grandes volumes.

## Como foi construído

Decisão deliberada desde o início: a interface é **HTML/CSS/JS puro, sem build**, e todo o
cálculo do site acontece localmente. Não existe banco de dados. Funções serverless pequenas
expõem o mesmo catálogo pela API pública e pelo MCP, sem participar do uso normal da interface.
Isso significa:

- Roda em qualquer host estático (Vercel, Netlify, GitHub Pages) sem configuração de build.
- Não há chave de IA nem infraestrutura dedicada para manter.
- A única chamada de rede feita pelo navegador do usuário é para a API pública e gratuita do
  [Frankfurter](https://frankfurter.dev/) (câmbio USD→BRL) — o resto é tudo cálculo local.
- Sem framework: os arquivos `js/pricing-status.js` → `js/pricing.js` → `js/calculator.js` → `js/app.js` são carregados na
  ordem, cada um assumindo que o anterior já rodou (ver `index.html`).

O projeto foi construído em pareamento entre um humano (visão de produto, decisões de
negócio, testes manuais) e assistentes de IA (Claude Code e Codex) escrevendo o código —
inclusive esse próprio README.

### Por que os preços ficam em `js/pricing.js` e não vêm de uma API

Nenhum provedor de IA expõe uma API pública estável e padronizada de "quanto custa cada
modelo agora". Em vez de fazer scraping frágil das páginas de pricing em tempo real (o que
quebraria silenciosamente a cada mudança de layout), os preços ficam **versionados e
auditáveis** direto no código — toda mudança de preço é uma mudança de código, revisável e
com histórico no Git.

### Como a tabela se mantém atualizada

Duas camadas, as duas gratuitas:

1. **`npm test` falha sozinho** se `PRICING_META.updatedAt` passar de 45 dias sem revisão —
   trava a suíte pra ninguém esquecer a tabela.
2. **Monitor automático diário** (`.github/workflows/pricing-watch.yml`, GitHub Actions,
   sem custo): busca cada página oficial de preço, extrai só os valores em dólar (ex.:
   `$3.00`) e compara com o retrato salvo da última execução. Se algo mudou — ou se uma
   página ficou inacessível — abre uma **Issue** no repositório pedindo revisão manual.
   Não usa IA nem chave de API paga: é puramente HTTP + diff de texto. Ele nunca edita
   `js/pricing.js` sozinho, só avisa. Uma mudança fica marcada como pendente em todas as
   execuções seguintes; o monitor não transforma o novo HTML em baseline silenciosamente.
   A cada execução, ele atualiza `js/pricing-status.js`, que alimenta a data “Monitor executado
   em” mostrada no topo. A data “Tabela revisada em” continua vindo de
   `PRICING_META.updatedAt` e só muda depois de uma conferência humana dos valores.
   - Detalhe que exigiu ajuste: o HTML bruto dessas páginas muda a cada request (scripts de
     analytics, nonces, banners rotativos), então comparar a página inteira gerava alarme
     falso todo dia. A solução foi extrair só os valores em dólar do texto visível — e ainda
     assim buscar cada página duas vezes com um intervalo curto. Quando divergem, uma terceira
     leitura desempata; sem consenso, a checagem fica inconclusiva em vez de gerar alerta falso.
   - A página da **Moonshot AI (Kimi)** é um app Next.js: o preço não aparece como texto
     contíguo (`$3.00`) no HTML — vem serializado do React em pedaços separados
     (`` `$`,`3.00` ``) dentro de um `<script>`. O extrator reconhece também esse formato,
     então ela é monitorada normalmente. Se no futuro outro provedor usar uma técnica
     diferente (ex.: preço só disponível depois de executar JS no navegador, sem nenhum
     rastro no HTML bruto), ele aparece em `notMonitored` no resultado — sinal de que
     precisaria de um navegador headless (Playwright) no workflow, opção descartada por
     enquanto pelo custo/tempo extra que adicionaria ao job diário.

Rodar manualmente:

```bash
npm run check:sources   # confirma que as páginas oficiais respondem
npm run check:drift     # compara com o retrato salvo e mostra o que mudou
npm run accept:drift    # após revisar preços/fontes, aceita os sinais atuais como nova baseline
```

## Funcionalidades

- **Duas ferramentas em abas**: “Comparar consumo” trabalha com tokens já medidos;
  “Contexto & Custo” estima localmente o texto antes da chamada e projeta o crescimento da
  conversa.
- **Contexto separado por origem**: system/developer, histórico, documentos/RAG,
  ferramentas/schemas e prompt atual, com contagem aproximada por seção e provedor.
- **Cenários de cache e saída**: leitura e gravação de cache, saídas mínima/provável/máxima,
  uso da janela, faixas de contexto longo e projeções para 1, 10, 50 e 100 turnos.
- **Comparação de contexto** entre modelos atuais de OpenAI, Anthropic e Google, com catálogo
  e fontes oficiais separados. O texto digitado nunca sai do navegador.
- **Dois modos de entrada**: tokens de entrada/saída separados, ou só o total com uma
  estimativa de divisão (com perfis prontos: chat, código, agentes).
- **Modo de cobrança Padrão / Batch API (até −50%)**: aplica o desconto oficial de Batch API nos
  modelos que o publicam (50% em Anthropic, OpenAI, Google, Mistral e Qwen3.8 Max; 40% em Kimi K3 e
  K3.1 Pro; 20% no Grok); os demais mostram "sem Batch API" e
  mantêm o preço padrão — nunca inventa desconto onde não é documentado.
- **Câmbio USD→BRL automático**, com cache de 12h no navegador e opção de digitar um valor
  manual.
- **Busca e filtro por provedor**, tema claro/escuro (acompanha o sistema, depois lembra a
  escolha), atalhos de entrada até `1T` e teto de 1 trilhão de tokens por cenário. Acima
  disso, o site orienta dividir o volume por período ou projeto para preservar uma comparação
  legível e útil.
- **Compartilhamento e exportação**: copia um resumo dos cinco menores custos e baixa o ranking
  completo em CSV para análise ou envio ao time.

## Como rodar

Abra `index.html` direto no navegador (duplo clique) ou sirva a pasta com qualquer servidor
estático:

```bash
npx serve .
# ou
python -m http.server 8000
```

## Testes e validações

É necessário Node.js 20 ou superior. Instale as dependências com `npm install` e rode:

```bash
npm run lint           # análise sintática de todos os arquivos JS/MJS
npm test               # cálculos, contexto, cache, projeções e integridade dos catálogos
npm run validate:static # valida referências e estrutura do pacote estático (não é build de verdade)
npm run check:sources  # confirma que as páginas oficiais cadastradas continuam acessíveis
npm run check:drift    # compara as páginas com o retrato salvo (usado pelo monitor diário)
npm run accept:drift   # aceita uma mudança já revisada e permite encerrar o alerta
npm run check          # lint + test + validate:static + check:sources
```

## Como fazer deploy

Hoje publicado na **Vercel** (`vercel.json` já define os headers de segurança — CSP, HSTS,
X-Frame-Options etc.). Por ser uma pasta estática, também funciona em:

- **GitHub Pages**: suba este repositório e ative Pages apontando pra `main` / raiz.
- **Netlify**: importe o repo, sem build command (é HTML puro).

## API pública e integrações com assistentes

O mesmo catálogo agora é exposto por funções serverless da Vercel:

- `GET /api/models` — lista o catálogo; aceita `?provider=OpenAI`.
- `POST /api/compare` — compara custos com `inputTokens`, `outputTokens`, `baselineModelId` e `batch` opcionais; `provider` e `limit` reduzem a resposta para integrações com IA.
- `POST /api/mcp` — servidor MCP remoto (Streamable HTTP) com as ferramentas `compare_ai_model_prices` e `list_ai_models`.
- `/openapi.json` — contrato REST para integrações que aceitam OpenAPI.

Exemplo:

```bash
curl -X POST https://economia-calculadora.vercel.app/api/compare \
  -H "Content-Type: application/json" \
  -d '{"inputTokens":1000000,"outputTokens":100000,"baselineModelId":"gpt-6.2-sol","limit":5}'
```

O volume informado é a soma do período, não uma chamada só. O custo usa a faixa-base de contexto:
se cada chamada do exemplo passasse de 272 mil tokens de entrada, o GPT-6.2 Sol custaria US$ 5,50,
e não US$ 3,00. A aba “Contexto & Custo” calcula essa faixa chamada a chamada.

`results` e `cheapest` trazem só modelos de conversa (`category: "chat"`). Os que não conversam
(`category: "structured_decision"`) vêm em `nonConversational`, e a economia entre categorias
diferentes é `null`.

#### IDs retirados

Usar em `baselineModelId` um ID que saiu do catálogo retorna HTTP 400 (ou `isError` no MCP) com o
motivo. Em REST, `details.code` é `model_retired`; para um ID que nunca existiu, é
`model_not_found`. Não há alias: trocar o modelo em silêncio mudaria o custo sem avisar. Para
migrar, escolha um ID de `GET /api/models`. Os IDs retirados e os motivos estão em
`RETIRED_MODELS` (`js/pricing.js`) e em `docs/pricing-review-2027-01-02.md`.

As rotas aplicam limite de corpo e um rate limit de melhor esforço por instância serverless,
informado nos headers `RateLimit-*`. Em tráfego elevado, complemente essa proteção com o
Firewall da Vercel ou um armazenamento distribuído. Consulte também a
[política de privacidade](privacy.html) e os [termos de uso](terms.html).

No Claude Code, depois do deploy:

```bash
claude mcp add --transport http economia https://economia-calculadora.vercel.app/api/mcp
```

No ChatGPT, adicione a mesma URL como conector MCP personalizado (quando disponível no seu plano/workspace). No Codex, o plugin versionado está em `.agents/plugins/plugins/economia-price-comparator`; instale primeiro o marketplace local `.agents/plugins` e depois o plugin `economia-price-comparator@economia`.

A API não exige chave e só lê dados públicos versionados. Antes de divulgação ampla, considere rate limiting e publique política de privacidade/termos; esses links são normalmente necessários para distribuição pública em catálogos.

## Estrutura

- `index.html` — estrutura da página
- `css/style.css` — temas claro/escuro, responsividade e animações acessíveis
- `assets/icons/` — favicons e ícone para dispositivos Apple
- `assets/social/` — imagem dos cards de compartilhamento e criativo de divulgação
- `docs/social/` — HTML de origem dessas imagens
- `assets/logos/` — ícones locais dos provedores exibidos apenas para identificação
- `assets/brand/` — símbolo e assinaturas horizontais da marca EconomIA para fundos claros e escuros
- `js/pricing.js` — **tabela de preços** de cada modelo (US$ por 1M tokens de input/output)
- `js/pricing-status.js` — data da última execução do monitor, gerada pelo workflow diário
- `js/calculator.js` — parser e funções puras de cálculo, compartilhadas pelo site e pelos testes
- `js/app.js` — lógica de interface e renderização
- `js/context-models.js` — catálogo de contexto, cache, janelas e faixas de preço
- `js/context-calculator.js` — tokenização aproximada e funções puras de custo/projeção
- `js/context-app.js` — estado e renderização da aba “Contexto & Custo”
- `js/theme-init.js` — detecção de tema (script externo, exigido pela CSP sem `unsafe-inline`)
- `vercel.json` — headers de segurança do deploy
- `scripts/check-pricing-sources.mjs` — confirma que as páginas oficiais respondem
- `scripts/check-pricing-drift.mjs` — monitor de mudança de preço (ver acima)
- `scripts/check-static-build.mjs` — valida os arquivos locais usados pelo deploy estático
- `scripts/pricing-snapshots.json` — retrato salvo usado pelo monitor (versionado no Git)
- `.github/workflows/pricing-watch.yml` — roda o monitor todo dia e abre Issue se algo mudar
- `tests/` — testes automatizados sem dependências externas

Os ícones de marcas foram obtidos do projeto [Simple Icons](https://simpleicons.org/). As marcas
e logos pertencem aos respectivos proprietários e não indicam parceria ou endosso.

## Atualizando os preços

Os provedores não oferecem uma API oficial única e estável para todos os preços (ver "Como
foi construído" acima). Cada modelo em `js/pricing.js` é um objeto:

```js
{ id, provider, name, category, input, output, batchDiscount, promoUntil, note }
```

- `category` (opcional): omitir em modelos de conversa. `"structured_decision"` separa os que não
  conversam.
- `input` / `output`: US$ por 1 milhão de tokens, sem desconto de cache.
- `batchDiscount` (opcional, 0 a 1): desconto da Batch API do provedor, só quando publicado
  oficialmente (ex.: `0.5` = 50% off). Omitir quando o provedor não publica esse desconto.
- `promoUntil` (opcional, `AAAA-MM-DD`): último dia de um preço promocional. `npm test` falha depois
  dessa data, para que a promoção não expire em silêncio.
- `note`: observação curta (contexto longo, cache, preço promocional etc.).

Ao retirar um modelo, mova o ID para `RETIRED_MODELS` com a data e o motivo, para que a API e o
MCP expliquem o erro a quem ainda o usa.

Depois de uma revisão manual (inclusive as disparadas pela Issue automática), atualize
`PRICING_META.updatedAt`, rode `npm run check` e finalize com `npm run accept:drift` para
registrar a nova baseline. Fontes oficiais usadas na última
atualização (02/01/2027):

- Anthropic (Claude): https://platform.claude.com/docs/en/about-claude/pricing
- OpenAI: https://developers.openai.com/api/docs/pricing
- Google Gemini: https://aistudio.google.com/docs/pricing
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing/
- xAI Grok: https://docs.grok.com/developers/pricing
- Mistral: https://docs.mistral.ai/inference/pricing
- Moonshot AI (Kimi): https://platform.kimi.ai/docs/pricing/chat
- Z.ai (GLM): https://docs.z.ai/guides/overview/pricing
- Qwen: https://www.alibabacloud.com/help/en/model-studio/model-pricing
- MiniMax: https://platform.minimax.io/docs/pricing/overview.md
- Cohere: https://cohere.com/pricing
- Perplexity: https://docs.perplexity.ai/docs/agent-api/models.md
- Tencent Hy: https://www.tencentcloud.com/document/product/1300/78937
- TypeSafe AI (Jev): https://typesafe.ai/pricing

Relatório da última conferência, modelo a modelo: `docs/pricing-review-2027-01-02.md`.

## O que a calculadora **não** modela (por simplicidade)

- **Horário de pico da DeepSeek**: as tarifas de pico e fora de pico aparecem como linhas
  separadas; a troca por horário não é aplicada automaticamente.
- **Cache de prompt na comparação geral**: a aba “Comparar consumo” continua usando preço
  cheio. A aba “Contexto & Custo” modela cache para OpenAI, Anthropic e Google como cenário
  pré-chamada; armazenamento por hora e descontos contratuais continuam fora do total.
- **Preços por contexto longo**: a aba de contexto aplica as faixas publicadas aos modelos
  OpenAI, Claude Haiku 5.5 e Gemini 3.1 Pro. A comparação geral e os demais provedores continuam usando
  o preço-base.
- **Diferenças de tokenização**: o mesmo texto pode gerar quantidades diferentes de tokens em
  modelos distintos. A comparação assume o mesmo volume informado em todos os modelos e deve
  ser lida como estimativa. Modelar isso exigiria embutir o tokenizador de cada provedor no
  site ou chamar a API de contagem de tokens de cada um — nesse ponto deixa de ser um site
  estático simples.

O desconto de **Batch API já é modelado** (ver "Funcionalidades" acima) — era a única dessas
limitações barata o suficiente pra valer a pena implementar sem custo de manutenção contínuo.
