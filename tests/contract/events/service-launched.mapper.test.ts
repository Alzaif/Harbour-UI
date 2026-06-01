import { describe, expect, it } from 'vitest';
import { mapServiceLaunchedToV1 } from '@/application/mappers/service-launched.mapper';
import type { ServiceLaunchedEvent } from '@/domain/events/service-launched';

describe('mapServiceLaunchedToV1', () => {
  it('maps domain event to integration contract v1', () => {
    const event: ServiceLaunchedEvent = {
      type: 'harbour.domain.service-launched',
      occurredAt: '2026-05-24T12:00:00.000Z',
      service: {
        id: 'notes',
        name: 'Notes',
        url: 'https://notes.harbour.local',
        description: 'Family notes',
        category: 'Knowledge',
        requiredScopes: [],
      },
    };

    const payload = mapServiceLaunchedToV1(event);

    expect(payload).toEqual({
      schema: 'harbour.service-launched.v1',
      occurredAt: '2026-05-24T12:00:00.000Z',
      serviceId: 'notes',
      serviceName: 'Notes',
      serviceUrl: 'https://notes.harbour.local',
    });
  });
});
