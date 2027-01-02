---
name: compare-ai-prices
description: Compare preços de APIs de modelos de IA quando o usuário informar consumo de tokens ou perguntar qual opção custa menos.
---

# Comparar preços de IA

Use `compare_ai_model_prices` para comparações de custo. Se o usuário fornecer apenas o total de tokens, pergunte ou declare claramente a hipótese de divisão entre entrada e saída. Use `list_ai_models` para descobrir IDs válidos.

Sempre informe que os valores são estimativas em USD, a data de revisão retornada pela ferramenta e as limitações relevantes. `results` e `cheapest` só trazem modelos de conversa. Os itens de `nonConversational` não conversam: não os sugira como alternativa mais barata. Os custos usam a faixa-base de contexto; se as chamadas do usuário forem longas, avise que alguns modelos cobram mais (campo `note`). Não trate modelos com capacidades diferentes como equivalentes em qualidade. Não invente preços nem substitua a ferramenta por valores lembrados.
