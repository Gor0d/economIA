# Textos de divulgação

Números conferidos em 02/01/2027. Se a tabela mudar, refaça a conta antes de publicar.

## LinkedIn

Quanto custa rodar a mesma carga em modelos de IA diferentes?

Peguei um consumo de 382 milhões de tokens e comparei. No Tencent Hy4.1 flash dá cerca de US$ 51. No GPT-5.5 Pro, US$ 28.650. GPT-6.2 Sol e Claude Sonnet 5.6 empatam em cerca de US$ 1.681.

Isso não diz qual modelo é melhor. Diz quanto cada um custaria com o mesmo volume. Qualidade você precisa testar na sua tarefa.

Fiz o EconomIA para essa conta. São 72 modelos de 14 provedores, com valores em dólar e em real. Também dá para simular Batch API e estimar quanto uma conversa longa custa com cache.

É grátis e não pede cadastro. O texto que você cola na aba de contexto fica no seu navegador.

Revisei os preços em 2 de janeiro nas páginas oficiais, e o link de cada fonte está no site. Mesmo assim, confira com o provedor antes de fechar orçamento, porque preço de IA muda rápido.

https://economia-calculadora.vercel.app/

Qual modelo você usa hoje, e como acompanha esse custo?

## Versão curta (X, WhatsApp, comunidades)

Fiz uma calculadora grátis para comparar o custo de APIs de IA. São 72 modelos de 14 provedores, em dólar e em real, sem cadastro. Preços revisados em 02/01/2027 nas páginas oficiais. É estimativa, não fatura: https://economia-calculadora.vercel.app/

## Primeiro comentário (opcional)

O código é público: https://github.com/Gor0d/economIA. Também tem API e MCP para consultar os preços direto do seu agente. Se achar um preço errado, abre uma issue com o link da fonte.

## Imagem

- Arquivo: `assets/social/og-image.png`
- Texto alternativo: "Banner do EconomIA, calculadora gratuita para comparar custos de tokens entre modelos de inteligência artificial."

## De onde saem os números

Preset do site: 267,4 milhões de tokens de entrada e 114,6 milhões de saída, preço padrão, sem cache e sem Batch.

| Modelo | Custo |
| --- | --- |
| Tencent Hy4.1 flash | US$ 50,92 |
| GPT-6.2 Sol e Claude Sonnet 5.6 | US$ 1.680,80 |
| GPT-5.5 Pro | US$ 28.650,00 |

O primeiro lugar no ranking do site é o Jev, com US$ 11,23. Ele ficou fora do texto porque é um modelo de decisão estruturada e não conversa, então não seria uma comparação justa. O cálculo também ignora as faixas de contexto longo, que encarecem prompts muito grandes em alguns modelos.

Não diga "código aberto": o repositório é público, mas não tem arquivo de licença.
