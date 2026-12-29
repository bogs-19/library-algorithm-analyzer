import test from 'node:test'
import assert from 'node:assert/strict'

const endpoint = process.env.ANALYSIS_URL ?? 'http://127.0.0.1:8081/api/analyses'
const post = (limit) => fetch(endpoint + '?limit=' + limit, { method: 'POST' })

for (const limit of [1000, 5000, 10000]) {
  test('analisis ' + limit, async () => {
    const response = await post(limit)
    assert.equal(response.status, 200)
    const { rows, counts } = await response.json()
    assert.equal(counts.length, 37)
    assert.equal(counts.reduce((sum, n) => sum + n), limit)
    assert.equal(rows.length, limit / 1000 + 1)
    rows.forEach(({ size, times }, i) => {
      assert.equal(size, i === 0 ? 100 : i * 1000)
      assert.equal(times.length, 4)
      assert.ok(times.every(n => Number.isFinite(n) && n >= 0))
    })
  })
}

test('validasi permintaan', async () => {
  assert.equal((await fetch(endpoint)).status, 405)
  assert.equal((await fetch(endpoint, { method: 'POST' })).status, 400)
  assert.equal((await post(10001)).status, 400)
  assert.equal((await post('abc')).status, 400)
})
