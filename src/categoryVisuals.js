// src/categoryVisuals.js — Cohesive Editorial Monochrome + Warm Logistics Orange Palette

const RULES = [
  { match: /elektronik|komputer|laptop|gadget|it|listrik|kabel|aksesoris/i, kind: 'electronics' },
  { match: /tulis|atk|kertas|kantor|buku|pena|spidol/i, kind: 'stationery' },
  { match: /kemasan|packing|kardus|lakban|box|logistik|kirim/i, kind: 'packaging' },
  { match: /kebersihan|bersih|clean|tisu|sabun|sanitasi/i, kind: 'cleaning' },
  { match: /gudang|keselamatan|safety|alat kerja|perkakas|teknik/i, kind: 'warehouse' },
  { match: /konsumsi|pantry|kopi|makan|minum|dapur|snack/i, kind: 'pantry' },
]

const FALLBACK_KINDS = ['packaging', 'electronics', 'warehouse', 'stationery', 'cleaning', 'pantry']

// Refined warm-neutral & obsidian-orange gradient spectrum (zero rainbow clutter!)
export const THEME_PALETTE = [
  { hex: '#FF5A1F', grad: 'linear-gradient(135deg, #FF7340 0%, #E0440D 100%)', label: 'Safety Orange' },
  { hex: '#EA7A2E', grad: 'linear-gradient(135deg, #F59449 0%, #C85A17 100%)', label: 'Burnt Amber' },
  { hex: '#D97706', grad: 'linear-gradient(135deg, #F59E0B 0%, #B45309 100%)', label: 'Warm Copper' },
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

// Returns cohesive obsidian/orange tonal styling regardless of legacy rainbow hexes in DB
export function getCategoryTone(category, indexHint = 0) {
  const kind = getCategoryKind(category)
  const map = {
    packaging: { accent: '#FF5A1F', grad: 'linear-gradient(135deg, #FF7442 0%, #DF430C 100%)', bar: 'linear-gradient(90deg, #FF7442, #FF5A1F)' },
    electronics: { accent: '#F97316', grad: 'linear-gradient(135deg, #272B36 0%, #111318 100%)', bar: 'linear-gradient(90deg, #FF8A5C, #EA580C)' },
    warehouse: { accent: '#EA580C', grad: 'linear-gradient(135deg, #323746 0%, #161920 100%)', bar: 'linear-gradient(90deg, #FB923C, #D97706)' },
    stationery: { accent: '#D97706', grad: 'linear-gradient(135deg, #434959 0%, #1D212B 100%)', bar: 'linear-gradient(90deg, #94A3B8, #475569)' },
    cleaning: { accent: '#64748B', grad: 'linear-gradient(135deg, #525866 0%, #262A34 100%)', bar: 'linear-gradient(90deg, #78716C, #44403C)' },
    pantry: { accent: '#B45309', grad: 'linear-gradient(135deg, #3F3733 0%, #1C1917 100%)', bar: 'linear-gradient(90deg, #F59E0B, #B45309)' },
  }
  return map[kind] || THEME_PALETTE[indexHint % THEME_PALETTE.length]
}
