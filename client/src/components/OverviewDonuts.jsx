import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Activity } from 'lucide-react';
import { SLOTS } from '../utils/validation.js';

function DonutRing({ data, colors }) {
  const hasData = data.some((d) => d.value > 0);
  const chartData = hasData ? data : [{ name: 'No data', value: 1 }];
  const chartColors = hasData ? colors : ['#e2e8f0'];

  return (
    <div className="donut-ring-wrap">
      <div style={{ width: 92, height: 92 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              innerRadius={28}
              outerRadius={42}
              paddingAngle={hasData ? 3 : 0}
              stroke="none"
            >
              {chartData.map((entry, idx) => (
                <Cell key={entry.name} fill={chartColors[idx % chartColors.length]} />
              ))}
            </Pie>
            {hasData && <Tooltip formatter={(val, name) => [`${val}`, name]} />}
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="donut-legend">
        {data.map((item, idx) => (
          <li key={item.name}>
            <span
              className="legend-dot"
              style={{ background: colors[idx % colors.length] }}
            />
            <span className="donut-legend-name">{item.name}</span>
            <strong className="donut-legend-val">{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OverviewDonuts({ reports }) {
  if (!reports) return null;

  const mtdReadings = reports.monthToDate?.readings || [];
  const dailyReadings = reports.daily?.readings || [];

  const lowCount = mtdReadings.filter((r) => r.value < 70).length;
  const normalCount = mtdReadings.filter((r) => r.value >= 70 && r.value <= 140).length;
  const highCount = mtdReadings.filter((r) => r.value > 140).length;

  const rangeData = [
    { name: 'Low (<70)', value: lowCount },
    { name: 'Normal', value: normalCount },
    { name: 'High (>140)', value: highCount },
  ];

  const loggedSlots = new Set(dailyReadings.map((r) => r.slot));
  const slotData = [
    { name: 'Morning', value: loggedSlots.has(SLOTS[0]) ? 1 : 0 },
    { name: 'Breakfast', value: loggedSlots.has(SLOTS[1]) ? 1 : 0 },
    { name: 'Lunch', value: loggedSlots.has(SLOTS[2]) ? 1 : 0 },
    { name: 'Dinner', value: loggedSlots.has(SLOTS[3]) ? 1 : 0 },
  ];

  const periodData = [
    { name: 'Daily', value: reports.daily?.count ?? 0 },
    { name: 'Month-to-Date', value: reports.monthToDate?.count ?? 0 },
    { name: 'Prev Month', value: reports.monthly?.count ?? 0 },
  ];

  return (
    <section className="card animate-in">
      <div className="report-card-header" style={{ marginBottom: '0.75rem' }}>
        <h3 className="report-card-title">
          <Activity size={17} style={{ color: 'var(--primary)' }} />
          <span>Glucose Overview</span>
        </h3>
        <span className="count-pill">Month-to-Date</span>
      </div>

      <div className="donuts-grid">
        <DonutRing data={rangeData} colors={['#6366f1', '#10b981', '#8b5cf6']} />
        <DonutRing data={slotData} colors={['#0d9488', '#3b82f6', '#8b5cf6', '#f59e0b']} />
        <DonutRing data={periodData} colors={['#10b981', '#06b6d4', '#8b5cf6']} />
      </div>
    </section>
  );
}
