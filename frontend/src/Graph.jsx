import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { names, fmt, groups } from './analysis'
export default function Graph({ rows, group, setGroup, dark }) {
  const colors = dark ? ["#9bd7ff", "#39a3de"] : ["#0a3c6e", "#1783c1"]
  const data = rows.map(({ size, times }) => ({
    size,
    ...Object.fromEntries(
      names.map((name, i) => [name, times[i] * (group ? 1000 : 1)]),
    ),
  }))
  const series = names.slice(group * 2, group * 2 + 2)
  const unit = group ? 'µs' : 'ms'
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
      <div className="legend row">
        {series.map((name, i) => (
          <span key={name}>
            <b style={{ background: colors[i] }} />
            {name}
          </span>
        ))}
      </div>
      <div className="plot">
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
              tickFormatter={(n) => fmt(n) + ' ' + unit}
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
                key={name}
                type="monotone"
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
      <center>Jumlah Data (buku)</center>
    </section>
  )
}
