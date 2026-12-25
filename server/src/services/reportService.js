
const pool = require("../config/db");
const readingService = require("./readingService");

const getDateRange = (type, date) => {
  const [year, month] = date.split("-").map(Number);

  if (type === "daily") {
    return {
      startDate: date,
      endDate: date
    };
  }

  if (type === "month-to-date") {
    return {
      startDate: `${date.slice(0, 7)}-01`,
      endDate: date
    };
  }

  if (type === "monthly") {
    const start = new Date(0);
    start.setUTCFullYear(year, month - 2, 1);

    const end = new Date(0);
    end.setUTCFullYear(year, month - 1, 0);

    return {
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10)
    };
  }

  throw new Error("Invalid report type.");
};

const getStatistics = async (
  userId,
  startDate,
  endDate
) => {
  const result = await pool.query(
    `SELECT
       COUNT(*)::INTEGER AS count,
       MAX(glucose_value) AS max,
       MIN(glucose_value) AS min,
       ROUND(AVG(glucose_value), 1) AS avg
     FROM readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate]
  );

  const stats = result.rows[0];

  return {
    count: stats.count,
    max: stats.max,
    min: stats.min,
    avg: stats.avg === null
      ? null
      : Number(stats.avg)
  };
};

const getReport = async (userId, type, date) => {
  const { startDate, endDate } =
    getDateRange(type, date);

  const statistics = await getStatistics(
    userId,
    startDate,
    endDate
  );

  const report = {
    type,
    selected_date: date,
    start_date: startDate,
    end_date: endDate,
    statistics
  };

  if (type === "daily") {
    report.readings = await readingService.getReadings(
      userId,
      date
    );
  }

  return report;
};

module.exports = {
  getDateRange,
  getStatistics,
  getReport
};
