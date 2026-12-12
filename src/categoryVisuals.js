// src/categoryVisuals.js — Cohesive Warm Copper, Bronze & Obsidian Palette (Reference 3)

const RULES = [
  { match: /elektronik|komputer|laptop|gadget|it|listrik|kabel|aksesoris/i, kind: 'electronics' },
  { match: /kebersihan|bersih|clean|tisu|sabun|sanitasi/i, kind: 'cleaning' },
  { match: /kemasan|packing|kardus|lakban|box|logistik|kirim/i, kind: 'packaging' },
  { match: /gudang|keselamatan|safety|alat kerja|perkakas|teknik/i, kind: 'warehouse' },
  { match: /konsumsi|pantry|kopi|makan|minum|dapur|snack/i, kind: 'pantry' },
  { match: /tulis|atk|kertas|buku|pena|spidol|kantor/i, kind: 'stationery' },
]

const FALLBACK_KINDS = ['packaging', 'electronics', 'warehouse', 'stationery', 'cleaning', 'pantry']

export const THEME_PALETTE = [
  { hex: '#C86D44', grad: 'linear-gradient(135deg, #E59F75 0%, #B25A33 100%)', label: 'Warm Copper' },
  { hex: '#D9885B', grad: 'linear-gradient(135deg, #F0B68F 0%, #C86D44 100%)', label: 'Soft Terracotta' },
  { hex: '#B46238', grad: 'linear-gradient(135deg, #D9885B 0%, #8C4724 100%)', label: 'Burnished Bronze' },
  { hex: '#272B36', grad: 'linear-gradient(135deg, #3A4050 0%, #161920 100%)', label: 'Obsidian Slate' },
  { hex: '#525866', grad: 'linear-gradient(135deg, #6B7280 0%, #374151 100%)', label: 'Graphite Steel' },
  { hex: '#78716C', grad: 'linear-gradient(135deg, #9A928C 0%, #57534E 100%)', label: 'Warm Stone' },
]

export function getCategoryKind(category) {
  if (!category) return 'packaging'
  const text = `${category.name || ''} ${category.desc || ''}`
  for (const r of RULES) {
    if (r.match.test(text)) return r.kind
  }
  const seed = String(category.id || category.name || '').split('').reduce((s, ch) => s + ch.charCodeAt(0), 0)
  return FALLBACK_KINDS[seed % FALLBACK_KINDS.length]
}

export function getCategoryTone(category, indexHint = 0) {
  const kind = getCategoryKind(category)
  const map = {
    packaging: { accent: '#C86D44', grad: 'linear-gradient(135deg, #E59F75 0%, #B25A33 100%)', bar: 'linear-gradient(90deg, #C86D44, #EBA97F)' },
    electronics: { accent: '#D9885B', grad: 'linear-gradient(135deg, #272B36 0%, #111318 100%)', bar: 'linear-gradient(90deg, #B46238, #E59F75)' },
    warehouse: { accent: '#B46238', grad: 'linear-gradient(135deg, #323746 0%, #161920 100%)', bar: 'linear-gradient(90deg, #A35B39, #D9885B)' },
    stationery: { accent: '#78716C', grad: 'linear-gradient(135deg, #434959 0%, #1D212B 100%)', bar: 'linear-gradient(90deg, #6B7280, #9CA3AF)' },
    cleaning: { accent: '#525866', grad: 'linear-gradient(135deg, #525866 0%, #262A34 100%)', bar: 'linear-gradient(90deg, #57534E, #8C8580)' },
    pantry: { accent: '#9A5B3A', grad: 'linear-gradient(135deg, #3F3733 0%, #1C1917 100%)', bar: 'linear-gradient(90deg, #8D5538, #C88A65)' },
  }
  return map[kind] || THEME_PALETTE[indexHint % THEME_PALETTE.length]
}
