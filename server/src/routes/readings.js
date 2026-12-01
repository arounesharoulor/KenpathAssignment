import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import { isValidDateString } from '../utils/dateUtils.js';
import { validateReadingInput } from '../utils/validation.js';

const router = Router();
router.use(authenticate);

const SLOT_ORDER_SQL = `
  CASE slot
    WHEN 'Morning (fasting)' THEN 1
    WHEN 'After breakfast' THEN 2
    WHEN 'After lunch' THEN 3
    WHEN 'After dinner' THEN 4
    ELSE 5
  END
`;

function formatDuplicateSlotMessage(slot) {
  const article = slot.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

function formatReadingRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.reading_date,
    slot: row.slot,
    value: row.value,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const { date, startDate, endDate } = req.query;
    const conditions = ['user_id = $1'];
    const params = [req.user.id];

    if (date) {
      if (!isValidDateString(date)) {
        return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
      }
      params.push(date);
      conditions.push(`reading_date = $${params.length}`);
    } else {
      if (startDate) {
        if (!isValidDateString(startDate)) {
          return res.status(400).json({ error: 'Invalid startDate format. Use YYYY-MM-DD.' });
        }
        params.push(startDate);
        conditions.push(`reading_date >= $${params.length}`);
      }
      if (endDate) {
        if (!isValidDateString(endDate)) {
          return res.status(400).json({ error: 'Invalid endDate format. Use YYYY-MM-DD.' });
        }
        params.push(endDate);
        conditions.push(`reading_date <= $${params.length}`);
      }
    }

    const whereClause = conditions.join(' AND ');

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM readings WHERE ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limit, offset];
    const result = await pool.query(
      `SELECT id, user_id, reading_date, slot, value, created_at, updated_at
       FROM readings
       WHERE ${whereClause}
       ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    return res.json({
      readings: result.rows.map(formatReadingRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const validation = validateReadingInput(req.body || {});
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { readingDate, slot, value } = validation.data;

    const existing = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2',
      [req.user.id, readingDate]
    );

    if (existing.rows.some((r) => r.slot === slot)) {
      return res.status(400).json({ error: formatDuplicateSlotMessage(slot) });
    }

    if (existing.rows.length >= 4) {
      return res
        .status(400)
        .json({ error: 'You can add only 4 readings per day.' });
    }

    const inserted = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [req.user.id, readingDate, slot, value]
    );

    return res.status(201).json({
      reading: formatReadingRow(inserted.rows[0]),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId) || readingId <= 0) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const owned = await pool.query(
      'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
      [readingId, req.user.id]
    );
    if (owned.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const validation = validateReadingInput(req.body || {});
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    const { readingDate, slot, value } = validation.data;

    const others = await pool.query(
      'SELECT id, slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
      [req.user.id, readingDate, readingId]
    );

    if (others.rows.some((r) => r.slot === slot)) {
      return res.status(400).json({ error: formatDuplicateSlotMessage(slot) });
    }

    if (others.rows.length >= 4) {
      return res
        .status(400)
        .json({ error: 'You can add only 4 readings per day.' });
    }

    const updated = await pool.query(
      `UPDATE readings
       SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, reading_date, slot, value, created_at, updated_at`,
      [readingDate, slot, value, readingId, req.user.id]
    );

    return res.json({
      reading: formatReadingRow(updated.rows[0]),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId) || readingId <= 0) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const deleted = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [readingId, req.user.id]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    return res.json({ message: 'Reading deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
