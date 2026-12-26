
const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../src/app");
const pool = require("../src/config/db");

describe("Authentication API", () => {
  const user = {
    name: "Test User",
    email: "test@example.com",
    password: "Test@123"
  };

  const registerUser = () => {
    return request(app)
      .post("/api/auth/register")
      .send(user);
  };

  test("registers a new user", async () => {
    const response = await registerUser();

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(user.email);

    expect(
      response.body.user.password_hash
    ).toBeUndefined();
  });

  test("stores a hashed password", async () => {
    await registerUser();

    const result = await pool.query(
      "SELECT password_hash FROM users WHERE email = $1",
      [user.email]
    );

    const hash = result.rows[0].password_hash;

    expect(hash).not.toBe(user.password);

    expect(
      await bcrypt.compare(user.password, hash)
    ).toBe(true);
  });

  test("rejects duplicate email registration", async () => {
    await registerUser();

    const response = await registerUser();

    expect(response.statusCode).toBe(409);
  });

  test("rejects an invalid email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...user,
        email: "invalid-email"
      });

    expect(response.statusCode).toBe(400);
  });

  test("rejects a short password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...user,
        password: "123"
      });

    expect(response.statusCode).toBe(400);
  });

  test("rejects a missing name", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        ...user,
        name: ""
      });

    expect(response.statusCode).toBe(400);
  });

  test("logs in with valid credentials", async () => {
    await registerUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: user.password
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(typeof response.body.token).toBe("string");
  });

  test("rejects an incorrect password", async () => {
    await registerUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: "WrongPassword"
      });

    expect(response.statusCode).toBe(401);
  });

  test("rejects an unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: user.password
      });

    expect(response.statusCode).toBe(401);
  });

  test("returns the authenticated user", async () => {
    await registerUser();

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: user.password
      });

    const response = await request(app)
      .get("/api/auth/me")
      .set(
        "Authorization",
        `Bearer ${login.body.token}`
      );

    expect(response.statusCode).toBe(200);
    expect(response.body.user.email).toBe(user.email);
  });

  test("rejects a missing token", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.statusCode).toBe(401);
  });

  test("rejects an invalid token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-token");

    expect(response.statusCode).toBe(401);
  });
});
