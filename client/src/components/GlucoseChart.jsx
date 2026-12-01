import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatShortDate } from '../utils/validation.js';

export function GlucoseChart({ readings }) {
  if (!readings || readings.length === 0) {
    return (
      <section className="card animate-in" style={{ marginBottom: '1.5rem' }}>
        <h3 className="report-card-title" style={{ marginBottom: '0.75rem' }}>
          <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
          <span>Month-to-Date Glucose Trend</span>
        </h3>
        <div className="empty-state">
          Add readings this month to see your glucose trend chart.
        </div>
      </section>
    );
  }

  const chartData = readings.map((r) => ({
    label: `${formatShortDate(r.date)} (${r.slot.split(' ')[0]})`,
    shortDate: formatShortDate(r.date),
    slot: r.slot,
    value: r.value,
  }));

  return (
    <section className="card animate-in" style={{ marginBottom: '1.5rem' }}>
      <div className="report-card-header" style={{ marginBottom: '0.75rem' }}>
        <div>
          <h3 className="report-card-title">
            <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
            <span>Month-to-Date Glucose Trend</span>
          </h3>
          <p className="report-card-range">
            Shaded band indicates normal target range (70–140 mg/dl)
          </p>
        </div>
      </div>
      <div style={{ width: '100%', height: 270 }}>
        <ResponsiveContainer>
          <AreaChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
            <defs>
              <linearGradient id="glucoseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <ReferenceArea y1={70} y2={140} fill="#ccfbf1" fillOpacity={0.35} />
            <XAxis dataKey="shortDate" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis domain={[40, 'auto']} tick={{ fontSize: 12, fill: '#64748b' }} unit=" mg/dl" width={74} />
            <Tooltip
              formatter={(val) => [`${val} mg/dl`, 'Glucose']}
              labelFormatter={(_label, payload) =>
                payload?.[0]?.payload
                  ? `${payload[0].payload.shortDate} — ${payload[0].payload.slot}`
                  : ''
              }
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#0d9488"
              strokeWidth={2.5}
              fill="url(#glucoseFill)"
              dot={{ r: 4, fill: '#0d9488', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
