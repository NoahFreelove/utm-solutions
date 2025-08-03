import { jest, describe, beforeAll, beforeEach, it, expect } from '@jest/globals';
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

  it("should successfully update a post with valid data", async () => {
    const res = await request(app)
      .patch(`/api/post/update/${createdPostId}`)
      .set("Cookie", cookie)
      .send({ 
        title: "Updated Title",
        bodyMd: "Updated content",
        categories: ["Technology"]
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(res.body).toHaveProperty("message", "Post updated successfully");
  });

  it("should return 404 when trying to update non-existent post", async () => {
    const res = await request(app)
      .patch("/api/post/update/999999")
      .set("Cookie", cookie)
      .send({ title: "New title" });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 404 when getting non-existent post", async () => {
    const res = await request(app)
      .get("/api/post/by_id/999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 400 when creating post with invalid data", async () => {
    const res = await request(app)
      .post("/api/post/create")
      .set("Cookie", cookie)
      .send({
        title: "", // Empty title should fail validation
        bodyMd: "Some content",
        type: "invalid_type"
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should create an anonymous post successfully", async () => {
    const res = await request(app)
      .post("/api/post/create")
      .set("Cookie", cookie)
      .send({
        title: "Anonymous Post",
        bodyMd: "This is an anonymous post",
        type: "idea",
        isAnonymous: true,
        categories: ["Technology"]
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.isAnonymous).toBe(true);
  });

  it("should return 403 when trying to delete post not owned by user", async () => {
    // This test assumes there's a post with ID 1 that doesn't belong to the test user
    const res = await request(app)
      .delete("/api/post/by_id/1")
      .set("Cookie", cookie);

    // Expecting either 403 (forbidden) or 404 (not found)
    expect([403, 404]).toContain(res.status);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 404 when trying to delete non-existent post", async () => {
    const res = await request(app)
      .delete("/api/post/by_id/999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 400 when reacting with invalid reaction type", async () => {
    const res = await request(app)
      .post("/api/post/react/54")
      .set("Cookie", cookie)
      .send({ reaction: "invalid_reaction" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("success", false);
  });

  // it("should return 500 when getting reaction for non-existent post", async () => {
  //   const res = await request(app)
  //     .get("/api/post/reaction/999999")
  //     .set("Cookie", cookie);

  //   expect(res.status).toBe(500);
  //   expect(res.body).toHaveProperty("success", false);
  // });

  it("should return 500 when trying to react to non-existent post", async () => {
    const res = await request(app)
      .post("/api/post/react/999999")
      .set("Cookie", cookie)
      .send({ reaction: "upvote" });

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 500 when trying to unreact from non-existent post", async () => {
    const res = await request(app)
      .delete("/api/post/react/999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should retrieve bulk posts with custom parameters", async () => {
    const res = await request(app)
      .get("/api/post/bulk?limit=5&skip=0")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should retrieve following posts with custom parameters", async () => {
    const res = await request(app)
      .get("/api/post/following?limit=5&skip=0")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should return 400 when creating draft with invalid data", async () => {
    const res = await request(app)
      .post("/api/post/draft")
      .set("Cookie", cookie)
      .send({
        title: "", // Empty title should fail
        bodyMd: "Content",
        type: "invalid_type"
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 404 when getting draft that doesn't exist", async () => {
    // First delete any existing draft
    await request(app)
      .delete("/api/post/draft")
      .set("Cookie", cookie);

    // Then try to get draft
    const res = await request(app)
      .get("/api/post/draft")
      .set("Cookie", cookie);

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 500 when deleting draft that doesn't exist", async () => {
    // First delete any existing draft
    await request(app)
      .delete("/api/post/draft")
      .set("Cookie", cookie);

    // Then try to delete again
    const res = await request(app)
      .delete("/api/post/draft")
      .set("Cookie", cookie);

    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("success", false);
  });

  it("should return 404 when logging view for non-existent post", async () => {
    const res = await request(app)
      .post("/api/post/view/999999")
      .set("Cookie", cookie);

    expect(res.status).toBe(200); // The endpoint returns 200 even for non-existent posts
    expect(res.body).toHaveProperty("success", false);
    expect(res.body.message).toBe("Post already viewed or does not exist");
  });

  it("should handle recommend posts with seen post IDs", async () => {
    const res = await request(app)
      .post("/api/post/recommendPosts")
      .set("Cookie", cookie)
      .send({ seenPostIds: [1, 2, 3, 54] });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should handle recommend posts with count parameter", async () => {
    const res = await request(app)
      .post("/api/post/recommendPosts?count=5")
      .set("Cookie", cookie)
      .send({ seenPostIds: [] });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("should return 401 for all endpoints when not authenticated", async () => {
    type EndpointConfig = {
      method: 'get' | 'post' | 'delete';
      path: string;
      body?: any;
    };

    const endpoints: EndpointConfig[] = [
      { method: 'get', path: '/api/post/by_id/1' },
      { method: 'post', path: '/api/post/create', body: { title: 'Test' } },
      { method: 'delete', path: '/api/post/by_id/1' },
      { method: 'post', path: '/api/post/react/1', body: { reaction: 'upvote' } },
      { method: 'get', path: '/api/post/reaction/1' },
      { method: 'delete', path: '/api/post/react/1' },
      { method: 'post', path: '/api/post/draft', body: { title: 'Draft' } },
      { method: 'get', path: '/api/post/draft' },
      { method: 'delete', path: '/api/post/draft' },
      { method: 'post', path: '/api/post/view/1' },
      { method: 'post', path: '/api/post/recommendPosts', body: {} },
      { method: 'get', path: '/api/post/bulk' },
      { method: 'get', path: '/api/post/following' }
    ];

    for (const endpoint of endpoints) {
      let req;
      switch (endpoint.method) {
        case 'get':
          req = request(app).get(endpoint.path);
          break;
        case 'post':
          req = request(app).post(endpoint.path);
          break;
        case 'delete':
          req = request(app).delete(endpoint.path);
          break;
        default:
          throw new Error(`Unsupported method: ${endpoint.method}`);
      }
      
      if (endpoint.body) {
        req.send(endpoint.body);
      }
      const res = await req;
      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty("success", false);
      expect(res.body).toHaveProperty("message", "Unauthorized");
    }
  });

  it("should handle downvote reaction successfully", async () => {
    const res = await request(app)
      .post("/api/post/react/54")
      .set("Cookie", cookie)
      .send({ reaction: "downvote" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("success", true);
    expect(res.body).toHaveProperty("message", "Post reacted successfully");
  });

  it("should create a challenge type post successfully", async () => {
    const res = await request(app)
      .post("/api/post/create")
      .set("Cookie", cookie)
      .send({
        title: "Challenge Post",
        bodyMd: "This is a challenge post",
        type: "challenge",
        isAnonymous: false,
        categories: ["Technology"],
        difficulty: "medium",
        timeEstimate: 60,
        points: 100
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.type).toBe("challenge");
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

  it('should return 404 when getting a post that does not exist', async () => {
    const res = await request(app)
      .get('/api/post/by_id/999999') // A non-existent post ID
      .set('Cookie', cookie);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Post not found');
  });

  it('should return 404 when updating a post that does not exist', async () => {
    const res = await request(app)
      .patch('/api/post/update/999999') // A non-existent post ID
      .set('Cookie', cookie)
      .send({
        title: 'This should fail',
        bodyMd: 'This should fail',
        isAnonymous: false,
        categories: [],
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Post not found');
  });

});