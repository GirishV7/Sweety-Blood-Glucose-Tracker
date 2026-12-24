require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }
    await pool.query("SELECT 1");

    console.log("PostgreSQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Sweety server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    await pool.end();
    process.exit(1);
  }
};

startServer();
