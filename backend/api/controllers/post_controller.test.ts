import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

let cookie: string[];
let postId = 54;
let createdCommentId: number;
let createdPostId: number;

const registerAndLogin = async () => {
  const email = `posttester${Date.now()}@example.com`;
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

describe("Post Controller", () => {
  beforeAll(async () => {
    const user = await registerAndLogin();
    cookie = user.cookie;
  });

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

  it("should retrieve the created post", async () => {
    const res = await request(app)
      .get(`/api/post/by_id/${createdPostId}`)
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdPostId);
    expect(res.body.data.title).toBe("How to Build a Healthy Habit");
  });

  

});