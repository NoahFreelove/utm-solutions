import {jest} from '@jest/globals'
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';

describe('POST /api/auth/register', () => {
  it('should return 409 and recognize that the email is already in use', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'thisisacompletelynewuser@example.com',
        password: 'securePassword123',
        first_name: 'test',
        last_name: 'user'
      });

    expect(res.statusCode).toBe(409);
  });
});

describe('POST /api/auth/register', () => {
it('should return 400 if required fields are missing in register', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      email: 'missingfields@example.com',
      password: 'test1234',
    });

  expect(res.status).toBe(400);
  expect(res.body.success).toBeFalsy();
});
})

 it('should register a user successfully with valid data', async () => {
    const email = `newuser${Date.now()}@example.com`;
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email,
        password: 'Test@12345',
        first_name: 'New',
        last_name: 'User',
        anonAlias: 'anon123'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.email).toBe(email);
  });

describe('POST /api/auth/login', () => {
  const testEmail = `testlogin${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  
  beforeAll(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: testPassword,
        first_name: 'Login',
        last_name: 'User'
      });
  });

  it('should login successfully with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.email).toBe(testEmail);
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('should return 401 with incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'WrongPassword!'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBeFalsy();
  });

  it('should return 400 for missing email field', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        password: 'anything'
      });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/logout', () => {
  it('should clear the access token cookie and return 200', async () => {
    // Register and login to get a valid accessToken cookie
    const email = `logouttest${Date.now()}@example.com`;
    const password = 'Test123!';

    await request(app)
      .post('/api/auth/register')
      .send({
        email,
        password,
        first_name: 'Logout',
        last_name: 'Tester',
      });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email, password });

    const cookie = loginRes.headers['set-cookie'][0];

    // Now logout using the cookie
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Logout successful');

    // Check that accessToken is being cleared
    const setCookie = res.headers['set-cookie']?.find((header: string) =>
      header.startsWith('accessToken='));

    expect(setCookie).toBeDefined();
    expect(setCookie).toContain('accessToken='); // should set it to empty
    expect(setCookie).toContain('Expires=');     // or Max-Age=0 depending on your config
  });
});


describe('GET /api/auth/me', () => {
  const email = `meuser${Date.now()}@example.com`;
  const password = 'StrongPassword123!';
  let cookie: string;

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send({
      email,
      password,
      first_name: 'Me',
      last_name: 'Test'
    });

    const res = await request(app).post('/api/auth/login').send({ email, password });
    cookie = res.headers['set-cookie'][0]; // Get JWT cookie
  });

  it('should return user profile if authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBeTruthy();
    expect(res.body.data.email).toBe(email);
  });

it('should return 404 if user not found in DB', async () => {
  const tamperedToken = jwt.sign(
    { userId: 9999999, adminLevel: 0 },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );

  const res = await request(app)
    .get('/api/auth/me')
    .set('Cookie', `accessToken=${tamperedToken}`);

  expect(res.status).toBe(404);
  expect(res.body.success).toBeFalsy();
});


  it('should return 401 if token is missing', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Unauthorized');
  });
});

it('should return 404 if user not found in DB', async () => {
  const tamperedToken = jwt.sign(
    { userId: 9999999, adminLevel: 0 },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );

  const res = await request(app)
    .get('/api/auth/me')
    .set('Cookie', `accessToken=${tamperedToken}`);

  expect(res.status).toBe(404);
  expect(res.body.success).toBeFalsy();
});
