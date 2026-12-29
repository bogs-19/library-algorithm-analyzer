import { useState } from 'react'
import { Download, Search, ArrowDownWideNarrow } from 'lucide-react'
import { fmt, exportCsv, groups, benchmark } from './analysis'

const worstCase = {
  'Insertion Sort': 'O(n²)',
  'Shell Sort': 'O(n²)',
  'Fibonacci Search': 'O(log n)',
  'Interpolation Search': 'O(n)',
}

export function Results({ result }) {
  const [filter, setFilter] = useState('Semua')
  const rows = result.rows.filter(
    (row) =>
      filter === 'Semua' || filter === groups[row.target === null ? 0 : 1],
  )
  return (
    <section className="results">
      <div className="spread wrap">
        <h2>
          Hasil Analisis <small>{result.label}</small>
        </h2>
        <div className="row wrap">
          <select
            className="compact"
            aria-label="Filter tabel"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {['Semua', ...groups].map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
          <a
            download={'analisis-' + result.rows.at(-1).size + '.csv'}
            href={
              'data:text/csv;charset=utf-8,' +
              encodeURIComponent(exportCsv(result))
            }
          >
            <Download size={16} /> Ekspor CSV ({result.rows.length})
          </a>
        </div>
      </div>
      <p className="note">
        {rows.length} baris · Rata-rata {result.runs} uji per skenario · Indeks
        dimulai dari 0
      </p>
      <div className="scroll" tabIndex={0}>
        <table aria-label="Hasil eksperimen">
          <thead>
            <tr>
              {[
                'Algoritma',
                'Ukuran',
                'Kondisi / posisi',
                'Rata-rata (ns)',
                'Perbandingan',
                'Target',
                'Indeks',
                'Kasus terburuk',
              ].map((name) => (
                <th key={name}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={[row.size, row.algorithm, row.scenario].join('-')}>
                <td>
                  <div className="row">
                    {row.target === null ? <ArrowDownWideNarrow /> : <Search />}
                    {row.algorithm}
                  </div>
                </td>
                <td>{fmt(row.size)}</td>
                <td>
                  <em>{row.scenario}</em>
                </td>
                <td>
                  <details>
                    <summary>{fmt(row.ns)}</summary>
                    {row.samples.map((time, i) => (
                      <small className="sample" key={i}>
                        Uji {i + 1} · {fmt(time)} ns
                      </small>
                    ))}
                  </details>
                </td>
                <td>{fmt(row.comparisons)}</td>
                <td>{row.target ?? '—'}</td>
                <td>
                  {row.index === -1 ? 'Tidak ditemukan' : (row.index ?? '—')}
                </td>
                <td>{worstCase[row.algorithm]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Preview({ data, condition }) {
  return (
    <div className="preview">
      <div>
        <b>Sebelum · {condition}</b>
        <p>{data[condition].join(' · ')}</p>
      </div>
      <div>
        <b>Sesudah · Ascending</b>
        <p>{data.Ascending.join(' · ')}</p>
      </div>
    </div>
  )
}

function Lookup({ size, target }) {
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  async function find(event) {
    event.preventDefault()
    const year = Number(event.currentTarget.year.value)
    setBusy(true)
    setRows([])
    setError(false)
    try {
      const result = await benchmark(size, year)
      setRows(result.rows)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <form className="row wrap lookup" onSubmit={find}>
        <input
          name="year"
          type="number"
          min="0"
          max="9999"
          required
          aria-label="Tahun terbit"
          defaultValue={target}
          onChange={() => {
            setRows([])
            setError(false)
          }}
          disabled={busy}
        />
        <button className="primary" disabled={busy}>
          <Search />
          {busy ? 'Mencari…' : 'Cari Tahun'}
        </button>
      </form>
      <p className="note">
        Indeks dimulai dari 0. Tahun yang sama bisa muncul di beberapa indeks.
        Coba 2027 untuk target yang tidak ada.
      </p>
      {error && <p role="alert">Pencarian gagal. Silakan coba lagi.</p>}
      <div className="preview" aria-live="polite">
        {rows.map((row) => (
          <div key={row.algorithm}>
            <b>{row.algorithm}</b>
            <p>
              {row.index === -1
                ? 'Tahun ' + row.target + ' tidak ditemukan'
                : 'Tahun ' +
                  row.target +
                  ' ditemukan di indeks ' +
                  fmt(row.index)}
            </p>
            <small>
              {fmt(row.ns)} ns · {fmt(row.comparisons)} perbandingan
            </small>
          </div>
        ))}
      </div>
    </>
  )
}

export function Demo({ result, group, condition }) {
  const { datasets, rows } = result
  const [size, setSize] = useState(datasets.at(-1).size)
  const data = datasets.find((d) => d.size === size)
  const target = rows.find(
    (row) => row.size === size && row.scenario === condition,
  ).target
  return (
    <section>
      <div className="spread wrap">
        <h2>{group ? 'Cari Tahun Terbit' : 'Pratinjau Pengurutan'}</h2>
        <select
          className="compact"
          aria-label="Ukuran demonstrasi"
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
        >
          {datasets.map((d) => (
            <option key={d.size} value={d.size}>
              {fmt(d.size)} buku
            </option>
          ))}
        </select>
      </div>
      {group ? (
        <>
          <p className="note">
            Target grafik untuk {fmt(size)} buku · {condition} ({target}). Ubah
            tahun untuk mencoba pencarian terpisah pada data terurut.
          </p>
          <Lookup key={size + condition} size={size} target={target} />
        </>
      ) : (
        <>
          <p className="note">
            20 nilai pertama · Kedua algoritma menghasilkan urutan yang sama.
          </p>
          <Preview data={data} condition={condition} />
        </>
      )}
    </section>
  )
}
