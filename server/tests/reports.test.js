
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");

describe("Reports API", () => {
  let token;
  let userId;

  beforeEach(async () => {
    const registration = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Report Test User",
        email: "reports@example.com",
        password: "Test@123"
      });

    expect(registration.statusCode).toBe(201);

    userId = registration.body.user.id;

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: "reports@example.com",
        password: "Test@123"
      });

    expect(login.statusCode).toBe(200);

    token = login.body.token;

    const readings = [
      ["2024-11-24", "morning", 100],
      ["2024-11-24", "after_lunch", 150],
      ["2024-11-30", "after_dinner", 140],

      ["2024-12-01", "morning", 110],
      ["2024-12-20", "after_lunch", 130],

      ["2024-12-24", "morning", 105],
      ["2024-12-24", "after_breakfast", 142],
      ["2024-12-24", "after_lunch", 156],
      ["2024-12-24", "after_dinner", 134],

      ["2024-12-25", "morning", 200]
    ];

    for (const [date, slot, value] of readings) {
      await pool.query(
        `INSERT INTO readings
          (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, $2, $3, $4)`,
        [userId, date, slot, value]
      );
    }
  });

  const getReport = (
    type,
    date = "2024-12-24"
  ) => {
    return request(app)
      .get(`/api/reports/${type}`)
      .query({ date })
      .set("Authorization", `Bearer ${token}`);
  };

  test("calculates daily report statistics", async () => {
    const response = await getReport("daily");

    expect(response.statusCode).toBe(200);

    expect(response.body.report.statistics).toMatchObject({
      count: 4,
      max: 156,
      min: 105,
      avg: 134.3
    });

    expect(response.body.report.readings).toHaveLength(4);
  });

  test("calculates month-to-date statistics", async () => {
    const response = await getReport("month-to-date");

    expect(response.statusCode).toBe(200);

    expect(response.body.report.statistics).toMatchObject({
      count: 6,
      max: 156,
      min: 105,
      avg: 129.5
    });
  });

  test("calculates previous month statistics", async () => {
    const response = await getReport("monthly");

    expect(response.statusCode).toBe(200);

    expect(response.body.report.statistics).toMatchObject({
      count: 3,
      max: 150,
      min: 100,
      avg: 130
    });
  });

  test("handles previous month across year boundary", async () => {
    const response = await getReport(
      "monthly",
      "2025-01-15"
    );

    expect(response.statusCode).toBe(200);

    expect(response.body.report.statistics).toMatchObject({
      count: 7,
      max: 200,
      min: 105,
      avg: 139.6
    });
  });

  test("returns empty statistics for no readings", async () => {
    const response = await getReport(
      "daily",
      "2024-10-01"
    );

    expect(response.statusCode).toBe(200);

    expect(response.body.report.statistics).toMatchObject({
      count: 0,
      max: null,
      min: null,
      avg: null
    });

    expect(response.body.report.readings).toHaveLength(0);
  });

  test("rejects an invalid report date", async () => {
    const response = await getReport(
      "daily",
      "2024-02-30"
    );

    expect(response.statusCode).toBe(400);
  });

  test("rejects a future report date", async () => {
    const response = await getReport(
      "daily",
      "9999-12-31"
    );

    expect(response.statusCode).toBe(400);
  });

  test("rejects unauthenticated reports", async () => {
    const response = await request(app)
      .get("/api/reports/daily")
      .query({ date: "2024-12-24" });

    expect(response.statusCode).toBe(401);
  });

  test("isolates reports between users", async () => {
    const secondUser = {
      name: "Second User",
      email: "second@example.com",
      password: "Test@123"
    };

    const registration = await request(app)
      .post("/api/auth/register")
      .send(secondUser);

    expect(registration.statusCode).toBe(201);

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: secondUser.email,
        password: secondUser.password
      });

    expect(login.statusCode).toBe(200);

    for (const type of [
      "daily",
      "month-to-date",
      "monthly"
    ]) {
      const response = await request(app)
        .get(`/api/reports/${type}`)
        .query({ date: "2024-12-24" })
        .set(
          "Authorization",
          `Bearer ${login.body.token}`
        );

      expect(response.statusCode).toBe(200);
      expect(response.body.report.statistics.count).toBe(0);
    }
  });
});
