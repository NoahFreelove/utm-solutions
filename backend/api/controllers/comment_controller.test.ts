import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;
let postId = 54;
let createdCommentId: number;
let solutionId: number;
let createdPostId: number;
let createdProjectId: number;

const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Comment',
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

describe("Comment Controller", () => {
  beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

  it("should create a comment on a post", async () => {
    const res = await request(app)
      .post("/api/comment/post/create")
      .set("Cookie", cookie)
      .send({
        bodyMd: "This is a test comment",
        postId,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.bodyMd).toBe("This is a test comment");
    createdCommentId = res.body.data.id;
  });

  it("should get comments by post", async () => {
    const res = await request(app)
      .get(`/api/comment/post/by_post/${postId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should update the comment", async () => {
    const res = await request(app)
      .patch(`/api/comment/post/by_id/${createdCommentId}`)
      .set("Cookie", cookie)
      .send({ bodyMd: "Updated comment body" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.bodyMd).toBe("Updated comment body");
  });

  it("should react to the comment", async () => {
    const res = await request(app)
      .post(`/api/comment/post/react/${createdCommentId}`)
      .set("Cookie", cookie)
      .send({ reaction: "upvote" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

  it("should fetch my reaction to the comment", async () => {
    const res = await request(app)
      .get(`/api/comment/reaction/${createdCommentId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

  it("should unreact to the comment", async () => {
    const res = await request(app)
      .delete(`/api/comment/post/react/${createdCommentId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

  it("should delete the comment", async () => {
    const res = await request(app)
      .delete(`/api/comment/post/by_id/${createdCommentId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

it("should fail to create a comment with missing fields", async () => {
  const res = await request(app)
    .post("/api/comment/post/create")
    .set("Cookie", cookie)
    .send({ postId }); // missing bodyMd

  expect(res.status).toBe(400);
  expect(res.body.success).toBeFalsy();
});

it("should return 404 when updating a non-existent comment", async () => {
  const res = await request(app)
    .patch("/api/comment/post/by_id/9999999")
    .set("Cookie", cookie)
    .send({ bodyMd: "New body" });

  expect(res.status).toBe(404);
  expect(res.body.success).toBeFalsy();
});

  it('should return 403 if user is authorized and not a team member', async () => {
    const projectId = 3;

    const response = await request(app)
      .get(`/api/comment/post/by_project/${projectId}`)
      .set('Cookie', cookie);

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('success', false);
  });

  it('should return 403 is user is not part of project', async () => {
    const res = await request(app)
      .post('/api/comment/post/create')
      .set('Cookie', cookie)
      .send({
        bodyMd: 'This is a test comment on hidden project',
        projectId: 3
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should respect isAnonymous field when no projectId is provided', async () => {
    const res = await request(app)
      .post('/api/comment/post/create')
      .set('Cookie', cookie)
      .send({
        bodyMd: 'This is a post-only comment',
        postId: 54,
        isAnonymous: true
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('isAnonymous', true);
  });

    it("should react to the comment", async () => {
    const res = await request(app)
      .post(`/api/comment/post/react/37`)
      .set("Cookie", cookie)
      .send({ reaction: "upvote" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

    it('should return 200 and the user’s reaction if one exists', async () => {
    const res = await request(app)
      .get(`/api/comment/reaction/37`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return 200 and null if the user has no reaction', async () => {
    const res = await request(app)
      .get(`/api/comment/reaction/36`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeNull();
  });

  it('should return 401 if user is not authenticated', async () => {
    const res = await request(app)
      .get(`/api/comment/reaction/37`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/unauthorized/i);
  });

  it("should return 401 if user is not authenticated", async () => {
    const res = await request(app)
      .get(`/api/comments/post/by_project/3`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/unauthorized/i);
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

});