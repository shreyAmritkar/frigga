
const request = require("supertest");
const app = require("../../src/app");

describe("Workspace API", () => {
    const createUser = async (email) => {
        const agent = request.agent(app);

        await agent.post("/api/auth/register").send({
            name: "Test User",
            email,
            password: "Password123"
        });

        return agent;
    };

    test("creates a workspace and assigns OWNER role", async () => {
        const owner = await createUser("owner@test.com");

        const response = await owner
            .post("/api/workspaces")
            .send({
                name: "Test Campus",
                type: "EDUCATIONAL",
                description: "Testing workspace"
            });

        expect(response.status).toBe(201);
        expect(response.body.inviteCode).toBeDefined();

        const members = await owner.get(
            `/api/workspaces/${response.body.workspace._id}/members`
        );

        expect(members.status).toBe(200);
        expect(members.body.members[0].role).toBe("OWNER");
    });

    test("allows another user to join using invite code", async () => {
        const owner = await createUser("owner2@test.com");
        const member = await createUser("member@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Join Test",
            type: "CORPORATE"
        });

        const joined = await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        expect(joined.status).toBe(200);
    });

    test("prevents duplicate workspace membership", async () => {
        const owner = await createUser("owner3@test.com");
        const member = await createUser("member2@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Duplicate Test",
            type: "RESIDENTIAL"
        });

        await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        const duplicate = await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        expect(duplicate.status).toBe(409);
    });

    test("prevents non-members from viewing workspace", async () => {
        const owner = await createUser("owner4@test.com");
        const outsider = await createUser("outsider@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Private Workspace",
            type: "EDUCATIONAL"
        });

        const response = await outsider.get(
            `/api/workspaces/${created.body.workspace._id}`
        );

        expect(response.status).toBe(403);
    });

    test("allows owner to promote a member to MANAGER", async () => {
        const owner = await createUser("owner5@test.com");
        const member = await createUser("member3@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Role Test",
            type: "CORPORATE"
        });

        await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        const members = await owner.get(
            `/api/workspaces/${created.body.workspace._id}/members`
        );

        const target = members.body.members.find(
            m => m.user.email === "member3@test.com"
        );

        const response = await owner.patch(
            `/api/workspaces/${created.body.workspace._id}/members/${target._id}/role`
        ).send({ role: "MANAGER" });

        expect(response.status).toBe(200);
        expect(response.body.member.role).toBe("MANAGER");
    });

    test("should prevent a member from promoting themselves to manager", async () => {
        const owner = await createUser("owner-security@test.com");
        const member = await createUser("member-security@test.com");

        const workspaceRes = await owner.post("/api/workspaces").send({
            name: "Security Workspace",
            type: "CORPORATE",
            description: "Security testing"
        });

        const workspaceId = workspaceRes.body.workspace._id;

        await member.post("/api/workspaces/join").send({
            inviteCode: workspaceRes.body.inviteCode
        });

        const membersRes = await owner.get(
            `/api/workspaces/${workspaceId}/members`
        );

        const memberRecord = membersRes.body.members.find(
            (m) => m.user.email === "member-security@test.com"
        );

        const response = await member.patch(
            `/api/workspaces/${workspaceId}/members/${memberRecord._id}/role`
        ).send({ role: "MANAGER" });

        expect(response.status).toBe(403);
    });

    test("should prevent a manager from promoting a member to OWNER", async () => {
        const owner = await createUser("owner-manager@test.com");
        const manager = await createUser("manager-security@test.com");
        const member = await createUser("member-security2@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Manager Security Test",
            type: "CORPORATE"
        });

        const workspaceId = created.body.workspace._id;

        await manager.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        const members = await owner.get(
            `/api/workspaces/${workspaceId}/members`
        );

        const managerRecord = members.body.members.find(
            m => m.user.email === "manager-security@test.com"
        );

        const memberRecord = members.body.members.find(
            m => m.user.email === "member-security2@test.com"
        );

        await owner.patch(
            `/api/workspaces/${workspaceId}/members/${managerRecord._id}/role`
        ).send({ role: "MANAGER" });

        const response = await manager.patch(
            `/api/workspaces/${workspaceId}/members/${memberRecord._id}/role`
        ).send({ role: "OWNER" });

        expect(response.status).toBe(400);
    });

    test("should prevent a manager from changing another manager's role", async () => {
        const owner = await createUser("owner-manager2@test.com");
        const manager = await createUser("manager2-security@test.com");
        const member = await createUser("member3-security@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Role Protection Test",
            type: "CORPORATE"
        });

        const workspaceId = created.body.workspace._id;

        await manager.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        const members = await owner.get(
            `/api/workspaces/${workspaceId}/members`
        );

        const managerRecord = members.body.members.find(
            m => m.user.email === "manager2-security@test.com"
        );

        const memberRecord = members.body.members.find(
            m => m.user.email === "member3-security@test.com"
        );

        await owner.patch(
            `/api/workspaces/${workspaceId}/members/${managerRecord._id}/role`
        ).send({ role: "MANAGER" });

        const response = await manager.patch(
            `/api/workspaces/${workspaceId}/members/${memberRecord._id}/role`
        ).send({ role: "MEMBER" });

        expect(response.status).toBe(403);
    });

    test("should reject invalid workspace IDs", async () => {
        const user = await createUser("invalid-id@test.com");

        const response = await user.get(
            "/api/workspaces/not-a-valid-id"
        );

        expect(response.status).toBe(400);
    });


});
