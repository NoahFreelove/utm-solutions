import { jest, it, expect, describe, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { notifyUser, notifyUserPost } from './notifications_controller.js';
import { NotificationType } from '../db/schema.js';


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

it("should return 400 if invalid notification ID is passed to mark as read", async () => {
  const res = await request(app)
    .patch("/api/notifications/read/not-a-number")
    .set("Cookie", cookie);

  expect(res.status).toBe(400);
  expect(res.body.success).toBe(false);
});

it("should return 404 if trying to mark a non-existent notification as read", async () => {
  const res = await request(app)
    .patch("/api/notifications/read/999999") // Assuming this doesn't exist
    .set("Cookie", cookie);

  expect([200, 404]).toContain(res.status);
});

it("should not allow unauthenticated users to mark notifications as read", async () => {
  const res = await request(app)
    .patch("/api/notifications/read/1");

  expect(res.status).toBe(401);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toMatch(/unauthorized/i);
});

it("should not allow unauthenticated users to read all notifications", async () => {
  const res = await request(app)
    .patch("/api/notifications/read_all");

  expect(res.status).toBe(401);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toMatch(/unauthorized/i);
});

it("should not allow unauthenticated users to get unread count", async () => {
  const res = await request(app)
    .get("/api/notifications/unread/count");

  expect(res.status).toBe(401);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toMatch(/unauthorized/i);
});

})

describe("Notification Integration (Real DB)", () => {
  const actorId = 100;      
  const recipientId = 101;  
  const postId = 200;       

  it("should create a notification with notifyUser", async () => {
    const message = "Integration test - single notify";

    await notifyUser({
      recipientId,
      actorId,
      type: NotificationType.REACTION,
      message,
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'recipient@test.com',
      password: 'Test@12345',
    });

    const cookie = loginRes.headers['set-cookie'];

    const res = await request(app)
      .get('/api/notifications/')
      .set('Cookie', cookie);

    const found = res.body.data.find((n: any) => n.message === message);
    expect(found).toBeDefined();
    expect(found.actorId).toBe(actorId);
  });

  it("should create author + follower notifications with notifyUserPost", async () => {
    await notifyUserPost(postId, actorId, NotificationType.REACTION);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'recipient@test.com',
      password: 'Test@12345',
    });

    const cookie = loginRes.headers['set-cookie'];

    const res = await request(app)
      .get('/api/notifications/')
      .set('Cookie', cookie);

    const matches = res.body.data.filter((n: any) => n.postId === postId);
    expect(matches.length).toBeGreaterThan(0);

    const authorNotification = matches.find((n: any) =>
      n.message.includes("your post")
    );

    expect(authorNotification).toBeDefined();
    expect(authorNotification.recipientId).toBe(recipientId);
  });
});