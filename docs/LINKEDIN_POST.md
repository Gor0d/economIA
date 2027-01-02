# Textos de divulgação

Números conferidos em 02/01/2027. Se a tabela mudar, refaça a conta antes de publicar.

## LinkedIn

Quanto custa rodar a mesma carga em modelos de IA diferentes?

Peguei um consumo de 382 milhões de tokens, em chamadas de tamanho comum, e comparei. No Tencent Hy4.1 flash dá cerca de US$ 51. No GPT-5.5 Pro, US$ 28.650. GPT-6.2 Sol e Claude Sonnet 5.6 empatam em cerca de US$ 1.681.

O tamanho da chamada muda a conta. Se todas passarem de 272 mil tokens de entrada, o GPT-6.2 Sol vai para cerca de US$ 2.789 e o Sonnet 5.6 continua igual.

Isso não diz qual modelo é melhor. Diz quanto cada um custaria com o mesmo volume. Qualidade você precisa testar na sua tarefa.

Fiz o EconomIA para essa conta. São 72 modelos de 14 provedores, com valores em dólar e em real. Também dá para simular Batch API e estimar quanto uma conversa longa custa com cache.

É grátis e não pede cadastro. O texto que você cola na aba de contexto fica no seu navegador.

Revisei os preços em 2 de janeiro nas páginas oficiais, e o link de cada fonte está no site. Mesmo assim, confira com o provedor antes de fechar orçamento, porque preço de IA muda rápido.

https://economia-calculadora.vercel.app/

Qual modelo você usa hoje, e como acompanha esse custo?

## Versão curta (X, WhatsApp, comunidades)

Fiz uma calculadora grátis para comparar o custo de APIs de IA. São 72 modelos de 14 provedores, em dólar e em real, sem cadastro. Preços revisados em 02/01/2027 nas páginas oficiais. É estimativa, não fatura: https://economia-calculadora.vercel.app/

## Criativo comercial

Imagem: `assets/social/criativo-custo-ia.png` (1080x1350).

> Quanto a sua IA custaria em outro modelo?
>
> Informe os tokens que você usou e compare o mesmo consumo em 71 modelos de conversa, em dólar ou em real. Os preços vêm das páginas oficiais e foram revisados em 02/01/2027.
>
> É uma estimativa, e custo não mede qualidade. Ajuda a decidir quais modelos vale a pena testar.
>
> Calcule grátis, sem cadastro: https://economia-calculadora.vercel.app/

Texto alternativo: "Custo estimado do mesmo consumo de 382 milhões de tokens: Tencent Hy4.1 flash US$ 51, Gemini 3.8 Flash US$ 1.261, Claude Sonnet 5.6 e GPT-6.2 Sol US$ 1.681, GPT-5.5 Pro US$ 28.650."

## Primeiro comentário (opcional)

O código é público: https://github.com/Gor0d/economIA. Também tem API e MCP para consultar os preços direto do seu agente. Se achar um preço errado, abre uma issue com o link da fonte.

## Imagem do link

- Arquivo: `assets/social/og-image.png`
- Texto alternativo: "Banner do EconomIA, calculadora gratuita para comparar custos de tokens entre modelos de inteligência artificial."

## De onde saem os números

Preset do site: 267,4 milhões de tokens de entrada e 114,6 milhões de saída, preço padrão, sem cache e sem Batch.

| Modelo | Faixa-base | Todas as chamadas acima do limite |
| --- | --- | --- |
| Tencent Hy4.1 flash | US$ 50,92 | US$ 50,92 (sem segunda faixa) |
| Gemini 3.8 Flash | US$ 1.260,60 | US$ 1.260,60 (sem segunda faixa) |
| Claude Sonnet 5.6 | US$ 1.680,80 | US$ 1.680,80 (sem segunda faixa) |
| GPT-6.2 Sol | US$ 1.680,80 | US$ 2.788,60 |
| GPT-5.5 Pro | US$ 28.650,00 | US$ 46.986,00 |

As imagens são geradas de `docs/social/*.html`. Se um preço mudar, atualize o HTML e exporte de novo.

O site mostra a faixa-base. Os testes do projeto refazem essas contas a partir da tabela de preços.

O Jev não entra na comparação: é um modelo de decisão estruturada, não conversa e fica em categoria própria no site. O catálogo tem 72 modelos, 71 deles de conversa.

Não diga "código aberto": o repositório é público, mas não tem arquivo de licença.
