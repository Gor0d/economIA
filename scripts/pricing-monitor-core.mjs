function extractVisibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Só os valores em dólar (ex: "$3.00", "$0.10") — ignora o resto do texto da
// página, que é o que costuma variar sem relação nenhuma com preço.
//
// Algumas páginas (ex: Moonshot AI/Kimi, um app Next.js) não têm "$3.00" como
// texto contíguo no HTML — o preço vem serializado do React em pedaços
// separados, tipo `` `$`,`3.00` `` ou `` `$3.00 / MTok` ``, dentro de um <script>. Casamos esse padrão
// também, direto no HTML bruto (antes de remover as tags).
//
// Tencent e Perplexity publicam tabelas com a moeda só no cabeçalho: a célula
// traz apenas "0.834". Por isso contamos também células (HTML ou Markdown)
// formadas só por um número decimal.
export function extractPriceSignal(html) {
  const visibleText = extractVisibleText(html);
  const plainMatches = visibleText.match(/\$\s?\d[\d,.]*/g) || [];
  const usdMatches = [...visibleText.matchAll(/\bUSD\s+(\d[\d,.]*)/gi)].map((m) => `$${m[1]}`);
  const rscMatches = [...html.matchAll(/`\$(?:`\s*,\s*`)?(\d[\d.,]*)/g)].map((m) => `$${m[1]}`);
  const htmlCells = [...html.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => extractVisibleText(m[1]));
  const markdownCells = html.split("\n").filter((line) => /^[>\s]*\|/.test(line)).flatMap((line) => line.split("|"));
  const cellMatches = [...htmlCells, ...markdownCells]
    .map((cell) => cell.trim())
    .filter((cell) => /^\d+\.\d+$/.test(cell))
    .map((cell) => `$${cell}`);
  // A Cohere serializa parte dos preços como JSON numérico ("inputPrice":0.15).
  const jsonMatches = [...html.matchAll(/(?:input|output)Price\\?":(\d+(?:\.\d+)?)/g)].map((m) => `$${m[1]}`);
  const all = [...plainMatches, ...usdMatches, ...rscMatches, ...cellMatches, ...jsonMatches];
  return [...new Set(all.map((m) => m.replace(/\s+/g, "").replace(/,$/, "").toLowerCase()))].sort();
}

export function reconcileSnapshot(previousEntry, result, { accept = false, checkedAt } = {}) {
  const now = checkedAt || new Date().toISOString();

  if (!previousEntry) {
    return {
      entry: { hash: result.hash, url: result.url, checkedAt: now },
      changed: false,
      newlyDetected: false,
      accepted: false,
    };
  }

  const baselineHash = previousEntry.hash;
  const pendingHash = previousEntry.pendingHash;
  const observedHash = result.hash;

  if (accept) {
    return {
      entry: { hash: observedHash, url: result.url, checkedAt: now },
      changed: false,
      newlyDetected: false,
      accepted: baselineHash !== observedHash || Boolean(pendingHash),
    };
  }

  if (observedHash === baselineHash) {
    return {
      entry: { hash: baselineHash, url: result.url, checkedAt: now },
      changed: false,
      newlyDetected: false,
      accepted: false,
    };
  }

  return {
    entry: {
      hash: baselineHash,
      pendingHash: observedHash,
      url: result.url,
      checkedAt: now,
      changeDetectedAt:
        pendingHash === observedHash && previousEntry.changeDetectedAt
          ? previousEntry.changeDetectedAt
          : now,
    },
    changed: true,
    newlyDetected: pendingHash !== observedHash,
    accepted: false,
  };
}
