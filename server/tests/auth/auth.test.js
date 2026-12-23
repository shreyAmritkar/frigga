
const request = require("supertest");
const app = require("../../src/app");

describe("Authentication API", () => {
  const user = {
    name: "Test User",
    email: "test@example.com",
    password: "Password123"
  };

  test("registers a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(user.email);
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  test("rejects duplicate registration", async () => {
    await request(app).post("/api/auth/register").send(user);

    const response = await request(app)
      .post("/api/auth/register")
      .send(user);

    expect(response.status).toBe(409);
  });

  test("logs in with valid credentials", async () => {
    await request(app).post("/api/auth/register").send(user);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: user.password
      });

    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  test("rejects invalid credentials", async () => {
    await request(app).post("/api/auth/register").send(user);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: "WrongPassword123"
      });

    expect(response.status).toBe(401);
  });

  test("returns current user with valid cookie", async () => {
    const agent = request.agent(app);

    await agent.post("/api/auth/register").send(user);

    const response = await agent.get("/api/auth/me");

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(user.email);
  });

  test("rejects unauthenticated current-user request", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  test("logs out successfully", async () => {
    const agent = request.agent(app);

    await agent.post("/api/auth/register").send(user);

    const response = await agent.post("/api/auth/logout");

    expect(response.status).toBe(200);
  });
});
