import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;
let createdPostId: number;
let solutionId: number;
let createdProjectId: number;
let createdTaskId: number;

const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Post',
    last_name: 'Tester',
    anonAlias: 'anonTester',
  });

  const loginRes = await request(app).post('/api/auth/login').send({
    email,
    password,
  });

  return {
    cookie: loginRes.headers['set-cookie'],
    email,
  };
};

describe("Project Controller", () => { 
  beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

      it("should create a post", async () => {
    const res = await request(app)
      .post("/api/post/create")
      .set("Cookie", cookie)
      .send({
        title: "How to Build a Healthy Habit",
        bodyMd: "## Start small\nConsistency is more important than intensity.",
        type: "challenge",
        isAnonymous: false,
        categories: ["Technology"]
    });

    createdPostId = res.body.data.id;

    expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.bodyMd).toBe("## Start small\nConsistency is more important than intensity.");
  });

    it('should create a solution for a challenge', async () => {

        const response = await request(app)
            .post('/api/solution')
            .set('Cookie', cookie)
            .send({
                challengeId: createdPostId,
                bodyMd: '## Test solution content',
                isAnonymous: true,
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        expect(response.body.challengeId).toBe(createdPostId);
        expect(response.body.bodyMd).toContain('Test solution content');
        expect(response.body.isAnonymous).toBe(true);
        solutionId = response.body.id;
    });

  it("should promote a solution to a project successfully", async () => {
  const promotePayload = {
    solutionId,
    name: "My Promoted Project",
    description: "This is now a full project based on a solution."
  };

  const res = await request(app)
    .post("/api/project/promote")
    .set("Cookie", cookie)
    .send(promotePayload);

  expect(res.status).toBe(201);
  expect(res.body.success).toBe(true);
  expect(res.body.data).toHaveProperty("id");
  expect(res.body.data).toHaveProperty("name", promotePayload.name);
  expect(res.body.data).toHaveProperty("description", promotePayload.description);
  createdProjectId = res.body.data.id;
});

it("should return project data successfully", async () => {
  const projectId = createdProjectId;

  const res = await request(app)
    .get(`/api/project/${projectId}`)
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);

  const data = res.body.data;

  expect(data).toHaveProperty("id", projectId);
  expect(data).toHaveProperty("team");
  expect(data).toHaveProperty("ideas");
  expect(Array.isArray(data.ideas)).toBe(true);

  if (data.ideas.length > 0) {
    expect(data.ideas[0]).toHaveProperty("author");
    expect(data.ideas[0].author).toHaveProperty("userId");
  }

  expect(data).toHaveProperty("tasks");
  expect(Array.isArray(data.tasks)).toBe(true);

  if (data.tasks.length > 0) {
    expect(data.tasks[0]).toHaveProperty("creator");
    if (data.tasks[0].creator !== null) {
      expect(data.tasks[0].creator).toHaveProperty("userId");
    }
  }

  expect(data).toHaveProperty("categories");
  expect(Array.isArray(data.categories)).toBe(true);
});

it("should return 404 if project is not found", async () => {
  const res = await request(app)
    .get("/api/project/999999")
    .set("Cookie", cookie);

  expect(res.status).toBe(404);
  expect(res.body).toEqual({
    success: false,
    message: "Project not found"
  });
});

it("should return 400 for invalid project ID format", async () => {
  const res = await request(app)
    .get("/api/project/notanumber")
    .set("Cookie", cookie);

  expect(res.status).toBe(400);
});

it("should reject invalid stage transition from brainstorming to done", async () => {
  const payload = {
    projectId: createdProjectId,
    stage: "done"
  };

  const res = await request(app)
    .post("/api/project/vote_stage")
    .set("Cookie", cookie)
    .send(payload);

  expect(res.status).toBe(403);
  expect(res.body).toEqual({
    success: false,
    message: "Invalid stage transition"
  });
});

// it("should record a stage vote successfully without advancing the project", async () => {
//   const payload = {
//     projectId: createdProjectId,
//     stage: "development"
//   };

//   const res = await request(app)
//     .post("/api/project/vote_stage")
//     .set("Cookie", cookie)
//     .send(payload);

//   expect(res.status).toBe(200);
//   expect(res.body.success).toBe(true);
//   expect(res.body.message).toMatch(/Vote recorded|Project advanced to development stage/);
// });

it("should reject vote if project is already done", async () => {
  const payload = {
    projectId: 3,
    stage: "done"
  };

  const res = await request(app)
    .post("/api/project/vote_stage")
    .set("Cookie", cookie)
    .send(payload);

  expect(res.status).toBe(403);
  expect(res.body).toEqual({
    success: false,
    message: "Project is already done"
  });
});

  // it("should create a project idea during brainstorming", async () => {
  //   const payload = {
  //     projectId: createdProjectId,
  //     body: "An idea to make the app use AI for better recommendations."
  //   };

  //   const res = await request(app)
  //     .post("/api/project/idea/create")
  //     .set("Cookie", cookie)
  //     .send(payload);

  //   expect(res.status).toBe(201);
  //   expect(res.body.success).toBe(true);
  //   expect(res.body.data).toHaveProperty("id");
  //   expect(res.body.data.body).toBe(payload.body);
  // });

  it("should fail if project is not in brainstorming stage", async () => {
    // Optionally create or update a project to be in "development" stage
    const payload = {
      projectId: 3, // set up in a beforeAll or factory
      body: "This should not be accepted"
    };

    const res = await request(app)
      .post("/api/project/idea/create")
      .set("Cookie", cookie)
      .send(payload);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/brainstorming/i);
  });

  it("should return 404 if project does not exist", async () => {
    const payload = {
      projectId: 9999999, // some fake project ID
      body: "This idea should fail"
    };

    const res = await request(app)
      .post("/api/project/idea/create")
      .set("Cookie", cookie)
      .send(payload);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Project not found/i);
  });

  it("should return 400 if input is invalid", async () => {
    const payload = {
      // missing projectId or body
      projectId: createdProjectId,
    };

    const res = await request(app)
      .post("/api/project/idea/create")
      .set("Cookie", cookie)
      .send(payload);

    expect(res.status).toBe(400); // assuming your enforceSchema sends 400 on invalid input
    expect(res.body.success).toBe(false);
  });

    it("should return 404 if idea does not exist", async () => {
    const res = await request(app)
      .delete(`/api/project/idea/9999999`)
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Idea not found/i);
  });

    it("should create a task successfully during development stage", async () => {
    const payload = {
      projectId: 1,
      title: "Test Task",
      description: "This is a task created during development"
    };

    const res = await request(app)
      .post("/api/project/task/create")
      .set("Cookie", cookie)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("id");
    expect(res.body.data.title).toBe(payload.title);
    createdTaskId = res.body.data.id;
  });

  it("should return 403 if project is not in development stage", async () => {
    const res = await request(app)
      .post("/api/project/task/create")
      .set("Cookie", cookie)
      .send({
        projectId: 3, // Project is in done stage
        title: "Should Fail",
        description: "Because project is not in development"
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Tasks can only be created/i);
  });

  it("should return 404 if project does not exist", async () => {
    const res = await request(app)
      .post("/api/project/task/create")
      .set("Cookie", cookie)
      .send({
        projectId: 9999999,
        title: "Ghost Task",
        description: "Non-existent project"
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Project not found/i);
  });

    it("should update task status successfully", async () => {
    const res = await request(app)
      .patch(`/api/project/task/${createdTaskId}`)
      .set("Cookie", cookie)
      .send({ isDone: true });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isDone).toBe(true);
  });

  it("should return 404 if task not found", async () => {
    const res = await request(app)
      .patch(`/api/project/task/999999`)
      .set("Cookie", cookie)
      .send({ isDone: true });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Task not found/i);
  });

  it("should delete the task successfully", async () => {
    const res = await request(app)
      .delete(`/api/project/task/${createdTaskId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/Task deleted/i);
  });

  it("should return 404 for non-existent task", async () => {
    const res = await request(app)
      .delete("/api/project/task/9999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Task not found/i);
  });

})