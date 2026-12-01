import bcrypt from 'bcrypt';
import { pool } from './pool.js';
import { migrate } from './migrate.js';
import { getTodayDateString } from '../utils/dateUtils.js';

const DEMO_USER = {
  name: 'Arounesh Demo',
  email: 'demo@sweety.app',
  password: 'Password123!',
};

function formatDate(year, monthIndex, day) {
  const dt = new Date(Date.UTC(year, monthIndex, day));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function seed() {
  await migrate();

  const passwordHash = await bcrypt.hash(DEMO_USER.password, 10);

  let userResult = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [DEMO_USER.email]
  );

  let userId;
  if (userResult.rows.length === 0) {
    const inserted = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [DEMO_USER.name, DEMO_USER.email, passwordHash]
    );
    userId = inserted.rows[0].id;
  } else {
    userId = userResult.rows[0].id;
  }

  const today = new Date();
  const todayStr = getTodayDateString(today);
  const year = today.getFullYear();
  const monthIdx = today.getMonth();

  const sampleReadings = [];

  // Previous month sample readings (so Monthly report is populated)
  const prevMonthDays = [3, 8, 14, 20, 26];
  for (const day of prevMonthDays) {
    const d = formatDate(year, monthIdx - 1, day);
    sampleReadings.push(
      { date: d, slot: 'Morning (fasting)', value: 94 + (day % 7) },
      { date: d, slot: 'After breakfast', value: 132 + (day % 11) },
      { date: d, slot: 'After lunch', value: 141 + (day % 9) },
      { date: d, slot: 'After dinner', value: 126 + (day % 8) }
    );
  }

  // Current month-to-date readings up to today
  const currentDay = today.getDate();
  for (let d = 1; d <= currentDay; d++) {
    // Add readings on every other day and always on today
    if (d % 2 === 1 || d === currentDay) {
      const dateStr = formatDate(year, monthIdx, d);
      if (dateStr <= todayStr) {
        sampleReadings.push(
          { date: dateStr, slot: 'Morning (fasting)', value: 92 + (d % 10) },
          { date: dateStr, slot: 'After breakfast', value: 128 + (d % 15) },
          { date: dateStr, slot: 'After lunch', value: 138 + (d % 18) }
        );
        if (d !== currentDay) {
          sampleReadings.push({
            date: dateStr,
            slot: 'After dinner',
            value: 122 + (d % 12),
          });
        }
      }
    }
  }

  for (const r of sampleReadings) {
    await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, reading_date, slot) DO NOTHING`,
      [userId, r.date, r.slot, r.value]
    );
  }

  console.log(
    `Seeded demo user (${DEMO_USER.email} / ${DEMO_USER.password}) with sample readings.`
  );
}

seed()
  .then(() => pool.end())
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
