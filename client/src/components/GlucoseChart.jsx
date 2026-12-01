import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDate } from '../utils/validation.js';

export function GlucoseChart({ readings }) {
  if (!readings || readings.length === 0) {
    return (
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="section-title">Month-to-Date Glucose Trend</h3>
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
    <section className="card" style={{ marginBottom: '1.5rem' }}>
      <h3 className="section-title">Month-to-Date Glucose Trend</h3>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="shortDate" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis domain={[40, 'auto']} tick={{ fontSize: 12, fill: '#64748b' }} unit=" mg/dl" width={72} />
            <Tooltip
              formatter={(val) => [`${val} mg/dl`, 'Glucose']}
              labelFormatter={(_label, payload) =>
                payload?.[0]?.payload
                  ? `${payload[0].payload.shortDate} — ${payload[0].payload.slot}`
                  : ''
              }
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#0d9488"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#0d9488' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
