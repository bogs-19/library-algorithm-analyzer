import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useState } from 'react'
import { algorithms, fmt, groups, scenarios } from './analysis'
export default function Graph({
  result,
  group,
  setGroup,
  dark,
  condition,
  setCondition,
}) {
  const colors = dark ? ['#9bd7ff', '#39a3de'] : ['#0a3c6e', '#1783c1']
  const [metric, setMetric] = useState('ns')
  const series = algorithms[group]
  const data = result.datasets.map(({ size }) => ({
    size,
    ...Object.fromEntries(
      result.rows
        .filter((row) => row.size === size && row.scenario === condition)
        .map((row) => [row.algorithm, row[metric]]),
    ),
  }))
  const unit = metric === 'ns' ? 'ns' : 'perbandingan'
  const axis = new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
  return (
    <section>
      <div className="spread wrap">
        <h2>Perbandingan Performa</h2>
        <div className="tabs">
          {groups.map((label, i) => (
            <button
              key={label}
              aria-pressed={i === group}
              onClick={() => setGroup(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="spread wrap chart-options">
        <div className="legend row">
          {series.map((name, i) => (
            <span key={name}>
              <b style={{ background: colors[i] }} />
              {name}
            </span>
          ))}
        </div>
        <div className="row wrap controls">
          <select
            className="compact"
            aria-label="Metrik grafik"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          >
            <option value="ns">Waktu rata-rata (ns)</option>
            <option value="comparisons">Jumlah perbandingan</option>
          </select>
          <select
            className="compact"
            aria-label={group ? 'Posisi target' : 'Kondisi data'}
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            {scenarios[group].map((s) => (
              <option key={s} value={s}>
                {group ? 'Target · ' : ''}
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div
        className="plot"
        aria-label={groups[group] + ' · ' + unit + ' · ' + condition}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 12, right: 23, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 5"
              stroke="var(--line)"
            />
            <XAxis
              dataKey="size"
              tickFormatter={fmt}
              tickMargin={12}
              height={38}
              minTickGap={16}
            />
            <YAxis
              tickFormatter={(n) => axis.format(n)}
              allowDecimals={metric === 'ns'}
              width={65}
              tickMargin={10}
            />
            <Tooltip
              labelFormatter={(n) => fmt(n) + ' buku'}
              formatter={(v) => fmt(v) + ' ' + unit}
              contentStyle={{
                background: 'var(--panel)',
                borderRadius: 12,
                border: 'none',
                boxShadow: 'var(--shadow)',
              }}
              itemStyle={{ color: 'var(--ink)' }}
            />
            {series.map((name, i) => (
              <Area
                key={name + metric + condition}
                type="linear"
                dataKey={name}
                stroke={colors[i]}
                strokeWidth={3}
                dot={{ r: 3.6, strokeWidth: 2, fill: 'var(--panel)' }}
                fill={'url(#area' + i + ')'}
                isAnimationActive={
                  !matchMedia('(prefers-reduced-motion: reduce)').matches
                }
                animationDuration={850}
              />
            ))}
            <defs>
              {colors.map((color, i) => (
                <linearGradient key={color} id={'area' + i} x2="0" y2="1">
                  <stop stopColor={color} stopOpacity=".25" />
                  <stop offset="1" stopColor={color} stopOpacity=".015" />
                </linearGradient>
              ))}
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <center>
        Jumlah Data (buku) ·{' '}
        {unit === 'ns' ? 'Waktu dalam ns' : 'Jumlah perbandingan'}
      </center>
    </section>
  )
}
