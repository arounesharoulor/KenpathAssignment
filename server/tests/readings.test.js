import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const mockQuery = vi.fn();
vi.mock('../src/db/pool.js', () => ({
  pool: { query: mockQuery },
}));

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const app = createApp();

const token = jwt.sign(
  { userId: 42, email: 'patient@example.com', name: 'Patient' },
  env.jwtSecret
);

describe('Readings API & Validation', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('requires a glucose value', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'Morning (fasting)', value: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Please enter a glucose value.');
  });

  it('rejects non-integer or out-of-range glucose values', async () => {
    for (const badVal of [39, 601, 120.5, 'abc']) {
      const res = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ date: '2026-10-15', slot: 'Morning (fasting)', value: badVal });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Value must be between 40 and 600 mg/dl.');
    }
  });

  it('rejects future dates', async () => {
    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2099-01-01', slot: 'Morning (fasting)', value: 110 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Date cannot be in the future.');
  });

  it('rejects duplicate slot on the same date', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 1, slot: 'After lunch' }],
    });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'After lunch', value: 145 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(
      'You already have an After lunch reading for this date.'
    );
  });

  it('rejects more than 4 readings per day', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        { id: 1, slot: 'Morning (fasting)' },
        { id: 2, slot: 'After breakfast' },
        { id: 3, slot: 'After lunch' },
        { id: 4, slot: 'After dinner' },
      ],
    });

    // Even if slot check wouldn't trigger, max 4 check triggers
    // Test with a 4-row mock where slot doesn't match to verify max-4 guard
    mockQuery.mockReset();
    mockQuery.mockResolvedValueOnce({
      rows: [
        { id: 1, slot: 'Slot1' },
        { id: 2, slot: 'Slot2' },
        { id: 3, slot: 'Slot3' },
        { id: 4, slot: 'Slot4' },
      ],
    });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'Morning (fasting)', value: 110 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('You can add only 4 readings per day.');
  });

  it('creates a valid reading scoped to authenticated user', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 10,
            user_id: 42,
            reading_date: '2026-10-15',
            slot: 'Morning (fasting)',
            value: 98,
            created_at: '2026-10-15T08:00:00Z',
            updated_at: '2026-10-15T08:00:00Z',
          },
        ],
      });

    const res = await request(app)
      .post('/api/readings')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-10-15', slot: 'Morning (fasting)', value: 98 });

    expect(res.status).toBe(201);
    expect(res.body.reading).toMatchObject({
      id: 10,
      userId: 42,
      date: '2026-10-15',
      slot: 'Morning (fasting)',
      value: 98,
    });
  });

  it('returns 404 when deleting a reading owned by another user', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .delete('/api/readings/999')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Reading not found.');
  });
});
