import { beforeEach, describe, expect, jest, test } from '@jest/globals';

const databaseConnection = { readyState: 0 };
const redis = { status: 'wait' };
const config = { NODE_ENV: 'development' };
const logger = { error: jest.fn(), warn: jest.fn() };
const getAllStatuses = jest.fn();
const getRecentIncidents = jest.fn();
const getUserFromToken = jest.fn();
const toPublicUser = jest.fn();

jest.unstable_mockModule('mongoose', () => ({
  default: { connection: databaseConnection },
}));
jest.unstable_mockModule('../src/config/redis.js', () => ({ redis }));
jest.unstable_mockModule('../src/config/config.js', () => ({ config }));
jest.unstable_mockModule('../src/utils/logger.js', () => ({ logger }));
jest.unstable_mockModule('../src/services/statusService.js', () => ({
  getAllStatuses,
  getRecentIncidents,
}));
jest.unstable_mockModule('../src/services/authService.js', () => ({
  getUserFromToken,
  toPublicUser,
}));

const { getHealth } = await import('../src/controllers/health.controller.js');
const { getStatuses, getIncidents } = await import('../src/controllers/status.controller.js');
const { errorHandler, notFound } = await import('../src/middlewares/errorHandler.js');
const { protect } = await import('../src/middlewares/auth.js');

const makeResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

beforeEach(() => {
  jest.resetAllMocks();
  databaseConnection.readyState = 0;
  redis.status = 'wait';
  config.NODE_ENV = 'development';
});

describe('health controller', () => {
  test('returns a successful health response when MongoDB and Redis are ready', () => {
    databaseConnection.readyState = 1;
    redis.status = 'ready';
    const res = makeResponse();

    getHealth({}, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Server is healthy',
      data: {
        uptime: expect.any(Number),
        database: 'connected',
        redis: 'connected',
      },
    });
  });

  test('returns 503 and dependency state when either dependency is unavailable', () => {
    databaseConnection.readyState = 1;
    const res = makeResponse();

    getHealth({}, res);

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Service unavailable',
      data: {
        uptime: expect.any(Number),
        database: 'connected',
        redis: 'disconnected',
      },
    });
  });
});

describe('status controllers', () => {
  test('returns the service status list in the standard API response shape', async () => {
    const statuses = [{ key: 'outlook-web', status: 'up' }];
    getAllStatuses.mockResolvedValue(statuses);
    const res = makeResponse();

    await getStatuses({}, res, jest.fn());

    expect(getAllStatuses).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'OK',
      data: statuses,
    });
  });

  test('passes asynchronous service errors to Express error middleware', async () => {
    const error = new Error('status database unavailable');
    getRecentIncidents.mockRejectedValue(error);
    const next = jest.fn();

    await getIncidents({}, makeResponse(), next);

    expect(next).toHaveBeenCalledWith(error);
  });
});

describe('error middleware', () => {
  test('returns a 404 response for unknown routes', () => {
    const res = makeResponse();

    notFound({ originalUrl: '/api/missing' }, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Route not found: /api/missing',
    });
  });

  describe('authentication middleware', () => {
    test('rejects requests without a session token', async () => {
      const next = jest.fn();

      await protect({ headers: {}, cookies: {} }, makeResponse(), next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Authentication required', statusCode: 401 })
      );
      expect(getUserFromToken).not.toHaveBeenCalled();
    });

    test('loads the public user from a bearer token', async () => {
      const user = { id: 'user-1', name: 'Example', email: 'user@example.com' };
      getUserFromToken.mockResolvedValue({ id: 'user-1', password: 'not-public' });
      toPublicUser.mockReturnValue(user);
      const req = { headers: { authorization: 'Bearer signed-token' }, cookies: {} };
      const next = jest.fn();

      await protect(req, makeResponse(), next);

      expect(getUserFromToken).toHaveBeenCalledWith('signed-token');
      expect(toPublicUser).toHaveBeenCalledWith({ id: 'user-1', password: 'not-public' });
      expect(req.user).toEqual(user);
      expect(next).toHaveBeenCalledWith();
    });
  });

  test('hides internal error details in production', () => {
    config.NODE_ENV = 'production';
    const res = makeResponse();

    errorHandler(
      new Error('database password leaked'),
      { method: 'GET', originalUrl: '/api/status' },
      res,
      jest.fn()
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Internal server error',
    });
    expect(logger.error).toHaveBeenCalled();
  });
});
