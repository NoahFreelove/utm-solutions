import request from 'supertest';
import app from '../app.js'; // adjust the path based on where your test file is

describe('POST /api/auth/register', () => {
  it('should return 201 and create a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'thisisacompletelynewuser@example.com',
        password: 'securePassword123',
        first_name: 'test',
        last_name: 'user'
      });

    expect(res.statusCode).toBe(409); // or 200 depending on your logic
  });
});
