
const {
  validateReading,
  validateDate,
  isValidId,
  getToday
} = require("../src/validators/readingValidator");

describe("Reading validation", () => {
  const validReading = {
    reading_date: "2024-01-15",
    time_slot: "morning",
    glucose_value: 120
  };

  test("accepts a valid reading", () => {
    expect(
      validateReading(validReading)
    ).toBeNull();
  });

  test.each([40, 120, 600])(
    "accepts glucose value %i",
    (value) => {
      expect(
        validateReading({
          ...validReading,
          glucose_value: value
        })
      ).toBeNull();
    }
  );

  test.each([39, 601, -10, 120.5, "120", null])(
    "rejects invalid glucose value %p",
    (value) => {
      expect(
        validateReading({
          ...validReading,
          glucose_value: value
        })
      ).not.toBeNull();
    }
  );

  test("rejects a missing reading date", () => {
    expect(
      validateReading({
        ...validReading,
        reading_date: ""
      })
    ).not.toBeNull();
  });

  test("rejects an invalid time slot", () => {
    expect(
      validateReading({
        ...validReading,
        time_slot: "midnight"
      })
    ).not.toBeNull();
  });

  test("rejects a future date", () => {
    expect(
      validateDate("9999-12-31")
    ).not.toBeNull();
  });

  test("accepts today's date", () => {
    expect(
      validateDate(getToday())
    ).toBeNull();
  });

  test("rejects an invalid calendar date", () => {
    expect(
      validateDate("2024-02-30")
    ).not.toBeNull();
  });

  test("accepts a valid leap-year date", () => {
    expect(
      validateDate("2024-02-29")
    ).toBeNull();
  });

  test("accepts a valid reading ID", () => {
    expect(isValidId("1")).toBe(true);
  });

  test.each(["0", "-1", "abc", "1.5"])(
    "rejects invalid ID %s",
    (id) => {
      expect(isValidId(id)).toBe(false);
    }
  );
});
