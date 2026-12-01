import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { getReportRanges } from '../src/utils/dateUtils.js';

const mockQuery = vi.fn();
vi.mock('../src/db/pool.js', () => ({
  pool: { query: mockQuery },
}));

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const app = createApp();

const token = jwt.sign(
  { userId: 7, email: 'patient@example.com', name: 'Patient' },
  env.jwtSecret
);

describe('Reports API & Date Ranges', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('computes exact Daily, Month-to-date, and Monthly ranges', () => {
    expect(getReportRanges('2026-10-15')).toEqual({
      daily: { start: '2026-10-15', end: '2026-10-15' },
      monthToDate: { start: '2026-10-01', end: '2026-10-15' },
      monthly: { start: '2026-09-01', end: '2026-09-30' },
    });

    // January rolls back to December of previous year
    expect(getReportRanges('2026-01-10')).toEqual({
      daily: { start: '2026-01-10', end: '2026-01-10' },
      monthToDate: { start: '2026-01-01', end: '2026-01-10' },
      monthly: { start: '2025-12-01', end: '2025-12-31' },
    });

    // Leap year February
    expect(getReportRanges('2024-03-05')).toEqual({
      daily: { start: '2024-03-05', end: '2024-03-05' },
      monthToDate: { start: '2024-03-01', end: '2024-03-05' },
      monthly: { start: '2024-02-01', end: '2024-02-29' },
    });
  });

  it('returns daily, monthToDate, and monthly stats with empty state support', async () => {
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ count: 2, highest: 150, lowest: 95, average: 122.5 }],
      })
      .mockResolvedValueOnce({
        rows: [{ count: 10, highest: 180, lowest: 88, average: 130.4 }],
      })
      .mockResolvedValueOnce({
        rows: [{ count: 0, highest: null, lowest: null, average: null }],
      })
      .mockResolvedValueOnce({
        rows: [
          { id: 1, date: '2026-10-15', slot: 'Morning (fasting)', value: 95 },
          { id: 2, date: '2026-10-15', slot: 'After lunch', value: 150 },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          { id: 1, date: '2026-10-15', slot: 'Morning (fasting)', value: 95 },
          { id: 2, date: '2026-10-15', slot: 'After lunch', value: 150 },
        ],
      });

    const res = await request(app)
      .get('/api/reports?date=2026-10-15')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.daily).toMatchObject({
      count: 2,
      highest: 150,
      lowest: 95,
      average: 122.5,
    });
    expect(res.body.daily.readings).toHaveLength(2);
    expect(res.body.monthToDate.average).toBe(130.4);
    expect(res.body.monthly).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    });
  });
});
