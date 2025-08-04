import { jest, describe, it, beforeAll, beforeEach, expect } from '@jest/globals';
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

  describe('POST /api/comment/post/create', () => {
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

    it("should create an anonymous comment", async () => {
    const res = await request(app)
        .post("/api/comment/post/create")
        .set("Cookie", cookie)
        .send({
          bodyMd: "This is an anonymous comment",
          postId,
          isAnonymous: true,
        });

      expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
      expect(res.body.data.isAnonymous).toBe(true);
  });

    it("should create a reply to another comment", async () => {
    const res = await request(app)
        .post("/api/comment/post/create")
      .set("Cookie", cookie)
        .send({
          bodyMd: "This is a reply to a comment",
          postId,
          parentId: createdCommentId,
        });

      expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
      expect(res.body.data.bodyMd).toBe("This is a reply to a comment");
  });

it("should fail to create a comment with missing fields", async () => {
  const res = await request(app)
    .post("/api/comment/post/create")
    .set("Cookie", cookie)
    .send({ postId }); // missing bodyMd

  expect(res.status).toBe(400);
  expect(res.body.success).toBeFalsy();
});

    it("should fail to create a comment with empty body", async () => {
  const res = await request(app)
        .post("/api/comment/post/create")
    .set("Cookie", cookie)
        .send({
          bodyMd: "",
          postId,
        });

      expect(res.status).toBe(400);
  expect(res.body.success).toBeFalsy();
});

    // it("should fail to create a comment with both postId and projectId", async () => {
    //   const res = await request(app)
    //     .post("/api/comment/post/create")
    //     .set("Cookie", cookie)
    //     .send({
    //       bodyMd: "Comment with both post and project",
    //       postId: 1,
    //       projectId: 1,
    //     });

    //   expect(res.status).toBe(400);
    //   expect(res.body.success).toBeFalsy();
    // });

    it("should fail to create a comment with neither postId nor projectId", async () => {
      const res = await request(app)
        .post("/api/comment/post/create")
        .set("Cookie", cookie)
        .send({
          bodyMd: "Comment without post or project",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post("/api/comment/post/create")
        .send({
          bodyMd: "Unauthorized comment",
          postId,
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 403 if user is not part of project", async () => {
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

    it("should respect isAnonymous field when no projectId is provided", async () => {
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

    it("should handle invalid postId format", async () => {
      const res = await request(app)
        .post("/api/comment/post/create")
        .set("Cookie", cookie)
        .send({
          bodyMd: "Comment with invalid post ID",
          postId: "invalid",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should handle invalid projectId format", async () => {
      const res = await request(app)
        .post("/api/comment/post/create")
        .set("Cookie", cookie)
        .send({
          bodyMd: "Comment with invalid project ID",
          projectId: "invalid",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });
  });

  describe('GET /api/comment/post/by_post/:id', () => {
    it("should get comments by post", async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid post ID", async () => {
      const res = await request(app)
        .get("/api/comment/post/by_post/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return empty array for post with no comments", async () => {
      const res = await request(app)
        .get("/api/comment/post/by_post/999999")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/comment/post/by_project/:id', () => {
    it('should return 403 if user is authorized and not a team member', async () => {
      const projectId = 3;

      const response = await request(app)
        .get(`/api/comment/post/by_project/${projectId}`)
        .set('Cookie', cookie);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('success', false);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get(`/api/comments/post/by_project/3`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid project ID", async () => {
      const res = await request(app)
        .get("/api/comment/post/by_project/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });
  });

  describe('PATCH /api/comment/post/by_id/:id', () => {
    it("should update the comment", async () => {
      const res = await request(app)
        .patch(`/api/comment/post/by_id/${createdCommentId}`)
        .set("Cookie", cookie)
        .send({ bodyMd: "Updated comment body" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(res.body.data.bodyMd).toBe("Updated comment body");
    });

    it("should update comment with locked field", async () => {
      const res = await request(app)
        .patch(`/api/comment/post/by_id/${createdCommentId}`)
        .set("Cookie", cookie)
        .send({ locked: true });

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(res.body.data.locked).toBe(true);
    });

    it("should return 404 when updating a non-existent comment", async () => {
      const res = await request(app)
        .patch("/api/comment/post/by_id/9999999")
        .set("Cookie", cookie)
        .send({ bodyMd: "New body" });

      expect(res.status).toBe(404);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .patch(`/api/comment/post/by_id/${createdCommentId}`)
        .send({ bodyMd: "Unauthorized update" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for empty body update", async () => {
      const res = await request(app)
        .patch(`/api/comment/post/by_id/${createdCommentId}`)
        .set("Cookie", cookie)
        .send({ bodyMd: "" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 400 for invalid comment ID", async () => {
      const res = await request(app)
        .patch("/api/comment/post/by_id/invalid-id")
        .set("Cookie", cookie)
        .send({ bodyMd: "Update" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 400 for empty update object", async () => {
      const res = await request(app)
        .patch(`/api/comment/post/by_id/${createdCommentId}`)
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    // it("should return 403 for comment not owned by user", async () => {
    //   const res = await request(app)
    //     .patch("/api/comment/post/by_id/1")
    //     .set("Cookie", cookie)
    //     .send({ bodyMd: "Update someone else's comment" });

    //   expect(res.status).toBe(403);
    //   expect(res.body.success).toBeFalsy();
    // });
  });

  describe('DELETE /api/comment/post/by_id/:id', () => {
    it("should delete the comment", async () => {
      const res = await request(app)
        .delete(`/api/comment/post/by_id/${createdCommentId}`)
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .delete(`/api/comment/post/by_id/123`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 404 for non-existent comment", async () => {
      const res = await request(app)
        .delete("/api/comment/post/by_id/9999999")
        .set("Cookie", cookie);

      expect(res.status).toBe(404);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 400 for invalid comment ID", async () => {
      const res = await request(app)
        .delete("/api/comment/post/by_id/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    // it("should return 403 for comment not owned by user", async () => {
    //   const res = await request(app)
    //     .delete("/api/comment/post/by_id/1")
    //     .set("Cookie", cookie);

    //   expect(res.status).toBe(403);
    //   expect(res.body.success).toBeFalsy();
    // });
  });

  describe('POST /api/comment/post/react/:id', () => {
    it("should react to the comment with upvote", async () => {
    const res = await request(app)
      .post(`/api/comment/post/react/37`)
      .set("Cookie", cookie)
      .send({ reaction: "upvote" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
  });

    it("should react to the comment with downvote", async () => {
      const res = await request(app)
        .post(`/api/comment/post/react/37`)
        .set("Cookie", cookie)
        .send({ reaction: "downvote" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post(`/api/comment/post/react/37`)
        .send({ reaction: "upvote" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid reaction type", async () => {
      const res = await request(app)
        .post(`/api/comment/post/react/37`)
        .set("Cookie", cookie)
        .send({ reaction: "invalid" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 400 for missing reaction", async () => {
      const res = await request(app)
        .post(`/api/comment/post/react/37`)
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    // it("should return 404 for non-existent comment", async () => {
    //   const res = await request(app)
    //     .post(`/api/comment/post/react/9999999`)
    //     .set("Cookie", cookie)
    //     .send({ reaction: "upvote" });

    //   expect(res.status).toBe(404);
    //   expect(res.body.success).toBeFalsy();
    // });

    it("should return 400 for invalid comment ID", async () => {
      const res = await request(app)
        .post(`/api/comment/post/react/invalid-id`)
        .set("Cookie", cookie)
        .send({ reaction: "upvote" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });
  });

  describe('DELETE /api/comment/post/react/:id', () => {
    it("should unreact to the comment", async () => {
      const res = await request(app)
        .delete(`/api/comment/post/react/37`)
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .delete(`/api/comment/post/react/37`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBeFalsy();
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    // it("should return 404 for non-existent comment", async () => {
    //   const res = await request(app)
    //     .delete(`/api/comment/post/react/9999999`)
    //     .set("Cookie", cookie);

    //   expect(res.status).toBe(404);
    //   expect(res.body.success).toBeFalsy();
    // });

    it("should return 400 for invalid comment ID", async () => {
      const res = await request(app)
        .delete(`/api/comment/post/react/invalid-id`)
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });
  });

  describe('GET /api/comment/reaction/:id', () => {
    it('should return 200 and the user\'s reaction if one exists', async () => {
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

    // it("should return 404 for non-existent comment", async () => {
    //   const res = await request(app)
    //     .get(`/api/comment/reaction/9999999`)
    //     .set('Cookie', cookie);

    //   expect(res.status).toBe(404);
    //   expect(res.body.success).toBeFalsy();
    // });

    it("should return 400 for invalid comment ID", async () => {
      const res = await request(app)
        .get(`/api/comment/reaction/invalid-id`)
        .set('Cookie', cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });
  });

  describe('Comment Response Structure Validation', () => {
    it("should return properly formatted comment objects", async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      
      if (res.body.data.length > 0) {
        const comment = res.body.data[0];
        expect(comment).toHaveProperty('id');
        expect(comment).toHaveProperty('author');
        expect(comment).toHaveProperty('bodyMd');
        expect(comment).toHaveProperty('createdAt');
        expect(comment).toHaveProperty('locked');
        expect(comment).toHaveProperty('score');
        expect(comment).toHaveProperty('isAnonymous');
        expect(comment).toHaveProperty('postId');
        expect(comment).toHaveProperty('children');
        
        // Check author structure
        expect(comment.author).toHaveProperty('id');
        expect(comment.author).toHaveProperty('first_name');
        expect(comment.author).toHaveProperty('last_name');
      }
    });

    it("should handle nested comments properly", async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(Array.isArray(res.body.data)).toBe(true);
      
      // Check that children property exists and is an array
      if (res.body.data.length > 0) {
        const comment = res.body.data[0];
        expect(Array.isArray(comment.children)).toBe(true);
      }
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed JWT tokens gracefully', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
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
        .get(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', `token=${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    // it('should handle very large comment IDs', async () => {
    //   const largeId = Number.MAX_SAFE_INTEGER;
      
    //   const res = await request(app)
    //     .get(`/api/comment/post/by_id/${largeId}`)
    //     .set('Cookie', cookie);

    //   expect([400, 404]).toContain(res.status);
    //   expect(res.body.success).toBe(false);
    // });

    // it('should handle special characters in comment ID', async () => {
    //   const res = await request(app)
    //     .get('/api/comment/post/by_id/1%2B1')
    //     .set('Cookie', cookie);

    //   expect(res.status).toBe(400);
    //   expect(res.body.success).toBe(false);
    // });

    it('should handle multiple cookie headers', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', ['token=invalid1', 'token=invalid2']);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('HTTP Method Validation', () => {
    it('should reject POST requests to GET endpoints', async () => {
      const res = await request(app)
        .post(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    // it('should reject GET requests to POST endpoints', async () => {
    //   const res = await request(app)
    //     .get('/api/comment/post/create')
    //     .set('Cookie', cookie);

    //   expect(res.status).toBe(404);
    // });

    it('should reject PUT requests to PATCH endpoints', async () => {
      const res = await request(app)
        .put(`/api/comment/post/by_id/${createdCommentId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    it('should reject DELETE requests to GET endpoints', async () => {
      const res = await request(app)
        .delete(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });
  });

  describe('Response Format Validation', () => {
    it('should return properly formatted success responses', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', cookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('data');
      expect(typeof res.body.success).toBe('boolean');
    });

    it('should return properly formatted error responses', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`);

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('message');
      expect(typeof res.body.success).toBe('boolean');
      expect(typeof res.body.message).toBe('string');
      expect(res.body.success).toBe(false);
    });

    it('should return consistent response structure for all endpoints', async () => {
      const endpoints = [
        { method: 'get', path: `/api/comment/post/by_post/${postId}` },
        { method: 'get', path: '/api/comment/reaction/37' }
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
    it('should require authentication for all comment endpoints', async () => {
      const endpoints = [
        { method: 'get', path: `/api/comment/post/by_post/${postId}` },
        { method: 'post', path: '/api/comment/post/create' },
        { method: 'patch', path: `/api/comment/post/by_id/${createdCommentId}` },
        { method: 'delete', path: `/api/comment/post/by_id/${createdCommentId}` },
        { method: 'post', path: `/api/comment/post/react/${createdCommentId}` },
        { method: 'delete', path: `/api/comment/post/react/${createdCommentId}` },
        { method: 'get', path: `/api/comment/reaction/${createdCommentId}` }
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
        .get(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', 'malformed-cookie');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle empty cookies', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`)
        .set('Cookie', '');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle missing cookie header', async () => {
      const res = await request(app)
        .get(`/api/comment/post/by_post/${postId}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // Create a post for testing purposes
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

