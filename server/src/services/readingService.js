
const pool = require("../config/db");

const READING_COLUMNS = `
  id,
  user_id,
  TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
  time_slot,
  glucose_value,
  created_at,
  updated_at
`;

// CREATE
const createReading = async (userId, data) => {
  const {
    reading_date,
    time_slot,
    glucose_value
  } = data;

  const result = await pool.query(
    `INSERT INTO readings (
      user_id,
      reading_date,
      time_slot,
      glucose_value
    )
    VALUES ($1, $2, $3, $4)
    RETURNING ${READING_COLUMNS}`,
    [userId, reading_date, time_slot, glucose_value]
  );

  return result.rows[0];
};

// READ
const getReadings = async (userId, date) => {
  let query = `
    SELECT ${READING_COLUMNS}
    FROM readings
    WHERE user_id = $1
  `;

  const params = [userId];

  if (date) {
    query += " AND reading_date = $2";
    params.push(date);
  }

  query += `
    ORDER BY readings.reading_date DESC,
    CASE time_slot
      WHEN 'morning' THEN 1
      WHEN 'after_breakfast' THEN 2
      WHEN 'after_lunch' THEN 3
      WHEN 'after_dinner' THEN 4
    END
  `;

  const result = await pool.query(query, params);

  return result.rows;
};

// UPDATE
const updateReading = async (id, userId, data) => {
  const {
    reading_date,
    time_slot,
    glucose_value
  } = data;

  const result = await pool.query(
    `UPDATE readings
     SET reading_date = $1,
         time_slot = $2,
         glucose_value = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5
     RETURNING ${READING_COLUMNS}`,
    [reading_date, time_slot, glucose_value, id, userId]
  );

  return result.rows[0];
};

// DELETE
const deleteReading = async (id, userId) => {
  const result = await pool.query(
    `DELETE FROM readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [id, userId]
  );

  return result.rows[0];
};

module.exports = {
  createReading,
  getReadings,
  updateReading,
  deleteReading
};
