import { useState, useRef, useEffect, lazy, Suspense } from 'react'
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
  ListChecks,
  Repeat2,
  X,
  ChevronRight,
  LibraryBig,
} from 'lucide-react'
const Graph = lazy(() => import('./Graph'))
import {
  benchmark,
  fmt,
  groups,
  historyKey,
  readHistory,
  sizes,
  scenarios,
} from './analysis'
import { Results, Demo, Preview } from './Results'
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
function Metric({ icon: Icon, title, value, unit, i }) {
  const line = lines[i]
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
  const [history, setHistory] = useState(readHistory)
  const [result, setResult] = useState(history[0])
  const [group, setGroup] = useState(0)
  const [conditions, setConditions] = useState(['Random', 'Tengah'])
  const condition = conditions[group]
  const data = result?.datasets.at(-1)
  const size = data?.size ?? 10000
  const [date] = useState(() => new Date())
  const [dark, setDark] = useState(false)
  const [toggle, setToggle] = useState(false)
  const [page, setPage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef()
  const started = useRef(false)
  const [loading, setLoading] = useState(!result)
  useEffect(() => {
    if (started.current || history.length) return
    started.current = true
    benchmark(10000)
      .then((first) => {
        setResult(first)
        setHistory([first])
      })
      .catch(() =>
        setError(
          'Pengujian awal gagal. Pilih Jalankan Analisis untuk mencoba lagi.',
        ),
      )
      .finally(() => setLoading(false))
  }, [history.length])

  useEffect(() => {
    if (!history.length) return
    try {
      localStorage.setItem(historyKey, JSON.stringify(history))
    } catch {
      // Keep the in-memory history when storage is unavailable.
    }
  }, [history])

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
        top:
          i >= 3 && result
            ? document.querySelector('section').offsetTop - 20
            : 0,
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
      dialog.current.close()
    } catch {
      setError('Analisis gagal. Coba lagi dalam beberapa saat.')
    } finally {
      setBusy(false)
    }
  }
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
              disabled={loading}
              onClick={() => open('Jalankan Analisis')}
            >
              <Play size={17} fill="currentColor" />
              Jalankan Analisis
            </button>
          </div>
          {!result && (
            <section role="status">
              {loading
                ? 'Mengukur 56 skenario di server Java…'
                : error || 'Pilih Jalankan Analisis untuk memulai.'}
            </section>
          )}
          {result && (
            <>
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
                  icon={ListChecks}
                  title="Skenario"
                  value={result.rows.length}
                  unit="kombinasi"
                  i={2}
                />
                <Metric
                  icon={Repeat2}
                  title="Pengulangan"
                  value={result.runs}
                  unit="kali per uji"
                  i={3}
                />
              </div>
              <Suspense
                fallback={<section className="plot">Memuat grafik…</section>}
              >
                <Graph
                  dark={dark}
                  result={result}
                  group={group}
                  setGroup={setGroup}
                  condition={condition}
                  setCondition={(value) =>
                    setConditions(
                      conditions.map((c, i) => (i === group ? value : c)),
                    )
                  }
                />
              </Suspense>
              <Demo
                key={size}
                result={result}
                group={group}
                condition={condition}
              />
              <Results result={result} />
            </>
          )}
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
              Setiap ukuran mencakup 6 uji pengurutan dan 8 uji pencarian. Pilih
              10.000 buku untuk menjalankan seluruh 56 kombinasi dengan 5
              pengulangan.
            </p>
            <label>
              Jumlah data maksimum
              <select disabled={busy} name="limit" defaultValue={size}>
                {sizes.map((n, i) => (
                  <option key={n} value={n}>
                    {fmt(n)} buku · {(i + 1) * 14} kombinasi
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
        {page === 'Dataset' && !data && (
          <p>Jalankan analisis untuk melihat dataset.</p>
        )}
        {page === 'Dataset' && data && (
          <>
            <p>
              Perpustakaan · {fmt(size)} buku simulasi dari generator Java
              Random(42). Tahun minimum {data.min}, maksimum {data.max}.
            </p>
            <b>20 data pertama</b>
            <Preview data={data} condition="Random" />
            <p>Distribusi tahun terbit</p>
            {Array.from({ length: 37 }, (_, i) => 1990 + i).map((year) => (
              <div key={year} className="spread year">
                {year}
                <span>{fmt(data.counts[year - 1990])} buku</span>
              </div>
            ))}
          </>
        )}
        {page === 'Riwayat' && (
          <>
            <p>Hingga 20 pengujian terakhir disimpan di browser ini.</p>
            {history.map((item, i) => (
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
              Pilih 10.000 buku untuk menguji 100, 1.000, 5.000 dan 10.000 data
              dari awalan array yang sama. Dashboard membuka hasil terakhir atau
              menjalankan eksperimen pertama secara otomatis.
            </p>
            <p>
              Pengurutan menguji kondisi {scenarios[0].join(', ')}. Pada
              Pencarian, kedua algoritma memakai nilai pertama, tengah,
              terakhir, atau 2027 pada data terurut. Indeks hasil bisa berbeda
              untuk tahun yang berulang.
            </p>
            <p>
              Ubah kategori dan metrik untuk melihat empat grafik. Waktu
              rata-rata dihitung dari lima pengukuran Java dalam nanodetik
              setelah pemanasan. Klik waktu di tabel untuk melihat tiap uji.
              Beban server dapat memengaruhi hasil.
            </p>
            <p>
              Hitungan perbandingan per eksekusi mencakup setiap perbandingan
              elemen saat mengurutkan dan setiap pemeriksaan nilai terhadap
              target saat mencari. Ekspor CSV mencakup semua baris pengujian
              aktif.
            </p>
          </>
        )}
      </dialog>
    </div>
  )
}
