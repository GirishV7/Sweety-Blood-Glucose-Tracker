const request = require("supertest");
const app = require("../src/app");

describe("Glucose readings API", () => {
  let token;

  const reading = {
    reading_date: "2024-01-15",
    time_slot: "morning",
    glucose_value: 120,
  };

  const createUserAndLogin = async (email) => {
    const user = {
      name: "Test User",
      email,
      password: "Test@123",
    };

    const registration = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(registration.statusCode).toBe(201);

    const login = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: user.password,
    });

    expect(login.statusCode).toBe(200);

    return login.body.token;
  };

  beforeEach(async () => {
    token = await createUserAndLogin("user1@example.com");
  });

  const createReading = (data = reading) => {
    return request(app)
      .post("/api/readings")
      .set("Authorization", `Bearer ${token}`)
      .send(data);
  };

  test("creates a glucose reading", async () => {
    const response = await createReading();

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);

    expect(response.body.reading.glucose_value).toBe(120);
  });

  test("retrieves user readings", async () => {
    await createReading();

    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.readings).toHaveLength(1);
  });

  test("filters readings by date", async () => {
    await createReading();

    await createReading({
      ...reading,
      reading_date: "2024-01-16",
    });

    const response = await request(app)
      .get("/api/readings")
      .query({ date: "2024-01-15" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.readings).toHaveLength(1);

    expect(response.body.readings[0].reading_date).toBe("2024-01-15");
  });

  test("updates an existing reading", async () => {
    const created = await createReading();
    const id = created.body.reading.id;

    const response = await request(app)
      .put(`/api/readings/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...reading,
        glucose_value: 140,
      });

    expect(response.statusCode).toBe(200);

    expect(response.body.reading.glucose_value).toBe(140);
  });

  test("deletes an existing reading", async () => {
    const created = await createReading();
    const id = created.body.reading.id;

    const response = await request(app)
      .delete(`/api/readings/${id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);

    const remaining = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(remaining.body.readings).toHaveLength(0);
  });

  test("rejects duplicate daily slots", async () => {
    await createReading();

    const response = await createReading();

    expect(response.statusCode).toBe(409);
  });

  test("allows all four daily slots", async () => {
    const slots = ["morning", "after_breakfast", "after_lunch", "after_dinner"];

    for (const time_slot of slots) {
      const response = await createReading({
        ...reading,
        time_slot,
      });

      expect(response.statusCode).toBe(201);
    }

    const fifth = await createReading();

    expect(fifth.statusCode).toBe(409);
  });

  test.each([39, 601, 120.5])(
    "rejects invalid glucose value %p",
    async (value) => {
      const response = await createReading({
        ...reading,
        glucose_value: value,
      });

      expect(response.statusCode).toBe(400);
    },
  );

  test.each([40, 600])("accepts boundary glucose value %p", async (value) => {
    const response = await createReading({
      ...reading,
      glucose_value: value,
    });

    expect(response.statusCode).toBe(201);
  });

  test("rejects future reading dates", async () => {
    const response = await createReading({
      ...reading,
      reading_date: "9999-12-31",
    });

    expect(response.statusCode).toBe(400);
  });

  test("rejects an invalid time slot", async () => {
    const response = await createReading({
      ...reading,
      time_slot: "midnight",
    });

    expect(response.statusCode).toBe(400);
  });

  test("rejects unauthenticated requests", async () => {
    const response = await request(app).get("/api/readings");

    expect(response.statusCode).toBe(401);
  });

  test("returns 404 for a missing reading", async () => {
    const response = await request(app)
      .delete("/api/readings/999999")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(404);
  });

  test("prevents access to another user's readings", async () => {
    const created = await createReading();
    const id = created.body.reading.id;

    const secondToken = await createUserAndLogin("user2@example.com");

    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${secondToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.readings).toHaveLength(0);

    const update = await request(app)
      .put(`/api/readings/${id}`)
      .set("Authorization", `Bearer ${secondToken}`)
      .send({
        ...reading,
        glucose_value: 200,
      });

    expect(update.statusCode).toBe(404);

    const deletion = await request(app)
      .delete(`/api/readings/${id}`)
      .set("Authorization", `Bearer ${secondToken}`);

    expect(deletion.statusCode).toBe(404);

    const owner = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(owner.body.readings).toHaveLength(1);

    expect(owner.body.readings[0].glucose_value).toBe(120);
  });
});
