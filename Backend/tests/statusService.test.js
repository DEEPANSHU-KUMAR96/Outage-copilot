import { beforeEach, describe, expect, jest, test } from '@jest/globals';

const service = {
  key: 'outlook-web',
  name: 'Outlook web',
  url: 'https://outlook.office.com',
};
const controlUrl = 'https://control.example.test';
const serviceStatusModel = {
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
};
const incidentModel = {
  create: jest.fn(),
  findOne: jest.fn(),
  updateMany: jest.fn(),
};
const httpCheck = jest.fn();
const logger = { info: jest.fn(), warn: jest.fn() };

jest.unstable_mockModule('../src/config/services.js', () => ({
  CONTROL_URL: controlUrl,
  MONITORED_SERVICES: [service],
}));
jest.unstable_mockModule('../src/checks/httpCheck.js', () => ({ httpCheck }));
jest.unstable_mockModule('../src/models/serviceStatus.js', () => ({
  ServiceStatus: serviceStatusModel,
}));
jest.unstable_mockModule('../src/models/incident.js', () => ({
  Incident: incidentModel,
}));
jest.unstable_mockModule('../src/utils/logger.js', () => ({ logger }));

const { checkAllServices } = await import('../src/services/statusService.js');
const { INCIDENT_STATUS, SERVICE_STATUS } = await import('../src/constants/statuses.js');

beforeEach(() => {
  jest.clearAllMocks();
  serviceStatusModel.findOne.mockResolvedValue(null);
  serviceStatusModel.findOneAndUpdate.mockImplementation(async (_query, update) => ({
    key: service.key,
    ...update.$set,
  }));
  incidentModel.create.mockResolvedValue({ id: 'incident-1' });
  incidentModel.findOne.mockResolvedValue(null);
  incidentModel.updateMany.mockResolvedValue({ modifiedCount: 0 });
});

describe('checkAllServices', () => {
  test('skips monitored services when the control check reports an outage', async () => {
    httpCheck.mockResolvedValueOnce({ status: SERVICE_STATUS.DOWN });

    await expect(checkAllServices()).resolves.toEqual([]);

    expect(httpCheck).toHaveBeenCalledTimes(1);
    expect(httpCheck).toHaveBeenCalledWith(controlUrl);
    expect(incidentModel.updateMany).toHaveBeenCalledWith(
      {
        status: INCIDENT_STATUS.OPEN,
        serviceKey: { $nin: [service.key] },
      },
      expect.objectContaining({ $set: expect.objectContaining({ resolution: 'monitor_removed' }) })
    );
  });

  test('opens an incident only after the second consecutive failed check', async () => {
    httpCheck
      .mockResolvedValueOnce({ status: SERVICE_STATUS.UP })
      .mockResolvedValueOnce({ status: SERVICE_STATUS.DOWN, error: 'timeout' });

    await expect(checkAllServices()).resolves.toEqual([]);
    expect(incidentModel.create).not.toHaveBeenCalled();

    serviceStatusModel.findOne.mockResolvedValue({
      status: SERVICE_STATUS.DOWN,
      consecutiveFailures: 1,
    });
    httpCheck
      .mockResolvedValueOnce({ status: SERVICE_STATUS.UP })
      .mockResolvedValueOnce({ status: SERVICE_STATUS.DOWN, error: 'timeout' });

    const events = await checkAllServices();

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: 'opened',
      service: { status: SERVICE_STATUS.DOWN, consecutiveFailures: 2 },
      incident: { id: 'incident-1' },
    });
    expect(incidentModel.create).toHaveBeenCalledWith({
      serviceKey: service.key,
      serviceName: service.name,
      severity: SERVICE_STATUS.DOWN,
      lastError: 'timeout',
    });
  });

  test('resolves an open incident when the service recovers', async () => {
    const openIncident = {
      status: INCIDENT_STATUS.OPEN,
      save: jest.fn().mockResolvedValue(undefined),
    };
    serviceStatusModel.findOne.mockResolvedValue({
      status: SERVICE_STATUS.DOWN,
      consecutiveFailures: 2,
    });
    incidentModel.findOne.mockResolvedValue(openIncident);
    httpCheck
      .mockResolvedValueOnce({ status: SERVICE_STATUS.UP })
      .mockResolvedValueOnce({ status: SERVICE_STATUS.UP, responseTimeMs: 42 });

    const events = await checkAllServices();

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: 'resolved',
      service: { status: SERVICE_STATUS.UP, consecutiveFailures: 0 },
      incident: { status: INCIDENT_STATUS.RESOLVED, resolution: 'recovered' },
    });
    expect(openIncident.resolvedAt).toBeInstanceOf(Date);
    expect(openIncident.save).toHaveBeenCalledTimes(1);
  });
});
