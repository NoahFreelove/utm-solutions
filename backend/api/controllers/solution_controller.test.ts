import { jest, expect, beforeAll, beforeEach, it, describe } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;
let createdPostId: number;
let solutionIdToDelete: number;
let proToDeleteid: number;
const email = `newuser${Date.now()}@example.com`;
const email2 = `evenneweruser${Date.now()}@example.com`;
const password = 'Test@12345';

const registerAndLogin = async () => {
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

describe("Solution Controller", () => { 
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
        solutionIdToDelete = response.body.id;
    });

    it('should return 404 if challenge does not exist', async () => {
        const response = await request(app)
            .post('/api/solution')
            .set('Cookie', cookie)
            .send({
                challengeId: 999999,
                bodyMd: 'This should fail',
                isAnonymous: false,
            });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Challenge not found.');
    });

    it('should return 401 if unauthenticated', async () => {
        const response = await request(app)
            .post('/api/solution')
            .send({
                challengeId: createdPostId,
                bodyMd: 'Unauthenticated request',
            });

        expect(response.status).toBe(401);
    });

        it('should return 400 if schema is invalid', async () => {
        const response = await request(app)
            .post('/api/solution')
            .set('Cookie', cookie)
            .send({
                bodyMd: 'Missing challengeId',
            });

        expect(response.status).toBe(400);
    });

        it('should return all solutions for a seeded challenge ID', async () => {
        const seededChallengeId = createdPostId;

        const res = await request(app).get(`/api/solution/challenge/${seededChallengeId}`).set('Cookie', cookie);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        if (res.body.length > 0) {
            expect(res.body[0]).toHaveProperty('id');
            expect(res.body[0]).toHaveProperty('bodyMd');
        }
    });

    it('should return 200 and empty array for a challenge with no solutions', async () => {
        const emptyChallengeId = 30;

        const res = await request(app).get(`/api/solution/challenge/${emptyChallengeId}`).set('Cookie', cookie);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
    });

    it('should return 500 for invalid challenge ID (non-numeric)', async () => {
        const res = await request(app).get('/api/solution/challenge/not-a-number').set('Cookie', cookie);

        expect(res.status).toBe(500);
    });

    it('should create a pro argument for the solution', async () => {
        const res = await request(app)
            .post(`/api/solution/13/procon/`)
            .set('Cookie', cookie)
            .send({
                title: 'Well structured',
                bodyMd: 'The solution is clear and easy to follow.',
                type: 'pro',
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Well structured');
        expect(res.body.type).toBe('pro');
        proToDeleteid = res.body.id;
    });

    it('should create a con argument for the solution', async () => {
        const res = await request(app)
            .post(`/api/solution/13/procon/`)
            .set('Cookie', cookie)
            .send({
                title: 'Not Well structured',
                bodyMd: 'The solution is not clear or easy to follow.',
                type: 'con',
            });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Not Well structured');
        expect(res.body.type).toBe('con');
    });

    it('should return 404 if solution does not exist', async () => {
        const res = await request(app)
            .post('/api/solution/999999/procon/')
            .set('Cookie', cookie)
            .send({
                title: 'Invalid',
                bodyMd: 'Should not be created.',
                type: 'con',
            });

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: 'Solution not found.' });
    });

    it('should return 400 if body is invalid', async () => {
        const res = await request(app)
            .post(`/api/solution/13/procon/`)
            .set('Cookie', cookie)
            .send({
                title: '', // Invalid: title required
                type: 'pro',
            });

        expect(res.status).toBe(400);
    });

    //
    it('should delete the pro/con successfully', async () => {
        const res = await request(app)
            .delete(`/api/solution/procon/${proToDeleteid}`)
            .set('Cookie', cookie);

        expect(res.status).toBe(204);
        expect(res.body).toEqual({});
    });

    it('should return 404 if pro/con does not exist', async () => {
        const res = await request(app)
            .delete('/api/solution/procon/9999999')
            .set('Cookie', cookie);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: 'Pro/Con not found.' });
    });

    it('should cast a vote on a solution', async () => {
        const res = await request(app)
            .post(`/api/solution/13/vote`)
            .set('Cookie', cookie)
            .send({
                feedbackMd: 'Great idea!',
            });

        expect(res.status).toBe(201);
        expect(res.body).toEqual({ message: 'Vote cast successfully.' });
    });

    it('should remove an existing vote on the same solution', async () => {
        const res = await request(app)
            .post(`/api/solution/13/vote`)
            .set('Cookie', cookie)
            .send({
                feedbackMd: 'Great idea!',
            });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: 'Vote removed.' });
    });

        it('should return 404 if the solution does not exist', async () => {
        const res = await request(app)
            .post('/api/solution/999999/vote')
            .set('Cookie', cookie)
            .send({
                feedbackMd: 'Non-existent solution test',
            });

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: 'Solution not found.' });
    });

    it('should return 400 if request body fails schema validation', async () => {
        const res = await request(app)
            .post(`/api/solution/13/vote`)
            .set('Cookie', cookie)
            .send({ invalidField: 123 });

        expect(res.status).toBe(400); // Assuming enforceSchema returns 400
        expect(res.body).toHaveProperty('message');
    });
    
    it("should allow the author to delete their solution", async () => {
    const res = await request(app)
      .delete(`/api/solution/${solutionIdToDelete}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(204);
  });

   it("should return 404 for non-existent solution", async () => {
    const res = await request(app)
      .delete(`/api/solution/999999`) // Assuming this doesn't exist
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Solution not found.");
  });

  it("should update the body of a solution", async () => {
  const create = await request(app)
    .post("/api/solution")
    .set("Cookie", cookie)
    .send({
      challengeId: createdPostId,
      bodyMd: "Original body",
      isAnonymous: false,
    });

  const update = await request(app)
    .put(`/api/solution/${create.body.id}`)
    .set("Cookie", cookie)
    .send({
      bodyMd: "Updated body",
      isAnonymous: true,
    });

  expect(update.status).toBe(200);
  expect(update.body.bodyMd).toBe("Updated body");
  expect(update.body.isAnonymous).toBe(true);
});

it("should return 404 when updating a non-existent solution", async () => {
  const res = await request(app)
    .put(`/api/solution/999999`)
    .set("Cookie", cookie)
    .send({
      bodyMd: "Doesn't matter",
    });

  expect(res.status).toBe(404);
  expect(res.body.message).toBe("Solution not found.");
});
it("should update a pro/con entry", async () => {
  const create = await request(app)
    .post(`/api/solution/13/procon`)
    .set("Cookie", cookie)
    .send({
      title: "Old title",
      bodyMd: "Old content",
      type: "pro",
    });

  const res = await request(app)
    .put(`/api/solution/procon/${create.body.id}`)
    .set("Cookie", cookie)
    .send({
      title: "New title",
      bodyMd: "New content",
      type: "con",
    });

  expect(res.status).toBe(200);
  expect(res.body.title).toBe("New title");
  expect(res.body.type).toBe("con");
});
it("should return 400 if updating pro/con with invalid schema", async () => {
  const create = await request(app)
    .post(`/api/solution/13/procon`)
    .set("Cookie", cookie)
    .send({
      title: "Valid title",
      bodyMd: "Valid content",
      type: "pro",
    });

  const res = await request(app)
    .put(`/api/solution/procon/${create.body.id}`)
    .set("Cookie", cookie)
    .send({
      // Missing bodyMd and type
      title: "",
    });

  expect(res.status).toBe(400);
});
it("should get pros/cons for a given solution", async () => {
  const res = await request(app)
    .get(`/api/solution/13/procon`)
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
});

})