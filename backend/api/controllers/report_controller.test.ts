import { jest, expect, it, beforeAll, describe, beforeEach } from '@jest/globals';

import request from 'supertest';
import app from '../app.js'; 

let cookie: string;
const registerAndLogin = async () => {
  const email = `newuser${Date.now()}@example.com`;
  const password = 'Test@12345';

  await request(app).post('/api/auth/register').send({
    email,
    password,
    first_name: 'Project',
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

describe('Report Controller Integration Tests', () => {

  beforeAll(async () => {
    // Log in and get cookie with authenticated user
    // You must have this user and `registerAndLogin` utility set up
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'recipient@test.com',
      password: 'Test@12345',
    });

    cookie = loginRes.headers['set-cookie'];
  });

  it('should create a report for a post', async () => {
    const res = await request(app)
      .post('/api/report')
      .set('Cookie', cookie)
      .send({
        reason: 'Spam content',
        postId: 54,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/report submitted/i);
  });

  it('should not allow a user to report themselves', async () => {
    const res = await request(app)
      .post('/api/report')
      .set('Cookie', cookie)
      .send({
        reason: 'Testing self-report',
        reportedUserId: 101, // Ensure this is the same as the user ID of reporter@example.com
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/cannot report yourself/i);
  });

  it('should reject unauthenticated report submissions', async () => {
    const res = await request(app)
      .post('/api/report')
      .send({
        reason: 'Bad behavior',
        commentId: 36,
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should fail if no content or user target is given', async () => {
    const res = await request(app)
      .post('/api/report')
      .set('Cookie', cookie)
      .send({
        reason: 'Missing target',
      });

    expect(res.status).toBe(400);
  });

  it('should fail if multiple content targets are provided', async () => {
    const res = await request(app)
      .post('/api/report')
      .set('Cookie', cookie)
      .send({
        reason: 'Too many targets',
        postId: 1,
        commentId: 2,
      });

    expect(res.status).toBe(400);
  });

  it('should fail if reason is missing', async () => {
    const res = await request(app)
      .post('/api/report')
      .set('Cookie', cookie)
      .send({
        postId: 3,
      });

    expect(res.status).toBe(400);
  });
});