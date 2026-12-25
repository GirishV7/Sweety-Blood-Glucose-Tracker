
const reportService = require("../services/reportService");

const {
  getToday,
  validateDate
} = require("../validators/readingValidator");

const handleReport = async (req, res, type) => {
  try {
    const date = req.query.date === undefined
      ? getToday()
      : req.query.date;

    const validationError = validateDate(date);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const report = await reportService.getReport(
      req.user.id,
      type,
      date
    );

    return res.status(200).json({
      success: true,
      message: report.statistics.count === 0
        ? "No readings found for the selected period."
        : "Report generated successfully.",
      report
    });

  } catch (error) {
    console.error(
      "Report generation failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to generate report."
    });
  }
};

const getDaily = (req, res) => {
  return handleReport(req, res, "daily");
};

const getMonthToDate = (req, res) => {
  return handleReport(req, res, "month-to-date");
};

const getMonthly = (req, res) => {
  return handleReport(req, res, "monthly");
};

module.exports = {
  getDaily,
  getMonthToDate,
  getMonthly
};
