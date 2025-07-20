import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string[];
let postId = 54;
let createdCommentId: number;

const registerAndLogin = async () => {
  const email = `commenttest${Date.now()}@example.com`;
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
