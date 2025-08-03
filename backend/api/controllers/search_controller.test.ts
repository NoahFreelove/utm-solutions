import request from 'supertest';
import app from '../app.js';
import { jest, expect, it, beforeAll, describe, beforeEach } from '@jest/globals';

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

describe('Search Controller Integration Tests', () => {

      beforeAll(async () => {
    // Log in and get cookie with authenticated user
    // You must have this user and `registerAndLogin` utility set up
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'recipient@test.com',
      password: 'Test@12345',
    });

    cookie = loginRes.headers['set-cookie'];
  });

  it('should return categorized results for a valid query', async () => {
    const res = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: 'test' }); // Use a known keyword that matches something in your DB

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.ideas).toBeInstanceOf(Array);
    expect(res.body.data.challenges).toBeInstanceOf(Array);
    expect(res.body.data.projects).toBeInstanceOf(Array);
    expect(res.body.data.people).toBeInstanceOf(Array);
  });

  it('should return empty arrays when there are no matches', async () => {
    const res = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: 'nonsense-query-xyz123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ideas).toHaveLength(0);
    expect(res.body.data.challenges).toHaveLength(0);
    expect(res.body.data.projects).toHaveLength(0);
    expect(res.body.data.people).toHaveLength(0);
  });

  it('should respect pagination with skip and limit', async () => {
    const res1 = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: 'test', limit: 1 });

    const res2 = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: 'test', limit: 1, skip: 1 });

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);

    // Should return different items (if at least 2 matches exist)
    if (res1.body.data.ideas.length && res2.body.data.ideas.length) {
      expect(res1.body.data.ideas[0].id).not.toEqual(res2.body.data.ideas[0].id);
    }
  });

  it('should return 400 for missing query string', async () => {
    const res = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({});

    expect(res.status).toBe(400);
  });

  it('should return 400 for invalid limit and skip', async () => {
    const res = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: 'abc', limit: -5, skip: -1 });

    expect(res.status).toBe(400);
  });

  it('should handle query strings with whitespace', async () => {
    const res = await request(app)
      .get('/api/search').set('Cookie', cookie)
      .query({ q: '   test   ' }); // Whitespace should be trimmed

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
