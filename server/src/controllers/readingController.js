
const readingService = require("../services/readingService");

const {
  validateReading,
  validateDate,
  isValidId
} = require("../validators/readingValidator");

const handleReadingError = (error, res) => {
  // PostgreSQL unique constraint violation
  if (
    error.code === "23505" &&
    error.constraint === "unique_daily_slot"
  ) {
    return res.status(409).json({
      success: false,
      message: "A reading already exists for this date and time slot."
    });
  }

  // PostgreSQL check constraint violation
  if (error.code === "23514") {
    return res.status(400).json({
      success: false,
      message: "Invalid glucose value or time slot."
    });
  }

  console.error("Reading operation failed:", error.message);

  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again."
  });
};

// CREATE READING
const create = async (req, res) => {
  try {
    const validationError = validateReading(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const reading = await readingService.createReading(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Reading added successfully.",
      reading
    });
  } catch (error) {
    return handleReadingError(error, res);
  }
};

// GET READINGS
const getAll = async (req, res) => {
  try {
    const { date } = req.query;

    if (date !== undefined) {
      const validationError = validateDate(date);

      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError
        });
      }
    }

    const readings = await readingService.getReadings(
      req.user.id,
      date
    );

    return res.status(200).json({
      success: true,
      count: readings.length,
      readings
    });
  } catch (error) {
    return handleReadingError(error, res);
  }
};

// UPDATE READING
const update = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID."
      });
    }

    const validationError = validateReading(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const reading = await readingService.updateReading(
      id,
      req.user.id,
      req.body
    );

    if (!reading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reading updated successfully.",
      reading
    });
  } catch (error) {
    return handleReadingError(error, res);
  }
};

// DELETE READING
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID."
      });
    }

    const reading = await readingService.deleteReading(
      id,
      req.user.id
    );

    if (!reading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reading deleted successfully."
    });
  } catch (error) {
    return handleReadingError(error, res);
  }
};

module.exports = {
  create,
  getAll,
  update,
  remove
};
