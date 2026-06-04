function normalizeOptionValues(values) {
  if (!Array.isArray(values)) return [];
  const seen = new Set();
  const normalized = [];
  for (const value of values) {
    const cleaned = String(value || '').trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.push(cleaned);
  }
  return normalized;
}

function generateVariants(colors = [], sizes = []) {
  const normalizedColors = normalizeOptionValues(colors);
  const normalizedSizes = normalizeOptionValues(sizes);
  const finalColors = normalizedColors.length > 0 ? normalizedColors : ['Default'];
  const finalSizes = normalizedSizes.length > 0 ? normalizedSizes : ['Default'];

  const variants = [];
  for (const color of finalColors) {
    for (const size of finalSizes) {
      variants.push({ color, size, stock: 0 });
    }
  }
  return variants;
}

module.exports = {
  normalizeOptionValues,
  generateVariants,
};
