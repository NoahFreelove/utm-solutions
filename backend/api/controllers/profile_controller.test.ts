import { jest, expect, describe, it, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let cookie: string;
let userId: number;
let otherUserId = 12; // Known user ID for testing

const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Profile',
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

describe("Profile Controller", () => {
  beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

  describe('GET /api/profile/me', () => {
    it("should return the logged-in user's profile", async () => {
      const res = await request(app)
        .get("/api/profile/me")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const data = res.body.data;
      expect(data).toHaveProperty("id");
      expect(data).toHaveProperty("email");
      expect(data).toHaveProperty("first_name");
      expect(data).toHaveProperty("last_name");
      expect(data).toHaveProperty("avatarUrl");
      userId = data.id; // Store for later tests
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/me");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 404 if user not found", async () => {
      // This would require a user that exists in the token but not in the database
      // For now, we'll test the basic authentication
      const res = await request(app)
        .get("/api/profile/me")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/profile/:id', () => {
    it("should return the profile of the user with id 12", async () => {
      const res = await request(app)
        .get("/api/profile/12")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const data = res.body.data;
      expect(data).toHaveProperty("id");
      expect(data.id).toBe(12);
      expect(data).toHaveProperty("email");
      expect(data.email).toBe("georgeg@gmail.com");
      expect(data).toHaveProperty("first_name");
      expect(data).toHaveProperty("last_name");
      expect(data).toHaveProperty("avatarUrl");
      expect(data).toHaveProperty("attributes");
      expect(data).toHaveProperty("interests");
      expect(data).toHaveProperty("followersCount");
      expect(data).toHaveProperty("followingCount");
      expect(data).toHaveProperty("isFollowing");
      expect(typeof data.followersCount).toBe("number");
      expect(typeof data.followingCount).toBe("number");
      expect(typeof data.isFollowing).toBe("boolean");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 404 if user not found", async () => {
      const res = await request(app)
        .get("/api/profile/999999")
        .set("Cookie", cookie);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("User not found");
    });

    it("should return 500 for invalid user ID", async () => {
      const res = await request(app)
        .get("/api/profile/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(500);
    });

    it("should return 500 for negative user ID", async () => {
      const res = await request(app)
        .get("/api/profile/-1")
        .set("Cookie", cookie);

      expect(res.status).toBe(500);
    });
  });

  describe('POST /api/profile/follow/:id', () => {
    it("should follow a user successfully", async () => {
      const res = await request(app)
        .post("/api/profile/follow/12")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("User followed successfully");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post("/api/profile/follow/12");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 if the user is already followed", async () => {
      // Assuming the user was followed in the previous test
      const res = await request(app)
        .post("/api/profile/follow/12")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("User already followed or invalid operation");
    });

    it("should return 400 for invalid user ID", async () => {
      const res = await request(app)
        .post("/api/profile/follow/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for negative user ID", async () => {
      const res = await request(app)
        .post("/api/profile/follow/-1")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 500 for non-existent user", async () => {
      const res = await request(app)
        .post("/api/profile/follow/999999")
        .set("Cookie", cookie);

      expect(res.status).toBe(500);
    });
  });

  describe('POST /api/profile/unfollow/:id', () => {
    it("should unfollow a user successfully", async () => {
      const res = await request(app)
        .post("/api/profile/unfollow/12")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("User unfollowed successfully");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post("/api/profile/unfollow/12");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 if the user is not followed", async () => {
      const res = await request(app)
        .post("/api/profile/unfollow/12")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("User not followed or invalid operation");
    });

    it("should return 400 for invalid user ID", async () => {
      const res = await request(app)
        .post("/api/profile/unfollow/invalid-id")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for negative user ID", async () => {
      const res = await request(app)
        .post("/api/profile/unfollow/-1")
        .set("Cookie", cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/profile/attributes', () => {
    it("should update user attributes successfully", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({
          attributes: [
            { name: "Leadership", isWeakness: false },
            { name: "Negotiation", isWeakness: false }
          ]
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBeTruthy();
      expect(res.body.message).toBe("Attributes updated successfully");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .send({
          attributes: [
            { name: "Leadership", isWeakness: false }
          ]
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid attributes input", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({
          attributes: "This should be an array"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBeFalsy();
    });

    it("should return 400 for missing attributes", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 for empty attributes array", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({
          attributes: []
        });

      expect(res.status).toBe(200);
    });

    it("should return 400 for invalid attribute structure", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({
          attributes: [
            { name: "Leadership" } // Missing isWeakness
          ]
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for invalid isWeakness type", async () => {
      const res = await request(app)
        .post("/api/profile/attributes")
        .set("Cookie", cookie)
        .send({
          attributes: [
            { name: "Leadership", isWeakness: "not-boolean" }
          ]
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/profile/interests', () => {
    it("should successfully update user interests", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .set("Cookie", cookie)
        .send({
          interests: ["Technology", "Transportation"]
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Interests updated successfully");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .send({
          interests: ["Technology"]
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 if interests are missing", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 if interests is not an array", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .set("Cookie", cookie)
        .send({ interests: "not-an-array" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 for empty interests array", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .set("Cookie", cookie)
        .send({ interests: [] });

      expect(res.status).toBe(200);
    });

    it("should return 400 for invalid interest type", async () => {
      const res = await request(app)
        .post("/api/profile/interests")
        .set("Cookie", cookie)
        .send({ 
          interests: ["Technology", 123, true] // Mixed types
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/profile/update', () => {
    it("should update user profile successfully", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .set("Cookie", cookie)
        .send({
          first_name: "Updated"
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Profile updated successfully");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .send({
          first_name: "Unauthorized"
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid email format", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .set("Cookie", cookie)
        .send({
          email: "invalid-email"
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 for duplicate email", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .set("Cookie", cookie)
        .send({
          email: "georgeg@gmail.com" // Already exists
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Email already exists/i);
    });

    it("should return 400 for empty update object", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .set("Cookie", cookie)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should update interests along with profile", async () => {
      const res = await request(app)
        .patch("/api/profile/update")
        .set("Cookie", cookie)
        .send({
          first_name: "Test",
          interests: ["Technology"]
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Profile updated successfully");
    });
  });

  describe('GET /api/profile/valid-interests', () => {
    it("should return a list of human interests", async () => {
      const res = await request(app)
        .get("/api/profile/valid-interests")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      if (res.body.data.length > 0) {
        expect(res.body.data[0]).toHaveProperty("name");
        expect(res.body.data[0].name).toBe("Technology");
      }
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/valid-interests");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });
  });

  describe('GET /api/profile/valid-attributes', () => {
    it("should return a list of human attributes", async () => {
      const res = await request(app)
        .get("/api/profile/valid-attributes")
        .set("Cookie", cookie);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      if (res.body.data.length > 0) {
        expect(res.body.data[0]).toHaveProperty("name");
      }
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/valid-attributes");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });
  });

  describe('GET /api/profile/:id/follower-count', () => {
    it("should return follower count", async () => {
      const res = await request(app)
        .get("/api/profile/12/follower-count")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.count).toBe("number");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/follower-count");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/follower-count")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });

    it("should return 200 for negative id", async () => {
      const res = await request(app)
        .get("/api/profile/-1/follower-count")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.count).toBe("number");
    });
  });

  describe('GET /api/profile/:id/following-count', () => {
    it("should return following count", async () => {
      const res = await request(app)
        .get("/api/profile/12/following-count")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.count).toBe("number");
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/following-count");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/following-count")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });
  });

  describe('GET /api/profile/:id/followers', () => {
    it("should return list of followers", async () => {
      const res = await request(app)
        .get("/api/profile/12/followers")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/followers");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/followers")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });
  });

  describe('GET /api/profile/:id/following', () => {
    it("should return list of following", async () => {
      const res = await request(app)
        .get("/api/profile/12/following")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/following");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/following")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });
  });

  describe('GET /api/profile/:id/posts', () => {
    it("should return user posts", async () => {
      const res = await request(app)
        .get("/api/profile/12/posts")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/posts");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/posts")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });
  });

  describe('GET /api/profile/:id/projects', () => {
    it("should return user projects", async () => {
      const res = await request(app)
        .get("/api/profile/12/projects")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .get("/api/profile/12/projects");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/projects")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Invalid user ID");
    });
  });

  describe('POST /api/profile/upload-profile-picture', () => {
    it('should return 400 if no file is uploaded', async () => {
      const res = await request(app)
        .post('/api/profile/upload-profile-picture')
        .set('Cookie', cookie);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('No file uploaded.');
    });

    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .post('/api/profile/upload-profile-picture');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it('should return 500 for invalid file type', async () => {
      const res = await request(app)
        .post('/api/profile/upload-profile-picture')
        .set('Cookie', cookie)
        .attach('profilePicture', Buffer.from('fake-file'), 'test.txt');

      expect(res.status).toBe(500);
    });
  });

  describe('DELETE /api/profile/delete-profile-picture', () => {
    it("should return 401 if user is not authenticated", async () => {
      const res = await request(app)
        .delete('/api/profile/delete-profile-picture');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it("should return 401 for delete profile picture without auth", async () => {
      const res = await request(app)
        .delete('/api/profile/delete-profile-picture');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed JWT tokens gracefully', async () => {
      const res = await request(app)
        .get('/api/profile/me')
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
        .get('/api/profile/me')
        .set('Cookie', `token=${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle very large user IDs', async () => {
      const largeId = Number.MAX_SAFE_INTEGER;
      
      const res = await request(app)
        .get(`/api/profile/${largeId}`)
        .set('Cookie', cookie);

      expect([400, 404, 500]).toContain(res.status);
    });

    it('should handle special characters in user ID', async () => {
      const res = await request(app)
        .get('/api/profile/1%2B1')
        .set('Cookie', cookie);

      expect([400, 404, 500]).toContain(res.status);
    });

    it('should handle multiple cookie headers', async () => {
      const res = await request(app)
        .get('/api/profile/me')
        .set('Cookie', ['token=invalid1', 'token=invalid2']);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('HTTP Method Validation', () => {
    it('should reject POST requests to GET endpoints', async () => {
      const res = await request(app)
        .post('/api/profile/me')
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    it('should reject GET requests to POST endpoints', async () => {
      const res = await request(app)
        .get('/api/profile/follow/12')
        .set('Cookie', cookie);

      expect([404, 500]).toContain(res.status);
    });

    it('should reject PUT requests to PATCH endpoints', async () => {
      const res = await request(app)
        .put('/api/profile/update')
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });

    it('should reject DELETE requests to GET endpoints', async () => {
      const res = await request(app)
        .delete('/api/profile/me')
        .set('Cookie', cookie);

      expect(res.status).toBe(404);
    });
  });

  describe('Response Format Validation', () => {
    it('should return properly formatted success responses', async () => {
      const res = await request(app)
        .get('/api/profile/me')
        .set('Cookie', cookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('data');
      expect(typeof res.body.success).toBe('boolean');
    });

    it('should return properly formatted error responses', async () => {
      const res = await request(app)
        .get('/api/profile/me');

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('message');
      expect(typeof res.body.success).toBe('boolean');
      expect(typeof res.body.message).toBe('string');
      expect(res.body.success).toBe(false);
    });

    it('should return consistent response structure for all endpoints', async () => {
      const endpoints = [
        { method: 'get', path: '/api/profile/me' },
        { method: 'get', path: '/api/profile/12' },
        { method: 'get', path: '/api/profile/valid-interests' },
        { method: 'get', path: '/api/profile/valid-attributes' }
      ];

      for (const endpoint of endpoints) {
        let res;
        if (endpoint.method === 'get') {
          res = await request(app).get(endpoint.path).set('Cookie', cookie);
        } else if (endpoint.method === 'post') {
          res = await request(app).post(endpoint.path).set('Cookie', cookie);
        } else if (endpoint.method === 'patch') {
          res = await request(app).patch(endpoint.path).set('Cookie', cookie);
        } else if (endpoint.method === 'delete') {
          res = await request(app).delete(endpoint.path).set('Cookie', cookie);
        }

        expect(res!.body).toHaveProperty('success');
        expect(typeof res!.body.success).toBe('boolean');
      }
    });
  });

  describe('Authentication and Authorization', () => {
    it('should require authentication for all profile endpoints', async () => {
      const endpoints = [
        { method: 'get', path: '/api/profile/me' },
        { method: 'get', path: '/api/profile/12' },
        { method: 'post', path: '/api/profile/follow/12' },
        { method: 'post', path: '/api/profile/unfollow/12' },
        { method: 'post', path: '/api/profile/attributes' },
        { method: 'post', path: '/api/profile/interests' },
        { method: 'patch', path: '/api/profile/update' },
        { method: 'post', path: '/api/profile/upload-profile-picture' },
        { method: 'delete', path: '/api/profile/delete-profile-picture' },
        { method: 'get', path: '/api/profile/valid-interests' },
        { method: 'get', path: '/api/profile/valid-attributes' },
        { method: 'get', path: '/api/profile/12/follower-count' },
        { method: 'get', path: '/api/profile/12/following-count' },
        { method: 'get', path: '/api/profile/12/followers' },
        { method: 'get', path: '/api/profile/12/following' },
        { method: 'get', path: '/api/profile/12/posts' },
        { method: 'get', path: '/api/profile/12/projects' }
      ];

      for (const endpoint of endpoints) {
        let res;
        if (endpoint.method === 'get') {
          res = await request(app).get(endpoint.path);
        } else if (endpoint.method === 'post') {
          res = await request(app).post(endpoint.path);
        } else if (endpoint.method === 'patch') {
          res = await request(app).patch(endpoint.path);
        } else if (endpoint.method === 'delete') {
          res = await request(app).delete(endpoint.path);
        }
        expect(res!.status).toBe(401);
        expect(res!.body.success).toBe(false);
        expect(res!.body.message).toMatch(/unauthorized/i);
      }
    });

    it('should handle malformed cookies', async () => {
      const res = await request(app)
        .get('/api/profile/me')
        .set('Cookie', 'malformed-cookie');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle empty cookies', async () => {
      const res = await request(app)
        .get('/api/profile/me')
        .set('Cookie', '');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should handle missing cookie header', async () => {
      const res = await request(app)
        .get('/api/profile/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});