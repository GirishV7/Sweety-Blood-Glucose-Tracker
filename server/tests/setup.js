
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env.test"),
  override: true,
  quite:true
});

if (
  process.env.NODE_ENV !== "test" ||
  process.env.DB_NAME !== "sweety_test_db"
) {
  throw new Error(
    "Tests must run only against sweety_test_db."
  );
}

const pool = require("../src/config/db");

let databaseVerified = false;

beforeAll(async () => {
  const result = await pool.query(
    "SELECT current_database() AS database"
  );

  if (
    result.rows[0].database !== "sweety_test_db"
  ) {
    throw new Error(
      "Unsafe database connection. Tests aborted."
    );
  }

  databaseVerified = true;
});

beforeEach(async () => {
  if (!databaseVerified) {
    throw new Error(
      "Test database has not been verified."
    );
  }

  await pool.query(`
    TRUNCATE TABLE readings, users
    RESTART IDENTITY CASCADE
  `);
});

afterAll(async () => {
  await pool.end();
});
