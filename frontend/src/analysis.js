export const names = [
  'Insertion Sort',
  'Shell Sort',
  'Fibonacci Search',
  'Interpolation Search',
]
const sizes = [100, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000]
export const sample = {
  label: 'Data contoh',
  rows: sizes.map((size, i) => ({
    size,
    times: [
      [0.4, 2.2, 3.8, 3.3, 6.9, 8.4, 7.6, 11.4, 12.6, 12.1, 15.8][i],
      [0.2, 1.1, 1.5, 2.7, 2.3, 4.1, 4.8, 4.3, 6.5, 6.1, 8.7][i],
      [
        0.002, 0.004, 0.006, 0.005, 0.008, 0.009, 0.007, 0.01, 0.012, 0.011,
        0.014,
      ][i],
      [
        0.001, 0.002, 0.003, 0.002, 0.004, 0.006, 0.005, 0.007, 0.006, 0.008,
        0.009,
      ][i],
    ],
  })),
}
let seed = 42
export const years = Array.from({ length: 10000 }, () => {
  seed = (seed * 16807) % 2147483647
  return 1990 + (seed % 37)
})

export async function benchmark(limit) {
  const response = await fetch('/api/analyses?limit=' + limit, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw new Error('Analisis gagal')
  const { rows, counts } = await response.json()
  if (rows?.at(-1)?.size !== limit || counts?.length !== 37)
    throw new Error('Respons tidak valid')
  return { label: new Date().toLocaleString('id-ID'), rows, counts }
}

export const fmt = (n) =>
  n.toLocaleString('id-ID', { maximumFractionDigits: 6 })
export const groups = ['Pengurutan', 'Pencarian']
