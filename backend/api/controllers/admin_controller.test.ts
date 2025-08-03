import request from 'supertest';
import app from '../app.js';
import { jest, describe, it, expect, beforeAll } from '@jest/globals';

let adminCookie: string;
let superAdminCookie: string;

beforeAll(async () => {
  const superAdminLogin = await request(app).post('/api/auth/login').send({
    email: 'superadmin@example.com',
    password: 'Test@12345',
  });
  superAdminCookie = superAdminLogin.headers['set-cookie'];

  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'admin@example.com',
    password: 'Test@12345',
  });
  adminCookie = adminLogin.headers['set-cookie'];
});

describe('Admin Report Management', () => {
  it('should allow super admin to fetch reports', async () => {
    const res = await request(app)
      .get('/api/admin/reports')
      .set('Cookie', superAdminCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should allow admin to fetch reports', async () => {
    const res = await request(app)
      .get('/api/admin/reports')
      .set('Cookie', adminCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should forbid unauthenticated access to reports', async () => {
    const res = await request(app).get('/api/admin/reports');
    expect(res.status).toBe(401);
  });

  it('should allow super admin to delete a report', async () => {
    const reportId = 1;

    const res = await request(app)
      .delete(`/api/admin/reports/${reportId}`)
      .set('Cookie', superAdminCookie);

    expect([200, 404]).toContain(res.status); // 404 if not found, 200 if deleted
  });

  it('should not allow admin to delete a report', async () => {
    const reportId = 1;
    const res = await request(app)
      .delete(`/api/admin/reports/${reportId}`)
      .set('Cookie', adminCookie);

    expect(res.status).toBe(404);
  });

  it('should reject deletion without authentication', async () => {
    const reportId = 1;
    const res = await request(app).delete(`/api/admin/reports/${reportId}`);
    expect(res.status).toBe(401);
  });

  it('should allow super admin to fetch all users', async () => {
  const res = await request(app)
    .get('/api/admin/users')
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(Array.isArray(res.body.data)).toBe(true);
});
it('should allow super admin to fetch all admins', async () => {
  const res = await request(app)
    .get('/api/admin/admins')
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});
it('should promote a user to admin', async () => {
  const res = await request(app)
    .post(`/api/admin/users/12/promote`)
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

it('should demote an admin back to user', async () => {
  const res = await request(app)
    .post(`/api/admin/users/12/demote`)
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

it('should ban a user', async () => {
  const res = await request(app)
    .post(`/api/admin/users/12/ban`)
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

it('should unban a user', async () => {
  const res = await request(app)
    .post(`/api/admin/users/12/unban`)
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
});

it('should allow super admin to fetch reports', async () => {
  const res = await request(app)
    .get('/api/admin/reports')
    .set('Cookie', superAdminCookie);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  
});

});
