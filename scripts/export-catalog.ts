// Exporta el catálogo a CSV para el análisis (node scripts/export-catalog.ts)
import { writeFileSync } from 'node:fs'
import { CATALOG } from '../src/data/catalog.ts'

const MOODS = ['corto', 'historia', 'relajado', 'coop', 'competitivo', 'reto']
const esc = (s: string) => (/[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
const head = ['title', 'appid', 'genre', 'main_h', 'completionist_h', 'endless', ...MOODS.map((m) => `tag_${m}`)]
const lines = CATALOG.map((c) =>
  [esc(c.title), c.appid ?? '', c.genre, c.main, c.complete, c.endless ? 1 : 0, ...MOODS.map((m) => (c.tags.includes(m as never) ? 1 : 0))].join(','),
)
writeFileSync('analysis/catalog.csv', [head.join(','), ...lines].join('\n') + '\n')
console.log(`catalog.csv: ${CATALOG.length} filas`)
