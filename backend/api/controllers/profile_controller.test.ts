import { jest } from '@jest/globals';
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

describe("Profile Controller", () => {
    beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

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
});

it("should return the profie of the user with id 12", async () => {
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
});

it("should follow a user successfully", async () => {
  const res = await request(app)
    .post("/api/profile/follow/12")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.message).toBe("User followed successfully");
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

it("should unfollow a user successfully", async () => {
  const res = await request(app)
    .post("/api/profile/unfollow/12")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.message).toBe("User unfollowed successfully");
});

it("should return 400 if the user is not followed", async () => {
  const res = await request(app)
    .post("/api/profile/unfollow/12")
    .set("Cookie", cookie);

  expect(res.status).toBe(400);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toBe("User not followed or invalid operation");
});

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

  it("should return follower count", async () => {
      const res = await request(app)
        .get("/api/profile/12/follower-count")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.count).toBe("number");
    });

    it("should return 400 for invalid id", async () => {
      const res = await request(app)
        .get("/api/profile/abc/follower-count")
        .set("Cookie", cookie)
        .expect(400);

      expect(res.body.success).toBe(false);
    });
    
    it("should return following count", async () => {
      const res = await request(app)
        .get("/api/profile/12/following-count")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.count).toBe("number");
    });

    it("should return list of followers", async () => {
      const res = await request(app)
        .get("/api/profile/12/followers")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return list of following", async () => {
      const res = await request(app)
        .get("/api/profile/12/following")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return user posts", async () => {
      const res = await request(app)
        .get("/api/profile/12/posts")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should return user projecs", async () => {
      const res = await request(app)
        .get("/api/profile/12/projects")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

//     it('should upload a profile picture successfully', async () => {
//    const filePath = path.join(__dirname, '../test-assets/test-profile-pic.png');

//     const res = await request(app)
//       .post('/api/profile/upload-profile-picture')
//       .set('Cookie', cookie)
//       .attach('file', filePath);

//     expect(res.status).toBe(201);
//     expect(res.body.success).toBe(true);
//     expect(res.body.message).toBe('Profile picture uploaded successfully.');
//     expect(res.body.data.url).toMatch(/^https?:\/\//);
//   });

  it('should return 400 if no file is uploaded', async () => {
    const res = await request(app)
      .post('/api/profile/upload-profile-picture')
      .set('Cookie', cookie);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('No file uploaded.');
  });
});