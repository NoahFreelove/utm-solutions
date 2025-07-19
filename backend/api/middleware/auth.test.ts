import {jest} from '@jest/globals'
import { verifyToken } from './auth.js';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

dotenv.config(); // load your .env file with JWT_SECRET

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res as Response;
};

describe('verifyToken middleware with real JWT', () => {
  const mockNext: NextFunction = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return 401 if token is invalid', () => {
    const req = {
      path: '/api/protected',
      cookies: { accessToken: 'invalid.token.value' },
    } as unknown as Request;

    const res = mockResponse();

    verifyToken(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Unauthorized',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  test('should call next and set req.user if token is valid', () => {
    const userPayload = { id: 'user123' };
    const token = jwt.sign(userPayload, process.env.JWT_SECRET!, { expiresIn: '1h' });

    const req = {
      path: '/api/protected',
      cookies: { accessToken: token },
    } as unknown as Request;

    const res = mockResponse();

    verifyToken(req, res, mockNext);

    expect(req.user).toMatchObject(userPayload);
    expect(mockNext).toHaveBeenCalled();
  });
});
