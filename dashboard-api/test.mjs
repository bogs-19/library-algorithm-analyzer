import test from 'node:test'
import assert from 'node:assert/strict'

const endpoint =
  process.env.ANALYSIS_URL ?? 'http://127.0.0.1:8091/api/analyses'
const post = (query) => fetch(endpoint + '?' + query, { method: 'POST' })
const sizes = [100, 1000, 5000, 10000]
const sortNames = ['Insertion Sort', 'Shell Sort']
const searchNames = ['Fibonacci Search', 'Interpolation Search']

function checkMeasurements(rows, runs) {
  assert.ok(runs >= 5)
  for (const row of rows) {
    assert.equal(row.samples.length, runs)
    assert.ok(row.samples.every((t) => Number.isSafeInteger(t) && t >= 0))
    assert.equal(row.ns, row.samples.reduce((sum, t) => sum + t, 0) / runs)
    assert.ok(Number.isSafeInteger(row.comparisons) && row.comparisons > 0)
  }
}

for (const limit of sizes) {
  test('skenario lengkap hingga ' + limit, async () => {
    const response = await post('limit=' + limit)
    assert.equal(response.status, 200)
    const { rows, datasets, runs } = await response.json()
    assert.deepEqual(
      datasets.map((d) => d.size),
      sizes.filter((n) => n <= limit),
    )
    assert.equal(rows.length, datasets.length * 14)
    checkMeasurements(rows, runs)
    for (const dataset of datasets) {
      const { size, counts, min, max, Random, Ascending, Descending } = dataset
      assert.equal(counts.length, 37)
      const sorted = counts.flatMap((count, i) => Array(count).fill(1990 + i))
      assert.equal(sorted.length, size)
      assert.equal(sorted[0], min)
      assert.equal(sorted.at(-1), max)
      assert.deepEqual(
        Random,
        [
          2004, 2004, 1992, 2000, 2001, 1998, 2001, 2004, 2010, 1990, 2017,
          2011, 2014, 2008, 2001, 1999, 2020, 2004, 2018, 1991,
        ],
      )
      assert.deepEqual(Ascending, sorted.slice(0, 20))
      assert.deepEqual(Descending, sorted.slice(-20).reverse())
      const get = (algorithm, scenario) => {
        const matching = rows.filter(
          (r) =>
            r.size === size &&
            r.algorithm === algorithm &&
            r.scenario === scenario,
        )
        assert.equal(matching.length, 1)
        return matching[0]
      }
      for (const name of sortNames) {
        for (const condition of ['Random', 'Ascending', 'Descending']) {
          const row = get(name, condition)
          assert.equal(row.target, null)
          assert.equal(row.index, null)
        }
      }
      assert.equal(get('Insertion Sort', 'Ascending').comparisons, size - 1)
      let shellBest = 0
      for (let gap = Math.floor(size / 2); gap; gap = Math.floor(gap / 2))
        shellBest += size - gap
      assert.equal(get('Shell Sort', 'Ascending').comparisons, shellBest)
      for (const name of searchNames) {
        for (const [position, target] of Object.entries({
          Awal: min,
          Tengah: sorted[size / 2],
          Akhir: max,
          'Tidak ditemukan': 2027,
        })) {
          const row = get(name, position)
          assert.equal(row.target, target)
          if (target === 2027) assert.equal(row.index, -1)
          else assert.equal(sorted[row.index], target)
        }
      }
      assert.equal(
        get('Interpolation Search', 'Tidak ditemukan').comparisons,
        2,
      )
    }
  })
}

test('target manual ada, tidak ada dalam awalan, atau di luar rentang', async () => {
  for (const year of [2004, 1994, 1989, 2027]) {
    const response = await post('limit=100&target=' + year)
    assert.equal(response.status, 200)
    const { rows, runs } = await response.json()
    checkMeasurements(rows, runs)
    assert.deepEqual(
      rows.map((r) => r.algorithm),
      searchNames,
    )
    for (const row of rows) {
      assert.equal(row.target, year)
      assert.equal(row.size, 100)
      if (year === 2004) assert.ok(row.index >= 0 && row.index < 100)
      else assert.equal(row.index, -1)
    }
  }
})

test('validasi permintaan', async () => {
  assert.equal((await fetch(endpoint)).status, 405)
  for (const query of [
    '',
    'limit=10001',
    'limit=abc',
    'limit=100&limit=5000',
    'limit=100&target=',
    'limit=100&target=-1',
    'limit=100&target=10000',
    'limit=100&target=2001&target=2002',
  ]) {
    assert.equal((await post(query)).status, 400)
  }
})
