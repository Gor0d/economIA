# Conferência de preços de 02/01/2027

Os 72 modelos de 14 provedores foram conferidos nas páginas oficiais em 02/01/2027. Dos 58 modelos que estavam na tabela, 32 foram confirmados sem mudança, 12 tiveram preço ou Batch corrigido e 14 saíram. Outros 28 entraram.

Desses 72, 71 são modelos de conversa. O Jev não conversa, fica em categoria própria e não entra no menor custo.

Todos os valores são em US$ por 1 milhão de tokens, no preço padrão da faixa-base de contexto, sem cache.

## Como foi feito

1. Cada página oficial foi baixada e lida modelo a modelo: preço, unidade, faixa de contexto, Batch, promoção e situação do modelo.
2. Depois, um script buscou as 14 fontes de novo e confirmou que cada preço da tabela aparece na página do provedor. Essa segunda etapa só prova que o número está na página; a ligação entre número e modelo vem da leitura da etapa 1.
3. O alerta de mudança (`npm run accept:drift`) só foi aceito depois das duas etapas.

Nenhuma API paga foi chamada. Os preços não foram comparados com uma fatura real.

## Modelos

### Anthropic

Fonte: https://platform.claude.com/docs/en/about-claude/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Claude Fable 5.2 | `claude-fable-5-2` | 8 / 40 | 50% | Novo |
| Claude Fable 5.1 | `claude-fable-5.1` | 10 / 50 | 50% | Confirmado |
| Claude Opus 5.6 | `claude-opus-5-6` | 4 / 20 | 50% | Novo |
| Claude Opus 5.5 | `claude-opus-5-5` | 4 / 20 | 50% | Confirmado |
| Claude Opus 5 | `claude-opus-5` | 5 / 25 | 50% | Confirmado |
| Claude Sonnet 5.6 | `claude-sonnet-5-6` | 2 / 10 | 50% | Novo |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | 2 / 10 | 50% | Novo |
| Claude Sonnet 5 | `claude-sonnet-5` | 2 / 10 | 50% | Confirmado |
| Claude Haiku 5.5 | `claude-haiku-5-5` | 0,1 / 0,5 | 50% | Novo |
| Claude Haiku 4.5 | `claude-haiku-4-5` | 1 / 5 | 50% | Confirmado |
| Claude Opus 4.6 (legado) | `claude-opus-4-6` | 5 / 25 | 50% | Confirmado |
| Claude Sonnet 4.6 (legado) | `claude-sonnet-4-6` | 3 / 15 | 50% | Confirmado |

O Sonnet 5 segue em 2 / 10, agora como preço permanente. O Haiku 5.5 cobra 0,50 / 2,50 acima de 100 mil tokens. Claude Mythos ficou fora por ter acesso restrito. Opus 4.5, 4.7 e 4.8 e Fable 5 existem na página, mas não foram incluídos.

### OpenAI

Fonte: https://developers.openai.com/api/docs/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| GPT-6.3 Astra | `gpt-6.3-astra` | 8 / 40 | 50% | Novo |
| GPT-6.2 Astra | `gpt-6.2-astra` | 8 / 40 | 50% | Novo |
| GPT-6 Astra | `gpt-6-astra` | 10 / 50 | 50% | Confirmado |
| GPT-6.2 Sol | `gpt-6.2-sol` | 2 / 10 | 50% | Novo |
| GPT-6.1 Sol | `gpt-6.1-sol` | 2 / 10 | 50% | Novo |
| GPT-6 Sol | `gpt-6-sol` | 2 / 10 | 50% | Confirmado |
| GPT-6.1 Terra | `gpt-6.1-terra` | 1 / 5 | 50% | Novo |
| GPT-6 Luna | `gpt-6-luna` | 0,1 / 0,5 | 50% | Confirmado |
| GPT-5.6 Sol | `gpt-5.6-sol` | 5 / 30 | 50% | Corrigido: preço era 4 / 20 |
| GPT-5.6 Terra | `gpt-5.6-terra` | 2 / 12 | 50% | Confirmado |
| GPT-5.6 Luna | `gpt-5.6-luna` | 0,2 / 1,2 | 50% | Confirmado |
| GPT-5.5 | `gpt-5.5` | 5 / 30 | 50% | Confirmado |
| GPT-5.5 Pro | `gpt-5.5-pro` | 30 / 180 | 50% | Confirmado |

A promoção do GPT-5.6 Sol terminou e o preço voltou de 4 / 20 para 5 / 30. Prompts acima de 272 mil tokens têm outra faixa.

### Google

Fonte: https://aistudio.google.com/docs/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Gemini Carbon | `gemini-4-carbon` | 4 / 20 | 50% | Novo |
| Gemini Neon | `gemini-4-neon` | 3 / 15 | 50% | Novo |
| Gemini Helium | `gemini-helium` | 1,5 / 7,5 | 50% | Novo |
| Gemini Hydrogen | `gemini-4-hydrogen` | 1,5 / 7,5 | 50% | Novo |
| Gemini 3.8 Flash | `gemini-3.8-flash` | 1,5 / 7,5 | 50% | Corrigido: preço era 0,75 / 3,75 |
| Gemini 3.6 Flash | `gemini-3.6-flash` | 1,5 / 7,5 | 50% | Corrigido: preço era 0,75 / 3,75 |
| Gemini 3.5 Flash-Lite | `gemini-3.5-flash-lite` | 0,3 / 2,5 | 50% | Confirmado |
| Gemini 3.1 Pro Preview | `gemini-3.1-pro` | 2 / 12 | 50% | Confirmado |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | 0,25 / 1,5 | 50% | Confirmado |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | 0,1 / 0,4 | 50% | Confirmado |

O preço promocional do 3.8 Flash e do 3.6 Flash terminou em 31/12/2026. A nota antiga dizia que o 2.5 Flash-Lite estava aposentado; não está, mas só atende quem já usava o Gemini 2.5. O 3.1 Flash-Lite tem desligamento previsto para 07/05/2027.

### DeepSeek

Fonte: https://api-docs.deepseek.com/quick_start/pricing/

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| DeepSeek V4.1 Flash · fora do pico | `deepseek-v4-flash` | 0,15 / 0,6 | não | Confirmado |
| DeepSeek V4.1 Flash · pico | `deepseek-v4-1-flash-peak` | 0,3 / 1,2 | não | Confirmado |
| DeepSeek V4 Pro · fora do pico | `deepseek-v4-pro` | 0,66 / 1,98 | não | Confirmado |
| DeepSeek V4 Pro · pico | `deepseek-v4-pro-peak` | 1,32 / 3,96 | não | Confirmado |

Os feriados chineses também contam como fora do pico. O nome oficial do Flash passou a ser `deepseek-flash`; o ID antigo segue aceito.

### xAI

Fonte: https://docs.grok.com/developers/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Grok 4.7 | `grok-4.7` | 2 / 6 | 20% | Corrigido: Batch era não |
| Grok 4.6 | `grok-4.6` | 2 / 6 | 20% | Corrigido: Batch era não |
| Grok 4.5 | `grok-4.5` | 2 / 6 | 20% | Corrigido: Batch era não |
| Grok 4.3 | `grok-4.3` | 1,25 / 2,5 | 20% | Corrigido: Batch era não |

O Batch de 20% foi incluído. Grok 5 beta ficou fora porque só atende equipes enterprise selecionadas.

### Mistral

Fonte: https://docs.mistral.ai/inference/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Mistral Large 4 | `mistral-large-4` | 0,7 / 2,1 | 50% | Novo |
| Mistral 5 Flash (preview) | `mistral-5-flash` | 0,21 / 0,6 | 50% | Novo |
| Mistral 5 Nano (preview) | `mistral-5-nano` | 0,105 / 0,3 | 50% | Novo |
| Mistral Small 4 | `mistral-small-4` | 0,15 / 0,6 | 50% | Corrigido: Batch era não |

O Batch de 50% é documentado e os quatro modelos aceitam batching. Flash e Nano são preview público.

### Moonshot AI

Fonte: https://platform.kimi.ai/docs/pricing/chat

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Kimi K3.1 Pro | `kimi-k3.1-pro` | 2 / 10 | 40% | Novo |
| Kimi K3.1 Pro · High-speed | `kimi-k3.1-pro-highspeed` | 4 / 20 | não | Novo |
| Kimi K3.2 Flash | `kimi-k3.2-flash` | 0,3 / 1,2 | não | Novo |
| Kimi K3 | `kimi-k3` | 3 / 15 | 40% | Corrigido: Batch era não |

O Batch custa 60% do preço padrão, só em K3.1 Pro e K3.

### Z.ai

Fonte: https://docs.z.ai/guides/overview/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| GLM-5.4 | `glm-5.4` | 1,4 / 4,4 | não | Novo |
| GLM-5.3 | `glm-5.3` | 1,4 / 4,4 | não | Confirmado |
| GLM-5.3 Flash | `glm-5.3-flash` | 0,15 / 0,5 | não | Confirmado |
| GLM-5.3 FlashX | `glm-5.3-flashx` | 0,37 / 1,25 | não | Confirmado |
| GLM-5.2 | `glm-5.2` | 1,4 / 4,4 | não | Confirmado |
| GLM-4.6 | `glm-4.6` | 0,6 / 2,2 | não | Confirmado |

Todos os preços anteriores foram confirmados.

### Qwen

Fonte: https://www.alibabacloud.com/help/en/model-studio/model-pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Qwen4 Max | `qwen4-max` | 1,5 / 4,5 | não | Novo |
| Qwen3.8 Max | `qwen3.8-max` | 2 / 6 | 50% | Confirmado |
| Qwen3.8 Flash | `qwen3.8-flash` | 0,15 / 0,47 | não | Corrigido: Batch era 50% |

Preços do endpoint internacional (Singapura). O Batch do 3.8 Flash foi retirado: a documentação de Batch só lista o 3.8 Max em Singapura. A página de preços não marca o 3.8 Max com Batch nessa região, e a documentação de Batch marca; seguimos a segunda.

### MiniMax

Fonte: https://platform.minimax.io/docs/pricing/overview.md

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| MiniMax M4 | `minimax-m4` | 0,8 / 3,1 | não | Novo |
| MiniMax M4 · High-speed | `minimax-m4-highspeed` | 1,6 / 6,2 | não | Novo |
| MiniMax M3.1 Flash | `minimax-m3.1-flash` | 0,15 / 0,6 | não | Novo |
| MiniMax M3 · Standard (legado) | `minimax-m3` | 0,3 / 1,2 | não | Confirmado |
| MiniMax M3 · Priority (legado) | `minimax-m3-priority` | 0,45 / 1,8 | não | Confirmado |

O M3 passou a ser tratado como legado.

### Cohere

Fonte: https://cohere.com/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Command R+ (08-2024) | `cohere-command-r-plus` | 2,5 / 10 | não | Confirmado |
| Command R (08-2024) | `cohere-command-r` | 0,15 / 0,6 | não | Corrigido: preço era 0,5 / 1,5 |

O Command R estava com o preço da versão 03-2024, já descontinuada. Agora usa a 08-2024. Command A+ ficou fora porque as fontes se contradizem: a documentação fala em uso gratuito com limite, e a página de preços mostra 2,50 / 10.

### Perplexity

Fonte: https://docs.perplexity.ai/docs/agent-api/models.md

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Sonar (Agent API) | `perplexity-sonar` | 0,25 / 2,5 | não | Corrigido: preço era 1 / 1 |
| Hydra 1 Flash (Agent API) | `perplexity-hydra-1-flash` | 0,15 / 0,5 | não | Novo |

Os preços são da Agent API. A busca na web custa US$ 2,50 por 1.000 chamadas à parte e não entra na conta.

### Tencent

Fonte: https://www.tencentcloud.com/document/product/1300/78937

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Tencent Hy4 | `tencent-hy4` | 0,417 / 1,2505 | não | Novo |
| Tencent Hy4.1 flash | `tencent-hy4-flash` | 0,07 / 0,281 | não | Novo |

O preço de lista do Hy4 é 0,834 / 2,501. A promoção de 50% vale até 31/03/2027, e o teste `promoUntil` falha depois disso.

### TypeSafe AI

Fonte: https://typesafe.ai/pricing

| Modelo | ID | Entrada / saída | Batch | Resultado |
| --- | --- | --- | --- | --- |
| Jev | `jev` | 0,042 / 0 | não | Confirmado |

A promoção de lançamento de 50% do modelo 1.16 terminou em 31/12/2026. O Jev não mudou. Ele é um modelo de decisão estruturada, com saída gratuita, e por isso não é comparado com modelos de conversa.

## Modelos retirados

Quem chamar a API ou o MCP com um destes IDs em `baselineModelId` passa a receber um erro que informa a retirada e o motivo (`details.code: "model_retired"` na API). Não criamos aliases, porque o substituto tem outro preço ou não foi definido pelo provedor.

| ID | Provedor | Motivo |
| --- | --- | --- |
| `gpt-5`, `gpt-5-nano` | OpenAI | Desligados em 11/12/2026 |
| `gemini-3.7-flash`, `gemini-3.5-flash`, `gemini-2.5-pro`, `gemini-2.5-flash` | Google | Os IDs só redirecionam para outros modelos |
| `grok-build-0.1` | xAI | Encerrado em 19/11/2026 |
| `mistral-medium-3.5`, `mistral-large-3` | Mistral | Descontinuados em 31/10/2026, sem preço publicado; saem do ar em 30/04/2027 |
| `kimi-k2.6`, `kimi-k2.7-code`, `kimi-k2.7-code-highspeed` | Moonshot AI | Fechados a novos usuários, com retirada anunciada para o fim de dezembro de 2026. A página ainda mostra preços; o desligamento efetivo não foi confirmado |
| `perplexity-sonar-pro` | Perplexity | A Chat Completions dos modelos Sonar terminou em 27/09/2026 |
| `tencent-hy4-preview` | Tencent | Substituído pelo Hy4 |

## Faixas de contexto

A tabela acima usa a faixa-base. Nestes modelos, a chamada inteira muda de preço quando o prompt passa do limite:

| Modelos | Limite por chamada | Acima do limite |
| --- | --- | --- |
| Todos os da OpenAI | 272 mil tokens | Entrada 2×, saída 1,5× |
| Claude Haiku 5.5 | 100 mil tokens | Entrada e saída 5× |
| Gemini 3.1 Pro Preview | 200 mil tokens | Entrada 2×, saída 1,5× |
| Grok 4.7, 4.6, 4.5 e 4.3 | a partir de 200 mil tokens | Entrada e saída 2× |
| MiniMax M3 Standard e Priority | 512 mil tokens | Entrada e saída 2× |

O exemplo de 382 milhões de tokens do site soma muitas chamadas. Com todas acima do limite, GPT-6.2 Sol sairia de US$ 1.680,80 para US$ 2.788,60 e GPT-5.5 Pro de US$ 28.650 para US$ 46.986. Claude Sonnet 5.6 e Tencent Hy4.1 flash não têm segunda faixa e não mudam.

## Próximas datas

| Data | O que acontece |
| --- | --- |
| 12/01/2027 | Gravação de cache do Gemini 4 passa a custar 1,25× a entrada. Ainda não está na tabela de contexto |
| 16/02/2027 | Último dia antes de o teste de 45 dias exigir nova conferência |
| 31/03/2027 | Fim da promoção do Tencent Hy4 |
| 07/05/2027 | Desligamento previsto do Gemini 3.1 Flash-Lite |

## Limites

- A comparação geral usa a faixa de preço base. Prompts longos custam mais em alguns modelos, e a nota de cada um informa.
- O monitor diário compara os números da página, não o significado deles. Se dois modelos trocarem de preço entre si, ele não percebe.
- Impostos, descontos negociados, camadas gratuitas e preços em nuvens de terceiros ficam fora.
