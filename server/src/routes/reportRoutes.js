
const express = require("express");

const {
  getDaily,
  getMonthToDate,
  getMonthly
} = require("../controllers/reportController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all report endpoints
router.use(authenticate);

router.get("/daily", getDaily);

router.get("/month-to-date", getMonthToDate);

router.get("/monthly", getMonthly);

module.exports = router;
