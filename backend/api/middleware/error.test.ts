import {jest} from '@jest/globals'
import { errorHandler } from './error.js';
import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodIssueCode } from 'zod';

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.headersSent = false;
  return res as Response;
};

describe('errorHandler middleware', () => {
  let req: Request;
  let res: Response;
  let next: NextFunction;

  beforeEach(() => {
    req = {} as Request;
    res = mockResponse();
    next = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('handles ZodError with normal issues', () => {
    const zodError = new ZodError([
      {
        code: ZodIssueCode.invalid_type,
        expected: 'string',
        received: 'number',
        path: ['username'],
        message: 'Expected string, received number',
      },
    ]);

    errorHandler(zodError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Validation failed',
      errors: [
        {
          field: 'username',
          message: 'Expected string, received number',
        },
      ],
    });
  });

  test("handles ZodError with 'unrecognized_keys'", () => {
    const zodError = new ZodError([
      {
        code: ZodIssueCode.unrecognized_keys,
        keys: ['extraField'],
        path: [],
        message: 'Unrecognized key(s) in object',
      },
    ]);

    errorHandler(zodError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Validation failed',
      errors: [
        {
          field: 'body',
          message: "Unrecognized key(s) in object: 'extraField'",
        },
      ],
    });
  });

  test('handles generic error when res.headersSent is false', () => {
    const error = new Error('Database connection failed');

    errorHandler(error, req, res, next);

    expect(console.error).toHaveBeenCalledWith(error);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: 'An unexpected error occurred.',
    });
    expect(next).not.toHaveBeenCalled();
  });

  test('calls next if res.headersSent is true', () => {
    const error = new Error('Any error');
    res.headersSent = true;

    errorHandler(error, req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
