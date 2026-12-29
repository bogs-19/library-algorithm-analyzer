import { useState, useRef, lazy, Suspense } from 'react'
import {
  LayoutDashboard,
  Database,
  History,
  ArrowDownWideNarrow,
  Search,
  CircleHelp,
  PanelLeft,
  Moon,
  Sun,
  CalendarDays,
  Play,
  BookOpen,
  Layers,
  Timer,
  Zap,
  Download,
  X,
  ChevronRight,
  LibraryBig,
} from 'lucide-react'
const Graph = lazy(() => import('./Graph'))
import { names, sample, benchmark, years, fmt, groups } from './analysis'
import './App.css'

const menu = [
  ['Dashboard', LayoutDashboard],
  ['Dataset', Database],
  ['Riwayat', History],
  [groups[0], ArrowDownWideNarrow],
  [groups[1], Search],
]
const lines = [
  'M0 30 Q8 30 16 21 T32 19 T48 15 T64 14 T80 9 T96 4',
  'M0 28 Q9 27 14 19 T30 16 T46 14 T62 13 T78 10 T96 6',
  'M0 12 Q9 10 16 19 T32 18 T48 20 T64 23 T80 24 T96 28',
  'M0 29 Q9 31 17 18 T34 16 T51 17 T68 12 T84 10 L96 3',
]
function Metric({ icon: Icon, title, value, unit, i, series }) {
  const max = series && Math.max(...series)
  const line = max
    ? series
        .map(
          (v, index) =>
            (index ? 'L' : 'M') +
            (96 * index) / (series.length - 1) +
            ' ' +
            (34 - (30 * v) / max),
        )
        .join(' ')
    : lines[i]
  return (
    <article>
      <div className="row">
        <i>
          <Icon size={20} />
        </i>
        {title}
      </div>
      <strong>
        {value} <small>{unit}</small>
      </strong>
      <svg className="spark" viewBox="0 0 96 40" aria-hidden="true">
        <defs>
          <linearGradient id={'mini' + i} x2="0" y2="1">
            <stop stopColor="#1783c1" stopOpacity=".23" />
            <stop offset="1" stopColor="#1783c1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={line + ' V40 H0Z'} fill={'url(#mini' + i + ')'} />
        <path d={line} stroke="#1783c1" fill="none" strokeWidth="2.3" />
      </svg>
    </article>
  )
}

export default function App() {
  const [history, setHistory] = useState(() =>
    JSON.parse(localStorage.getItem('algolib') || '[]'),
  )
  const [result, setResult] = useState(history[0] || sample)
  const [group, setGroup] = useState(0)
  const [date] = useState(() => new Date())
  const [dark, setDark] = useState(false)
  const [toggle, setToggle] = useState(false)
  const [page, setPage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef()
  const { size, times } = result.rows.at(-1)
  function open(title) {
    setError('')
    setPage(title)
    dialog.current.showModal()
  }
  function navigate(i) {
    if (matchMedia('(max-width: 800px)').matches) setToggle(false)
    if (i === 1 || i === 2) open(menu[i][0])
    else {
      if (i >= 3) setGroup(i - 3)
      window.scrollTo({
        top: i >= 3 ? document.querySelector('section').offsetTop - 20 : 0,
        behavior: 'smooth',
      })
    }
  }
  async function run(e) {
    e.preventDefault()
    const limit = Number(e.target.limit.value)
    setBusy(true)
    setError('')
    try {
      const next = await benchmark(limit)
      const list = [next, ...history].slice(0, 20)
      setResult(next)
      setHistory(list)
      try {
        localStorage.setItem('algolib', JSON.stringify(list))
      } catch {
        // Keep the in-memory history if browser storage is unavailable.
      }
      dialog.current.close()
    } catch {
      setError(
        'Analisis gagal. Coba lagi dalam beberapa saat.',
      )
    } finally {
      setBusy(false)
    }
  }
  const table = names.map((name, i) => [
    name,
    groups[Math.floor(i / 2)],
    size,
    i < 2
      ? fmt(+times[i].toFixed(3)) + ' ms'
      : fmt(+(times[i] * 1000).toFixed(3)) + ' µs',
    ['O(n²)', 'O(n²)', 'O(log n)', 'O(n)'][i],
  ])
  const headings = [
    'Algoritma',
    'Kategori',
    'Jumlah Data',
    'Waktu Eksekusi',
    'Kasus Terburuk',
  ]
  const csv = [headings, ...table].map((row) => row.join(';')).join('\n')
  return (
    <div className={(dark ? 'dark ' : '') + (toggle ? 'toggle' : '')}>
      <div className="overlay" onClick={() => setToggle(false)} />
      <aside>
        <div className="brand row">
          <LibraryBig size={33} strokeWidth={2.5} />
          Algo<span>Lib</span>
        </div>
        <nav>
          {menu.map(([label, Icon], i) => (
            <div key={label}>
              {i === 0 && <h3>Menu Utama</h3>}
              {i === 3 && <h3>Algoritma</h3>}
              <button
                className={i === 0 ? 'active' : ''}
                onClick={() => navigate(i)}
              >
                <Icon />
                {label}
                {i >= 3 && <ChevronRight size={15} />}
              </button>
            </div>
          ))}
        </nav>
        <div className="foot">
          <img src="/books.svg" alt="" />
          <button onClick={() => open('Panduan')}>
            <CircleHelp />
            Panduan
          </button>
        </div>
      </aside>
      <main>
        <header className="spread">
          <div className="row">
            <button aria-label="Menu" onClick={() => setToggle(!toggle)}>
              <PanelLeft />
            </button>
            <span>Dashboard</span>
          </div>
          <div className="row">
            <span className="date">
              <CalendarDays size={17} />
              {date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              className="soft"
              aria-label="Ganti tema"
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        <div className="content">
          <div className="spread wrap intro">
            <div>
              <h1>Ringkasan Analisis</h1>
              <p>Performa algoritma pengurutan dan pencarian data buku.</p>
            </div>
            <button
              className="primary"
              onClick={() => open('Jalankan Analisis')}
            >
              <Play size={17} fill="currentColor" />
              Jalankan Analisis
            </button>
          </div>
          <div className="metrics">
            <Metric
              icon={BookOpen}
              title="Total Data"
              value={fmt(size)}
              unit="buku"
              i={0}
            />
            <Metric
              icon={Layers}
              title="Algoritma"
              value="4"
              unit="metode"
              i={1}
            />
            <Metric
              icon={Timer}
              title="Rata-rata Waktu"
              value={fmt(
                Number((times.reduce((a, b) => a + b) / 4).toFixed(2)),
              )}
              unit="ms"
              i={2}
              series={
                result !== sample &&
                result.rows.map((r) => r.times.reduce((a, b) => a + b) / 4)
              }
            />
            <Metric
              icon={Zap}
              title="Waktu Tercepat"
              value={fmt(Number((Math.min(...times) * 1000).toFixed(2)))}
              unit="µs"
              i={3}
              series={
                result !== sample &&
                result.rows.map((r) => Math.min(...r.times))
              }
            />
          </div>
          <Suspense
            fallback={<section className="plot">Memuat grafik…</section>}
          >
            <Graph
              dark={dark}
              rows={result.rows}
              group={group}
              setGroup={setGroup}
            />
          </Suspense>
          <section className="results">
            <div className="spread wrap">
              <h2>
                Hasil Analisis <small>{result.label}</small>
              </h2>
              <a
                download="analisis.csv"
                href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
              >
                <Download size={16} />
                Ekspor CSV
              </a>
            </div>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {headings.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j}>
                          {j === 0 ? (
                            <div className="row">
                              {i < 2 ? <ArrowDownWideNarrow /> : <Search />}
                              {cell}
                            </div>
                          ) : j === 1 ? (
                            <em>{cell}</em>
                          ) : j === 2 ? (
                            fmt(cell) + ' buku'
                          ) : (
                            cell
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      <dialog ref={dialog} onCancel={(event) => busy && event.preventDefault()}>
        <div className="spread">
          <h2>{page}</h2>
          <button
            disabled={busy}
            aria-label="Tutup"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        {page === 'Jalankan Analisis' && (
          <form onSubmit={run}>
            <p>
              Uji empat algoritma di server Java dengan data simulasi tahun
              terbit buku dari 1990 hingga 2026.
            </p>
            <label>
              Jumlah data maksimum
              <select disabled={busy} name="limit" defaultValue={size}>
                {[1000, 5000, 10000].map((n) => (
                  <option key={n} value={n}>
                    {fmt(n)} buku
                  </option>
                ))}
              </select>
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy ? 'Mengukur waktu…' : 'Mulai Analisis'}
            </button>
          </form>
        )}
        {page === 'Dataset' && (
          <>
            <p>Distribusi tahun terbit dari {fmt(size)} buku simulasi.</p>
            {Array.from({ length: 37 }, (_, i) => 1990 + i).map((year) => (
              <div key={year} className="spread year">
                {year}
                <span>
                  {result.counts?.[year - 1990] ??
                    years.slice(0, size).filter((y) => y === year).length}{' '}
                  buku
                </span>
              </div>
            ))}
          </>
        )}
        {page === 'Riwayat' && (
          <>
            <p>Hingga 20 pengujian terakhir disimpan di browser ini.</p>
            {[...history, sample].map((item, i) => (
              <button
                className="spread year"
                key={i}
                onClick={() => {
                  setResult(item)
                  dialog.current.close()
                }}
              >
                {item.label} · {fmt(item.rows.at(-1).size)} buku
                <ChevronRight />
              </button>
            ))}
          </>
        )}
        {page === 'Panduan' && (
          <>
            <p>
              Dashboard awal menggunakan data contoh. Pilih Jalankan Analisis
              untuk mengukur waktu di server Java.
            </p>
            <p>
              Pengurutan memakai rata-rata tiga kali uji. Pencarian memakai
              rata-rata 50.000 pencarian tahun pada data terurut. Satu milidetik
              (ms) sama dengan 1.000 mikrodetik (µs).
            </p>
            <p>
              Kartu dan tabel merangkum ukuran data terbesar. Pilih kategori
              grafik untuk membandingkan waktu pada berbagai ukuran data. Hasil
              dapat berubah sesuai beban server dan ketelitian timer.
            </p>
          </>
        )}
      </dialog>
    </div>
  )
}
