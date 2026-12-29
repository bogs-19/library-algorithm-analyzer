export const sizes = [100, 1000, 5000, 10000]
export const groups = ['Pengurutan', 'Pencarian']
export const scenarios = [
  ['Random', 'Ascending', 'Descending'],
  ['Awal', 'Tengah', 'Akhir', 'Tidak ditemukan'],
]
export const algorithms = [
  ['Insertion Sort', 'Shell Sort'],
  ['Fibonacci Search', 'Interpolation Search'],
]
export const fmt = (n) => n.toLocaleString('id-ID')
export const historyKey = 'algolib.experiments.v2'

export function readHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(historyKey) || '[]')
    return stored.filter(
      (item) =>
        item.datasets?.length &&
        item.rows?.length === item.datasets.length * 14,
    )
  } catch {
    return []
  }
}

export async function benchmark(limit, target) {
  const query = new URLSearchParams({ limit })
  if (target !== undefined) query.set('target', target)
  const response = await fetch('/api/analyses?' + query, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw new Error('Analisis gagal')
  const result = await response.json()
  const expected =
    target === undefined ? sizes.filter((n) => n <= limit).length * 14 : 2
  if (
    result.rows?.length !== expected ||
    result.runs < 5 ||
    result.rows.at(-1).size !== limit
  )
    throw new Error('Respons tidak valid')
  return { ...result, label: new Date().toLocaleString('id-ID') }
}

export function exportCsv({ rows, runs }) {
  const headings = [
    'Algoritma',
    'Kategori',
    'Ukuran',
    'Kondisi atau posisi',
    'Target',
    'Indeks (mulai 0)',
    'Rata-rata waktu (ns)',
    'Perbandingan',
    'Pengulangan',
    ...Array.from({ length: runs }, (_, i) => 'Uji ' + (i + 1) + ' (ns)'),
  ]
  const values = rows.map((r) => [
    r.algorithm,
    groups[r.target === null ? 0 : 1],
    r.size,
    r.scenario,
    r.target,
    r.index,
    String(r.ns).replace('.', ','),
    r.comparisons,
    runs,
    ...r.samples,
  ])
  return (
    '\uFEFF' + [headings, ...values].map((row) => row.join(';')).join('\r\n')
  )
}
