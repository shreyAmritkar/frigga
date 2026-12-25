const request = require("supertest");
const app = require("../../src/app");

const createUser = async (email) => {
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/register")
    .send({ name: "Test User", email, password: "Password123" });
  return { agent, id: res.body.user.id };
};

const setup = async () => {
  const owner = await createUser("flow-owner@test.com");
  const member = await createUser("flow-member@test.com");
  const created = await owner.agent
    .post("/api/workspaces")
    .send({ name: "Flow", type: "CORPORATE" });
  const workspaceId = created.body.workspace._id;
  await member.agent
    .post("/api/workspaces/join")
    .send({ inviteCode: created.body.inviteCode });
  const base = `/api/workspaces/${workspaceId}`;
  const complaint = await member.agent.post(`${base}/complaints`).send({
    title: "Broken projector",
    description: "The projector in room 4 does not start.",
    category: "IT"
  });
  return { owner, member, base, oldCode: created.body.inviteCode, id: complaint.body.complaint._id };
};

describe("Complaint workflows", () => {
  test("health check is public", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
  });

  test("owner assigns and unassigns; dashboard counts it", async () => {
    const { owner, member, base, id } = await setup();
    const url = `${base}/complaints/${id}/assign`;

    const assigned = await owner.agent.patch(url).send({ assignedTo: member.id });
    expect(assigned.body.complaint.assignedTo._id).toBe(member.id);

    const dashboard = await member.agent.get(`${base}/dashboard`);
    expect(dashboard.body.dashboard.summary).toMatchObject({ total: 1, open: 1, assignedToMe: 1 });

    const cleared = await owner.agent.patch(url).send({ assignedTo: null });
    expect(cleared.body.complaint.assignedTo).toBeNull();
  });

  test("member cannot assign, and outsiders cannot be assigned", async () => {
    const { owner, member, base, id } = await setup();
    const outsider = await createUser("flow-outsider@test.com");
    const url = `${base}/complaints/${id}/assign`;

    expect((await member.agent.patch(url).send({ assignedTo: member.id })).status).toBe(403);
    expect((await owner.agent.patch(url).send({ assignedTo: outsider.id })).status).toBe(400);
  });

  test("creator can edit only while the complaint is open", async () => {
    const { owner, member, base, id } = await setup();
    const url = `${base}/complaints/${id}`;

    expect((await member.agent.patch(url).send({ title: "Projector is broken" })).status).toBe(200);
    await owner.agent.patch(`${url}/status`).send({ status: "IN_PROGRESS" });
    expect((await member.agent.patch(url).send({ title: "Another title" })).status).toBe(403);
  });

  test("page 2 of 12 complaints returns 2 results and total 12", async () => {
    const { member, base } = await setup();
    const url = `${base}/complaints`;

    for (let i = 0; i < 11; i++) {
      await member.agent.post(url).send({
        title: `Complaint ${i + 1}`,
        description: "Test description for pagination.",
        category: "IT"
      });
    }

    const res = await member.agent.get(`${url}?limit=10&page=2`);
    expect(res.status).toBe(200);
    expect(res.body.complaints).toHaveLength(2);
    expect(res.body.pagination.total).toBe(12);
  });

  test("only the owner can replace the invite code, and the old one stops working", async () => {
    const { owner, member, base, oldCode } = await setup();
    const late = await createUser("flow-late@test.com");

    expect((await member.agent.post(`${base}/invite-code`)).status).toBe(403);
    const fresh = await owner.agent.post(`${base}/invite-code`);
    const join = (inviteCode) => late.agent.post("/api/workspaces/join").send({ inviteCode });

    expect((await join(oldCode)).status).toBe(404);
    expect((await join(fresh.body.inviteCode)).status).toBe(200);
  });
});
