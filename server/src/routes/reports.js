import { Router } from 'express';
import { pool } from '../db/pool.js';
import { authenticate } from '../middleware/auth.js';
import {
  getReportRanges,
  getTodayDateString,
  isValidDateString,
} from '../utils/dateUtils.js';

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

async function getSummaryStats(userId, startDate, endDate) {
  const result = await pool.query(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value)::numeric, 1)::float AS average
     FROM readings
     WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
    [userId, startDate, endDate]
  );

  const row = result.rows[0];
  return {
    startDate,
    endDate,
    count: row.count,
    highest: row.count > 0 ? row.highest : null,
    lowest: row.count > 0 ? row.lowest : null,
    average: row.count > 0 ? row.average : null,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const selectedDate = req.query.date || getTodayDateString();
    if (!isValidDateString(selectedDate)) {
      return res
        .status(400)
        .json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const ranges = getReportRanges(selectedDate);

    const [
      dailyStats,
      monthToDateStats,
      monthlyStats,
      dailyReadingsResult,
      mtdReadingsResult,
    ] = await Promise.all([
      getSummaryStats(req.user.id, ranges.daily.start, ranges.daily.end),
      getSummaryStats(
        req.user.id,
        ranges.monthToDate.start,
        ranges.monthToDate.end
      ),
      getSummaryStats(req.user.id, ranges.monthly.start, ranges.monthly.end),
      pool.query(
        `SELECT id, reading_date AS date, slot, value
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_SQL} ASC`,
        [req.user.id, selectedDate]
      ),
      pool.query(
        `SELECT id, reading_date AS date, slot, value
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
         ORDER BY reading_date ASC, ${SLOT_ORDER_SQL} ASC`,
        [req.user.id, ranges.monthToDate.start, ranges.monthToDate.end]
      ),
    ]);

    return res.json({
      selectedDate,
      daily: {
        ...dailyStats,
        readings: dailyReadingsResult.rows,
      },
      monthToDate: {
        ...monthToDateStats,
        readings: mtdReadingsResult.rows,
      },
      monthly: monthlyStats,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
