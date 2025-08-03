import request from 'supertest';
import app from '../app.js';
import { describe, it, expect, beforeAll } from '@jest/globals';

let cookie: string;
let chatroomId: number;
let projectId = 6;
let messageId: number;

async function registerAndLogin(email: string, password: string) {
 // await request(app).post('/api/auth/register').send({ email, password });
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { cookie: res.headers['set-cookie'] };
}


beforeAll(async () => {
  // You must create this project in your DB manually or with a helper
  const { cookie: userCookie } = await registerAndLogin('chatuser@example.com', 'Test@12345');
  cookie = userCookie;

  // Create a chatroom for the project
  const res = await request(app)
    .post('/api/chatroom/create')
    .set('Cookie', cookie)
    .send({ projectId, title: 'General Discussion' });

  expect(res.status).toBe(201);
  chatroomId = res.body.data.id;
});

describe('Chatroom Controller Integration', () => {
  it('should retrieve chatrooms for a project', async () => {
    const res = await request(app)
      .get(`/api/chatroom/by_project/${projectId}`)
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.some((r: any) => r.id === chatroomId)).toBe(true);
  });

  it('should return 403 if user is not a project member', async () => {
    const { cookie: outsiderCookie } = await registerAndLogin('outsider@example.com', 'Test@12345');
    const res = await request(app)
      .get(`/api/chatroom/by_project/${projectId}`)
      .set('Cookie', outsiderCookie);

    expect(res.status).toBe(403);
  });

  it('should retrieve messages from a chatroom (empty at first)', async () => {
    const res = await request(app)
      .get(`/api/chatroom/messages/${chatroomId}`)
      .query({ limit: '10', offset: '0' })
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should allow sending a message to a chatroom', async () => {
    const res = await request(app)
      .post('/api/chatroom/message')
      .set('Cookie', cookie)
      .send({
        chatroomId,
        bodyMd: 'Hello world!',
        isAnonymous: false,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.bodyMd).toBe('Hello world!');
    messageId = res.body.data.id;
  });

  it('should now show the new message in chatroom messages', async () => {
    const res = await request(app)
      .get(`/api/chatroom/messages/${chatroomId}`)
      .query({ limit: '10', offset: '0' })
      .set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.some((msg: any) => msg.id === messageId)).toBe(true);
  });

  it('should return 404 if chatroom does not exist (getMessages)', async () => {
    const res = await request(app)
      .get('/api/chatroom/messages/999999')
      .query({ limit: '5', offset: '0' })
      .set('Cookie', cookie);

    expect(res.status).toBe(404);
  });

  it('should return 404 when sending message to non-existent chatroom', async () => {
    const res = await request(app)
      .post('/api/chatroom/message')
      .set('Cookie', cookie)
      .send({
        chatroomId: 999999,
        bodyMd: 'Invalid!',
      });

    expect(res.status).toBe(404);
  });
});
