import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;
let postId = 54;
let createdCommentId: number;
let createdPostId: number;

const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Posr',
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

describe("Post Controller", () => {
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

  it("should retrieve the created post", async () => {
    const res = await request(app)
      .get(`/api/post/by_id/${createdPostId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdPostId);
    expect(res.body.data.title).toBe("How to Build a Healthy Habit");
  });

    it("should retrieve bulk posts with default params", async () => {
    const res = await request(app)
      .get("/api/post/bulk")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

    it("should log a post view successfully", async () => {
    const res = await request(app)
      .post("/api/post/view/54")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(res.body.message).toBe("Post view logged successfully");
  });


    it("should return false if the post was already viewed", async () => {
    const res = await request(app)
      .post("/api/post/view/54")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", false);
    expect(res.body.message).toBe("Post already viewed or does not exist");
  });

    it("should retrieve posts from followed users", async () => {
    const res = await request(app)
      .get("/api/post/following?limit=10&skip=0&form=recent")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

    it("should delete a post owned by the user", async () => {
    // First, create a post as the logged-in user
    const createRes = await request(app)
      .post("/api/post/create")
      .set("Cookie", cookie)
      .send({
        title: "How to Build a Healthy Habit",
        bodyMd: "## Start small\nConsistency is more important than intensity.",
        type: "challenge",
        isAnonymous: false,
        categories: ["Technology"]
    });

    const postId = createRes.body?.data?.id;
    expect(postId).toBeDefined();

    // Now, delete that post
    const deleteRes = await request(app)
      .delete(`/api/post/by_id/${postId}`)
      .set("Cookie", cookie);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toHaveProperty("success", true);
    expect(deleteRes.body).toHaveProperty("message", "Post deleted successfully");
  });

  it("should return recommended posts successfully", async () => {
  const res = await request(app)
    .post("/api/post/recommendPosts")
    .set("Cookie", cookie)
    .send({ seenPostIds: [] });

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Recommended posts fetched successfully");
  expect(Array.isArray(res.body.data)).toBe(true);
});

it("should successfully react to a post", async () => {
  const res = await request(app)
    .post("/api/post/react/54")
    .set("Cookie", cookie)
    .send({ reaction: "upvote" });

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Post reacted successfully");
});

it("should successfully react to a post", async () => {
  const res = await request(app)
    .get("/api/post/reaction/54")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("message", "Reaction retrieved successfully");
});

it("should successfully unreact to a post", async () => {
  const res = await request(app)
    .delete("/api/post/react/54")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Post unreacted successfully");
});

it("should create a draft post successfully", async () => {
  const res = await request(app)
    .post("/api/post/draft")
    .set("Cookie", cookie)
    .send({
      title: "My Draft Title",
      bodyMd: "## Markdown content",
      type: "idea",
    });

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Draft post created successfully");
});

it("should retrieve a draft successfully", async () => {
  const res = await request(app)
    .get("/api/post/draft")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Draft retrieved successfully");
  expect(res.body).toHaveProperty("data");
});

it("should delete a draft successfully", async () => {
  const res = await request(app)
    .delete("/api/post/draft")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("success", true);
  expect(res.body).toHaveProperty("message", "Draft post deleted successfully");
});

it("should return 401 if user is not authenticated", async () => {
  const res = await request(app)
    .patch(`/api/post/update/123`)
    .send({ title: "New title" });

  expect(res.status).toBe(401);
  expect(res.body).toHaveProperty("success", false);
  expect(res.body).toHaveProperty("message", "Unauthorized");
});

it("should return 400 or fail validation if input is invalid", async () => {

  const res = await request(app)
    .patch(`/api/post/update/${createdPostId}`)
    .set("Cookie", cookie)
    .send({ title: 12345 });

  expect(res.status).toBe(400);
  expect(res.body).toHaveProperty("success", false);
});

  it('should return 200 and merged challenge + post data if a featured challenge exists', async () => {
    const res = await request(app).get('/api/post/challenges/featured').set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/retrieved/i);
    expect(res.body.data).toHaveProperty('postId');
    expect(res.body.data).toHaveProperty('title');
    expect(res.body.data).toHaveProperty('id');
  });



});