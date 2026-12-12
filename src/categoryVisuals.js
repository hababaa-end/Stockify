// src/categoryVisuals.js — Muted Warm-World Category Dots & Single-Set Lucide Mapping

const RULES = [
  { match: /elektronik|komputer|laptop|gadget|it|listrik|kabel|aksesoris/i, icon: 'monitor', dot: '#6b7280' },
  { match: /kebersihan|bersih|clean|tisu|sabun|sanitasi/i, icon: 'sparkles', dot: '#57736a' },
  { match: /kemasan|packing|kardus|lakban|box|logistik|kirim/i, icon: 'package', dot: '#b85a30' },
  { match: /gudang|keselamatan|safety|alat kerja|perkakas|teknik/i, icon: 'hardHat', dot: '#8a6d4b' },
  { match: /konsumsi|pantry|kopi|makan|minum|dapur|snack/i, icon: 'coffee', dot: '#7c5c49' },
  { match: /tulis|atk|kertas|buku|pena|spidol|kantor/i, icon: 'penTool', dot: '#626875' },
]

export const THEME_PALETTE = [
  { hex: '#b85a30', label: 'Terakota' },
  { hex: '#8a6d4b', label: 'Kraft' },
  { hex: '#7c5c49', label: 'Tembaga tua' },
  { hex: '#57736a', label: 'Sage' },
  { hex: '#626875', label: 'Batu abu' },
  { hex: '#5e554a', label: 'Arang hangat' },
]

export function getCategoryIconName(category) {
  if (!category) return 'package'
  const text = `${category.name || ''} ${category.desc || ''}`
  for (const r of RULES) {
    if (r.match.test(text)) return r.icon
  }
  return 'package'
}

export function getCategoryDotColor(category) {
  if (!category) return 'var(--muted)'
  const text = `${category.name || ''} ${category.desc || ''}`
  for (const r of RULES) {
    if (r.match.test(text)) return r.dot
  }
  return '#8a6d4b'
}
