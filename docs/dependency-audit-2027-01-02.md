# Dependências do MCP: auditoria de 02/01/2027

`npm audit` apontava 5 pacotes vulneráveis, 3 com severidade alta e 2 moderada. Todos servem só a `api/mcp.mjs`. O site estático e as rotas `/api/models` e `/api/compare` não usam dependências.

## Atualização

Versões escolhidas à mão, sem `npm audit fix`. São as menores que zeram a auditoria.

| Pacote | Uso | Antes | Depois | Por que esta versão |
| --- | --- | --- | --- | --- |
| `@modelcontextprotocol/server` | direto | 2.0.0 | 2.4.0 | A correção está na 2.3.0; a 2.4.0 é exigida por `node` 2.1.2 |
| `@modelcontextprotocol/node` | direto | 2.0.0 | 2.1.2 | A correção própria está na 2.1.0; a 2.1.2 é a primeira que aceita `@hono/node-server` 2.x |
| `zod` | direto | 4.6.4 | 4.6.6 | Primeira versão corrigida |
| `@hono/node-server` | indireto | 1.19.17 | 2.1.6 | O aviso do `serveStatic` não tem correção na linha 1.x; o da barra invertida exige 2.1.6 na linha 2.x |
| `hono` | indireto | 4.13.5 | 4.13.26 | Primeira versão fora de todos os avisos |

`@modelcontextprotocol/core` acompanha o `server` (2.0.0 para 2.4.0). Todos aceitam Node 20 ou superior, como o projeto.

## O que nos atingia

| Aviso | Severidade | Situação no EconomIA |
| --- | --- | --- |
| [GHSA-f897-62hf-6gxq](https://github.com/advisories/GHSA-f897-62hf-6gxq): corpo e lote sem limite | Alta | **Parcial.** O handler já recusava corpo acima de 64 KiB, mas aceitava lotes longos. Reproduzido com 101 mensagens; agora retorna 400 |
| [GHSA-46jr-4wx8-v453](https://github.com/advisories/GHSA-46jr-4wx8-v453): memória esgotada na validação | Alta | **Parcial.** O limite de 64 KiB reduzia o impacto. Reproduzido com 500 argumentos extras aceitos. Só atualizar não resolve: foi preciso definir `maxToolInputElements` |
| [GHSA-jm63-cq47-j5jp](https://github.com/advisories/GHSA-jm63-cq47-j5jp): resposta entregue a outro cliente | Alta | Não atingia: servidor e transporte já são criados a cada requisição |
| [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5): memória esgotada no Zod | Alta | Não atingia: nenhuma entrada usa lista |
| [GHSA-rvq5-wwqv-78pq](https://github.com/advisories/GHSA-rvq5-wwqv-78pq): token de outro serviço aceito | Moderada | Não atingia: o MCP é público e não usa autenticação |
| [GHSA-rmxm-3fg6-px4f](https://github.com/advisories/GHSA-rmxm-3fg6-px4f) e [GHSA-jpvv-r467-5p4w](https://github.com/advisories/GHSA-jpvv-r467-5p4w): `@hono/node-server` | Moderada | Não atingia: não usamos `serveStatic` nem bloqueio de rota por proxy |
| Avisos do `hono` (JSX, `serveStatic`, `mount`, `csrf`, `validator`, `css`, Lambda) | Moderada e baixa | Não atingia: só o adaptador HTTP é usado |

## Mudança de código

`api/mcp.mjs` passa `{ maxToolInputElements: 20 }` ao `McpServer`. A ferramenta com mais campos tem 6. Chamadas acima do limite recebem `isError: true`.

## Mudança de comportamento

- Lotes JSON-RPC com mais de 100 mensagens recebem 400.
- Chamadas de ferramenta com mais de 20 argumentos recebem erro, mesmo que os extras fossem ignorados antes.

Um lote de até 100 mensagens ainda conta como uma requisição no limite de uso. Isso já era assim e não mudou.

## Testes

`tests/mcp-security.test.mjs` cobre lote, excesso de argumentos, corpo grande, clientes simultâneos com o mesmo `id` e versões mínimas no lockfile. Nas versões antigas, lote, argumentos e versões falham; corpo e clientes simultâneos já passavam.

## Fontes

- Avisos do GitHub nos links acima.
- Notas de versão do SDK: [server 2.3.0](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/%40modelcontextprotocol/server%402.3.0), [server 2.4.0](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/%40modelcontextprotocol/server%402.4.0), [node 2.1.1](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/%40modelcontextprotocol/node%402.1.1) e [node 2.1.2](https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/%40modelcontextprotocol/node%402.1.2).
- Dependências e datas: registro do npm.
