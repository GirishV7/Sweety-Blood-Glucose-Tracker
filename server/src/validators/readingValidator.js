
const VALID_TIME_SLOTS = [
  "morning",
  "after_breakfast",
  "after_lunch",
  "after_dinner"
];

const getToday = () => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  const parts = formatter.formatToParts(new Date());

  const year = parts.find(p => p.type === "year").value;
  const month = parts.find(p => p.type === "month").value;
  const day = parts.find(p => p.type === "day").value;

  return `${year}-${month}-${day}`;
};

const isValidDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date.startsWith("0000")
  ) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

const validateDate = (date) => {
  if (!isValidDate(date)) {
    return "Please enter a valid date in YYYY-MM-DD format.";
  }

  if (date > getToday()) {
    return "Reading date cannot be in the future.";
  }

  return null;
};

const validateReading = (data = {}) => {
  const {
    reading_date,
    time_slot,
    glucose_value
  } = data;

  if (!reading_date) {
    return "Reading date is required.";
  }

  const dateError = validateDate(reading_date);

  if (dateError) {
    return dateError;
  }

  if (!time_slot) {
    return "Time slot is required.";
  }

  if (!VALID_TIME_SLOTS.includes(time_slot)) {
    return "Please select a valid time slot.";
  }

  if (
    glucose_value === undefined ||
    glucose_value === null ||
    glucose_value === ""
  ) {
    return "Glucose value is required.";
  }

  if (!Number.isInteger(glucose_value)) {
    return "Glucose value must be a whole number.";
  }

  if (glucose_value < 40 || glucose_value > 600) {
    return "Glucose value must be between 40 and 600 mg/dL.";
  }

  return null;
};

const isValidId = (id) => {
  return (
    typeof id === "string" &&
    /^[1-9]\d*$/.test(id) &&
    Number(id) <= 2147483647
  );
};

module.exports = {
  VALID_TIME_SLOTS,
  getToday,
  isValidDate,
  validateDate,
  validateReading,
  isValidId
};
