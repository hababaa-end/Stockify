// src/categoryVisuals.js — Pemetaan ikon spesifik untuk setiap kategori & jenis barang

const RULES = [
  { match: /elektronik|komputer|laptop|gadget|it|listrik|kabel|aksesoris/i, icon: 'monitor' },
  { match: /tulis|atk|kertas|kantor|buku|pena|spidol/i, icon: 'penTool' },
  { match: /kemasan|packing|kardus|lakban|box|logistik|kirim/i, icon: 'package' },
  { match: /kebersihan|bersih|clean|tisu|sabun|sanitasi/i, icon: 'sparkles' },
  { match: /gudang|keselamatan|safety|alat kerja|perkakas|teknik/i, icon: 'hardHat' },
  { match: /konsumsi|pantry|kopi|makan|minum|dapur|snack/i, icon: 'coffee' },
  { match: /mesin|hardware|peralatan|tool/i, icon: 'wrench' },
  { match: /pengiriman|armada|ekspedisi|fleet/i, icon: 'truck' },
]

const FALLBACKS = ['package', 'layers', 'cpu', 'wrench', 'warehouse', 'tag']

export function getCategoryIcon(category) {
  if (!category) return 'box'
  const text = `${category.name || ''} ${category.desc || ''}`
  for (const r of RULES) {
    if (r.match.test(text)) return r.icon
  }
  const seed = String(category.id || category.name || '').split('').reduce((s, ch) => s + ch.charCodeAt(0), 0)
  return FALLBACKS[seed % FALLBACKS.length]
}

export function getCategoryColor(category) {
  return category?.color || '#FF5A1F'
}
