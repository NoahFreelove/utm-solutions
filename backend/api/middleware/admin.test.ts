import {jest} from '@jest/globals'
import { Request, Response, NextFunction } from 'express';
import { requireAdminOrSuperAdmin, requireSuperAdmin } from './admin.js';

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res as Response;
};

describe('Admin Middleware', () => {
  let mockNext: NextFunction;

  beforeEach(() => {
    mockNext = jest.fn();
  });

  describe('requireAdminOrSuperAdmin', () => {
    test('allows admin (adminLevel 1)', () => {
      const req = { user: { adminLevel: 1 } } as Request;
      const res = mockResponse();

      requireAdminOrSuperAdmin(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    test('allows super admin (adminLevel 2)', () => {
      const req = { user: { adminLevel: 2 } } as Request;
      const res = mockResponse();

      requireAdminOrSuperAdmin(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    test('denies non-admin (adminLevel 0)', () => {
      const req = { user: { adminLevel: 0 } } as Request;
      const res = mockResponse();

      requireAdminOrSuperAdmin(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied. Admin or Super Admin role required.',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('requireSuperAdmin', () => {
    test('allows super admin (adminLevel 2)', () => {
      const req = { user: { adminLevel: 2 } } as Request;
      const res = mockResponse();

      requireSuperAdmin(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    test('denies admin (adminLevel 1)', () => {
      const req = { user: { adminLevel: 1 } } as Request;
      const res = mockResponse();

      requireSuperAdmin(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied. Super Admin role required.',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test('denies regular user (adminLevel 0)', () => {
      const req = { user: { adminLevel: 0 } } as Request;
      const res = mockResponse();

      requireSuperAdmin(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Access denied. Super Admin role required.',
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
