import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string;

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

describe("Notification Controller", () => {
  beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

  it('should return 200 and notifications for authenticated user', async () => {
    const res = await request(app)
      .get('/api/notifications/')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/retrieved/i);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should return 401 if no token is provided', async () => {
    const res = await request(app).get('/api/notifications/');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/unauthorized/i);
  });

  it("should return unread notification count for the logged-in user", async () => {
  const res = await request(app)
    .get("/api/notifications/unread/count")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.message).toBe("Unread notification count retrieved successfully");
});

it("should return unread notification count for the logged-in user", async () => {
  const res = await request(app)
    .patch("/api/notifications/read_all")
    .set("Cookie", cookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.message).toBe("All notifications marked as read successfully");
});

// it("should return 404 when trying to read a non-existent notification", async () => {
//   const nonExistentNotificationId = 999999;

//   const res = await request(app)
//     .patch(`/api/notifications/read/${nonExistentNotificationId}`)
//     .set("Cookie", cookie);

//   expect(res.status).toBe(404);
// });

})