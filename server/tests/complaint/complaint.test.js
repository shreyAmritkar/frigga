
const request = require("supertest");
const app = require("../../src/app");

describe("Complaint API", () => {
    const createUser = async (email) => {
        const agent = request.agent(app);

        await agent.post("/api/auth/register").send({
            name: "Test User",
            email,
            password: "Password123"
        });

        return agent;
    };

    test("creates and retrieves a complaint", async () => {
        const owner = await createUser("complaint-owner@test.com");

        const workspace = await owner.post("/api/workspaces").send({
            name: "Complaint Test",
            type: "EDUCATIONAL"
        });

        const workspaceId = workspace.body.workspace._id;

        const created = await owner
            .post(`/api/workspaces/${workspaceId}/complaints`)
            .send({
                title: "Water leakage in bathroom",
                description: "Water is leaking continuously from the bathroom ceiling.",
                category: "MAINTENANCE",
                priority: "HIGH"
            });

        expect(created.status).toBe(201);

        const list = await owner.get(
            `/api/workspaces/${workspaceId}/complaints`
        );

        expect(list.status).toBe(200);
        expect(list.body.complaints).toHaveLength(1);
    });

    test("prevents non-members from accessing complaints", async () => {
        const owner = await createUser("complaint-owner2@test.com");
        const outsider = await createUser("complaint-outsider@test.com");

        const workspace = await owner.post("/api/workspaces").send({
            name: "Private Complaint Test",
            type: "CORPORATE"
        });

        const response = await outsider.get(
            `/api/workspaces/${workspace.body.workspace._id}/complaints`
        );

        expect(response.status).toBe(403);
    });

    test("allows owner to change complaint status", async () => {
        const owner = await createUser("complaint-owner3@test.com");

        const workspace = await owner.post("/api/workspaces").send({
            name: "Status Test",
            type: "RESIDENTIAL"
        });

        const workspaceId = workspace.body.workspace._id;

        const created = await owner
            .post(`/api/workspaces/${workspaceId}/complaints`)
            .send({
                title: "Broken corridor light",
                description: "The light in the main corridor is not working.",
                category: "FACILITIES",
                priority: "MEDIUM"
            });

        const complaintId = created.body.complaint._id;

        const response = await owner
            .patch(`/api/workspaces/${workspaceId}/complaints/${complaintId}/status`)
            .send({ status: "IN_PROGRESS" });

        expect(response.status).toBe(200);
        expect(response.body.complaint.status).toBe("IN_PROGRESS");
    });

    test("rejects an invalid status transition", async () => {
        const owner = await createUser("complaint-owner4@test.com");

        const workspace = await owner.post("/api/workspaces").send({
            name: "Transition Test",
            type: "EDUCATIONAL"
        });

        const workspaceId = workspace.body.workspace._id;

        const created = await owner
            .post(`/api/workspaces/${workspaceId}/complaints`)
            .send({
                title: "Broken classroom fan",
                description: "The fan in classroom 101 is not working.",
                category: "FACILITIES"
            });

        const response = await owner
            .patch(`/api/workspaces/${workspaceId}/complaints/${created.body.complaint._id}/status`)
            .send({ status: "CLOSED" });

        expect(response.status).toBe(400);
    });

    test("allows a member to add a comment", async () => {
        const owner = await createUser("complaint-owner5@test.com");
        const member = await createUser("complaint-member5@test.com");

        const workspace = await owner.post("/api/workspaces").send({
            name: "Comment Test",
            type: "EDUCATIONAL"
        });

        const workspaceId = workspace.body.workspace._id;

        await member.post("/api/workspaces/join").send({
            inviteCode: workspace.body.inviteCode
        });

        const created = await owner
            .post(`/api/workspaces/${workspaceId}/complaints`)
            .send({
                title: "Damaged library chair",
                description: "A chair in the library has a broken leg.",
                category: "FACILITIES"
            });

        const response = await member
            .post(`/api/workspaces/${workspaceId}/complaints/${created.body.complaint._id}/comments`)
            .send({ message: "I noticed this issue yesterday." });

        expect(response.status).toBe(201);
    });

    test("should prevent a member from editing another member's complaint", async () => {
        const owner = await createUser("complaint-owner-security@test.com");
        const member = await createUser("complaint-member-security@test.com");

        const created = await owner.post("/api/workspaces").send({
            name: "Complaint Security Test",
            type: "CORPORATE"
        });

        const workspaceId = created.body.workspace._id;

        await member.post("/api/workspaces/join").send({
            inviteCode: created.body.inviteCode
        });

        const complaint = await owner.post(
            `/api/workspaces/${workspaceId}/complaints`
        ).send({
            title: "Original complaint",
            description: "Original description",
            category: "MAINTENANCE",
            priority: "HIGH"
        });

        const response = await member.patch(
            `/api/workspaces/${workspaceId}/complaints/${complaint.body.complaint._id}`
        ).send({
            title: "Unauthorized modification"
        });

        expect(response.status).toBe(403);
    });

    test("should prevent users from accessing complaints in another workspace", async () => {
        const owner1 = await createUser("workspace-owner1@test.com");
        const owner2 = await createUser("workspace-owner2@test.com");

        const workspace1 = await owner1.post("/api/workspaces").send({
            name: "Workspace One",
            type: "CORPORATE"
        });

        const workspace2 = await owner2.post("/api/workspaces").send({
            name: "Workspace Two",
            type: "EDUCATIONAL"
        });

        const response = await owner1.get(
            `/api/workspaces/${workspace2.body.workspace._id}/complaints`
        );

        expect(response.status).toBe(403);
    });

    test("should reject unauthenticated complaint access", async () => {
        const response = await request(app).get(
            "/api/workspaces/507f1f77bcf86cd799439011/complaints"
        );

        expect(response.status).toBe(401);
    });

    test("should reject invalid complaint IDs", async () => {
        const user = await createUser("invalid-complaint@test.com");

        const workspace = await user.post("/api/workspaces").send({
            name: "Invalid Complaint Test",
            type: "CORPORATE"
        });

        const response = await user.get(
            `/api/workspaces/${workspace.body.workspace._id}/complaints/not-a-valid-id`
        );

        expect(response.status).toBe(400);
    });

});
