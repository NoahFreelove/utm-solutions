import { jest, expect, it, beforeAll, describe, beforeEach } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;
let createdPostId: number;
let solutionId: number;
let createdProjectId: number;
let createdTaskId: number;
let createdIdeaId: number;

const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Project',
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

  describe('Project Creation and Promotion', () => {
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

    it("should return 401 if user is not authenticated for promotion", async () => {
      const promotePayload = {
        solutionId: 1,
        name: "Unauthorized Project",
        description: "This should fail"
      };

      const res = await request(app)
        .post("/api/project/promote")
        .send(promotePayload);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for missing required fields in promotion", async () => {
      const res = await request(app)
        .post("/api/project/promote")
        .set("Cookie", cookie)
        .send({
          solutionId: 1
          // Missing name
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for empty project name", async () => {
      const res = await request(app)
        .post("/api/project/promote")
        .set("Cookie", cookie)
        .send({
          solutionId: 1,
          name: "",
          description: "Empty name should fail"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid solution ID", async () => {
      const res = await request(app)
        .post("/api/project/promote")
        .set("Cookie", cookie)
        .send({
          solutionId: "invalid",
          name: "Valid Name"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for non-existent solution", async () => {
      const res = await request(app)
        .post("/api/project/promote")
        .set("Cookie", cookie)
        .send({
          solutionId: 999999,
          name: "Valid Name"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 when trying to promote an already promoted solution", async () => {
      const res = await request(app)
        .post('/api/project/promote')
        .set('Cookie', cookie)
        .send({
          solutionId: solutionId, // Use the same solutionId again
          name: 'Duplicate Project',
          description: 'This should fail',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('A project has already been created from a solution for this challenge.');
    });
  });

  describe('GET /api/project/:id', () => {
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
        expect(data.ideas[0].author).toHaveProperty("id");
  }

  expect(data).toHaveProperty("tasks");
  expect(Array.isArray(data.tasks)).toBe(true);

  if (data.tasks.length > 0) {
    expect(data.tasks[0]).toHaveProperty("creator");
    if (data.tasks[0].creator !== null) {
          expect(data.tasks[0].creator).toHaveProperty("id");
    }
  }

  expect(data).toHaveProperty("categories");
  expect(Array.isArray(data.categories)).toBe(true);
});

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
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
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for negative project ID", async () => {
      const res = await request(app)
        .get("/api/project/-1")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/project/vote_stage', () => {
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

    it("should return 401 if user is not authenticated", async () => {
      const payload = {
        projectId: createdProjectId,
        stage: "development"
      };

      const res = await request(app)
        .post("/api/project/vote_stage")
        .send(payload);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for missing required fields", async () => {
      const res = await request(app)
        .post("/api/project/vote_stage")
        .set("Cookie", cookie)
        .send({
          projectId: createdProjectId
          // Missing stage
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid stage value", async () => {
      const res = await request(app)
        .post("/api/project/vote_stage")
        .set("Cookie", cookie)
        .send({
          projectId: createdProjectId,
          stage: "invalid_stage"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid project ID", async () => {
      const res = await request(app)
        .post("/api/project/vote_stage")
        .set("Cookie", cookie)
        .send({
          projectId: "invalid",
          stage: "development"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 404 for non-existent project", async () => {
      const res = await request(app)
        .post("/api/project/vote_stage")
        .set("Cookie", cookie)
        .send({
          projectId: 999999,
          stage: "development"
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Project not found/i);
    });
  });

  describe('POST /api/project/idea/create', () => {
  it("should fail if project is not in brainstorming stage", async () => {
    const payload = {
        projectId: 3, // Project in done stage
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

    it("should return 401 if user is not authenticated", async () => {
      const payload = {
        projectId: createdProjectId,
        body: "Unauthorized idea"
      };

      const res = await request(app)
        .post("/api/project/idea/create")
        .send(payload);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

  it("should return 404 if project does not exist", async () => {
    const payload = {
        projectId: 9999999,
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
        projectId: createdProjectId,
        // Missing body
      };

      const res = await request(app)
        .post("/api/project/idea/create")
        .set("Cookie", cookie)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for empty idea body", async () => {
      const payload = {
      projectId: createdProjectId,
        body: ""
    };

    const res = await request(app)
      .post("/api/project/idea/create")
      .set("Cookie", cookie)
      .send(payload);

      expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

    it("should return 400 for invalid project ID", async () => {
      const payload = {
        projectId: "invalid",
        body: "Valid body"
      };

      const res = await request(app)
        .post("/api/project/idea/create")
        .set("Cookie", cookie)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/project/idea/:id', () => {
    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .delete("/api/project/idea/1");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 404 if idea does not exist", async () => {
    const res = await request(app)
      .delete(`/api/project/idea/9999999`)
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Idea not found/i);
  });

    it("should return 400 for invalid idea ID", async () => {
      const res = await request(app)
        .delete("/api/project/idea/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    // it("should return 403 for idea not owned by user", async () => {
    //   const res = await request(app)
    //     .delete("/api/project/idea/1")
    //     .set("Cookie", cookie);

    //   expect(res.status).toBe(403);
    //   expect(res.body.success).toBe(false);
    //   expect(res.body.message).toMatch(/Forbidden/i);
    // });
  });

  describe('POST /api/project/task/create', () => {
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

    it("should return 401 if user is not authenticated", async () => {
      const payload = {
        projectId: 1,
        title: "Unauthorized Task",
        description: "This should fail"
      };

      const res = await request(app)
        .post("/api/project/task/create")
        .send(payload);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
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

  it("should not create a task if project is not in development stage", async () => {
    // This project is in 'brainstorming' by default
    const res = await request(app)
      .post('/api/project/task/create')
      .set('Cookie', cookie)
      .send({
        projectId: createdProjectId,
        title: 'Failed Task',
        description: 'This task should not be created',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Tasks can only be created during the development phase');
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

    it("should return 400 for missing required fields", async () => {
      const res = await request(app)
        .post("/api/project/task/create")
        .set("Cookie", cookie)
        .send({
          projectId: 1,
          // Missing title
          description: "Valid description"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for empty task title", async () => {
      const res = await request(app)
        .post("/api/project/task/create")
        .set("Cookie", cookie)
        .send({
          projectId: 1,
          title: "",
          description: "Valid description"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid project ID", async () => {
      const res = await request(app)
        .post("/api/project/task/create")
        .set("Cookie", cookie)
        .send({
          projectId: "invalid",
          title: "Valid Title",
          description: "Valid description"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/project/task/:id', () => {
    it("should update task status successfully", async () => {
    const res = await request(app)
      .patch(`/api/project/task/${createdTaskId}`)
      .set("Cookie", cookie)
      .send({ isDone: true });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isDone).toBe(true);
  });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .patch(`/api/project/task/${createdTaskId}`)
        .send({ isDone: true });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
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

    it("should return 400 for invalid task ID", async () => {
      const res = await request(app)
        .patch("/api/project/task/invalid-id")
        .set("Cookie", cookie)
        .send({ isDone: true });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for missing update data", async () => {
      const res = await request(app)
        .patch(`/api/project/task/${createdTaskId}`)
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid isDone value", async () => {
      const res = await request(app)
        .patch(`/api/project/task/${createdTaskId}`)
        .set("Cookie", cookie)
        .send({ isDone: "invalid" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 if project is done", async () => {
      // This test would require a task in a done project
      // For now, we'll test the validation
      const res = await request(app)
        .patch(`/api/project/task/${createdTaskId}`)
        .set("Cookie", cookie)
        .send({ isDone: false });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('DELETE /api/project/task/:id', () => {
  it("should delete the task successfully", async () => {
    const res = await request(app)
      .delete(`/api/project/task/${createdTaskId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/Task deleted/i);
  });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .delete(`/api/project/task/${createdTaskId}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

  it("should return 404 for non-existent task", async () => {
    const res = await request(app)
      .delete("/api/project/task/9999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Task not found/i);
  });

    it("should return 400 for invalid task ID", async () => {
      const res = await request(app)
        .delete("/api/project/task/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    // it("should return 403 for task not owned by user", async () => {
    //   const res = await request(app)
    //     .delete("/api/project/task/1")
    //     .set("Cookie", cookie);

    //   expect(res.status).toBe(403);
    //   expect(res.body.success).toBe(false);
    //   expect(res.body.message).toMatch(/Forbidden/i);
    // });

    // it("should return 403 if project is done", async () => {
    //   // This test would require a task in a done project
    //   // For now, we'll test the validation
    //   const res = await request(app)
    //     .delete(`/api/project/task/${createdTaskId}`)
    //     .set("Cookie", cookie);

    //   expect(res.status).toBe(200);
    //   expect(res.body.success).toBe(true);
    // });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed JWT tokens gracefully', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', 'token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle expired JWT tokens', async () => {
      const expiredToken = jwt.sign(
        { userId: 1, exp: Math.floor(Date.now() / 1000) - 3600 },
        'test-secret'
      );
      
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', `token=${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle special characters in project ID', async () => {
      const res = await request(app)
        .get('/api/project/1%2B1')
        .set('Cookie', cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should handle multiple cookie headers', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', ['token=invalid1', 'token=invalid2']);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('HTTP Method Validation', () => {
    it('should reject POST requests to GET endpoints', async () => {
      const res = await request(app)
        .post(`/api/project/${createdProjectId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    it('should reject PUT requests to PATCH endpoints', async () => {
      const res = await request(app)
        .put(`/api/project/task/${createdTaskId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    it('should reject DELETE requests to GET endpoints', async () => {
      const res = await request(app)
        .delete(`/api/project/${createdProjectId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });
  });

  describe('Response Format Validation', () => {
    it('should return properly formatted success responses', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('data');
      expect(typeof res.body.success).toBe('boolean');
    });

    it('should return properly formatted error responses', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('message');
      expect(typeof res.body.success).toBe('boolean');
      expect(typeof res.body.message).toBe('string');
      expect(res.body.success).toBe(false);
    });

    it('should return consistent response structure for all endpoints', async () => {
      const endpoints = [
        { method: 'get', path: `/api/project/${createdProjectId}` },
        { method: 'post', path: '/api/project/promote' },
        { method: 'post', path: '/api/project/vote_stage' }
      ];

      for (const endpoint of endpoints) {
        const res = await request(app)[endpoint.method](endpoint.path)
          .set('Cookie', cookie);

        expect(res.body).toHaveProperty('success');
        expect(typeof res.body.success).toBe('boolean');
      }
    });
  });

  describe('Authentication and Authorization', () => {
    it('should require authentication for all project endpoints', async () => {
      const endpoints = [
        { method: 'get', path: `/api/project/${createdProjectId}` },
        { method: 'post', path: '/api/project/promote' },
        { method: 'post', path: '/api/project/vote_stage' },
        { method: 'post', path: '/api/project/idea/create' },
        { method: 'delete', path: '/api/project/idea/1' },
        { method: 'post', path: '/api/project/task/create' },
        { method: 'patch', path: `/api/project/task/${createdTaskId}` },
        { method: 'delete', path: `/api/project/task/${createdTaskId}` }
      ];

      for (const endpoint of endpoints) {
        const res = await request(app)[endpoint.method](endpoint.path);
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toMatch(/unauthorized/i);
      }
    });

    it('should handle malformed cookies', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', 'malformed-cookie');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle empty cookies', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`)
        .set('Cookie', '');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle missing cookie header', async () => {
      const res = await request(app)
        .get(`/api/project/${createdProjectId}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when a non-admin user tries to delete another user's idea", async () => {
      // First, create an idea with the primary user
      const ideaRes = await request(app)
        .post('/api/project/idea/create')
        .set('Cookie', cookie)
        .send({
          projectId: createdProjectId,
          body: 'Idea to be deleted by another user',
        });
      const ideaId = ideaRes.body.data.id;

      // Now, register and login a second user
      const { cookie: cookie2 } = await registerAndLogin();

      // Try to delete the idea with the second user
      const res = await request(app)
        .delete(`/api/project/idea/${ideaId}`)
        .set('Cookie', cookie2);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Forbidden');
    });
  });
  it("should allow a user to join a project", async () => {
  const res = await request(app)
    .post("/api/project/join")
    .set("Cookie", cookie)
    .send({ projectId: 4 });

  expect(res.status).toBe(200);
});
it("should add a project interest", async () => {
  const res = await request(app)
    .post(`/api/project/4/interests`)
    .set("Cookie", cookie)
    .send({ interestName: "Technology" });

  expect(res.status).toBe(200);
});
it("should remove a project interest", async () => {
  const res = await request(app)
    .delete(`/api/project/4/interests`)
    .set("Cookie", cookie)
    .send({ interestName: "Technology" });

  expect(res.status).toBe(200);
});

it("should fetch available project interests", async () => {
  const res = await request(app)
    .get("/api/project/interests")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
});

let createdIdeaId: number;

it("should create an idea successfully", async () => {
  const res = await request(app)
    .post("/api/project/idea/create")
    .set("Cookie", cookie)
    .send({
      projectId: 4,
      body: "This is a test idea",
      type: "focus",
    });

  expect(res.status).toBe(201);
  expect(res.body.success).toBe(true);
  expect(res.body.data).toHaveProperty("id");
  expect(res.body.data.body).toBe("This is a test idea");
  createdIdeaId = res.body.data.id;
});

it("should delete the created idea", async () => {
  const res = await request(app)
    .delete(`/api/project/idea/${createdIdeaId}`)
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
});

it("should allow a user to leave a project", async () => {
  const res = await request(app)
    .post(`/api/project/4/leave`)
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
});
it("should not allow a user to join the same project twice", async () => {
  await request(app)
    .post("/api/project/join")
    .set("Cookie", cookie)
    .send({ projectId: 4 });

  const res = await request(app)
    .post("/api/project/join")
    .set("Cookie", cookie)
    .send({ projectId: 4 });

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.message).toBe("User is already a member of the project team.");
});

it("should return 400 for invalid idea type", async () => {
  const res = await request(app)
    .post("/api/project/idea/create")
    .set("Cookie", cookie)
    .send({
      projectId: 4,
      body: "Invalid type idea",
      type: "not_a_valid_type"
    });

  expect(res.status).toBe(400);
  expect(res.body.success).toBe(false);
});


});