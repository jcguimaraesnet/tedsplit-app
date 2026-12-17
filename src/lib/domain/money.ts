const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** 123456 → "R$ 1.234,56" */
export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/** 123456 → "1.234,56", to prefill amount inputs. */
export function centsToInput(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Parses an amount typed the Brazilian way and returns cents.
 * Accepts "1.234,56", "1234,5", "R$ 12" and "12.50" (a dot counts as the
 * decimal separator only when there is no comma and at most two digits follow it).
 * Returns null when the text is not an amount.
 */
export function parseBRL(text: string): number | null {
  let clean = text.replace(/R\$/gi, "").replace(/\s/g, "");
  if (clean === "") return null;

  if (clean.includes(",")) {
    clean = clean.replace(/\./g, "").replace(",", ".");
  } else if (!/^\d+\.\d{1,2}$/.test(clean)) {
    clean = clean.replace(/\./g, "");
  }

  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}
