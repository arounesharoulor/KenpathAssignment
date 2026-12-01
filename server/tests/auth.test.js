import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

const mockQuery = vi.fn();
vi.mock('../src/db/pool.js', () => ({
  pool: { query: mockQuery },
}));

const { createApp } = await import('../src/app.js');
const app = createApp();

describe('Auth API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('registers a new user with hashed password and returns token', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [] }) // email check
      .mockResolvedValueOnce({
        rows: [{ id: 1, name: 'Test User', email: 'test@example.com' }],
      });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'Test@Example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toEqual({
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
    });

    const insertCall = mockQuery.mock.calls[1];
    expect(insertCall[1][2]).not.toBe('password123');
    expect(insertCall[1][2]).toMatch(/^\$2[aby]\$/);
  });

  it('rejects duplicate email registration', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 1 }] });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it('rejects invalid login credentials', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password.');
  });

  it('blocks unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/readings');
    expect(res.status).toBe(401);
  });
});
