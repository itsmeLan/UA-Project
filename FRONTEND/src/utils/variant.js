export function normalizeOptionValues(values = []) {
  if (!Array.isArray(values)) return []
  const seen = new Set()
  const normalized = []

  for (const value of values) {
    const cleaned = String(value || '').trim()
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    normalized.push(cleaned)
  }

  return normalized
}

export function generateVariants(colors = [], sizes = []) {
  const normalizedColors = normalizeOptionValues(colors)
  const normalizedSizes = normalizeOptionValues(sizes)
  const finalColors = normalizedColors.length > 0 ? normalizedColors : ['Default']
  const finalSizes = normalizedSizes.length > 0 ? normalizedSizes : ['Default']
  const combinations = []

  for (const color of finalColors) {
    for (const size of finalSizes) {
      combinations.push({
        color,
        size,
        stock: 0,
        price: '',
        sku: '',
      })
    }
  }

  return combinations
}
