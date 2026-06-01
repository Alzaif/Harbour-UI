export class ServiceNotFoundError extends Error {
  readonly code = 'SERVICE_NOT_FOUND' as const;

  constructor(readonly serviceId: string) {
    super(`Service not found: ${serviceId}`);
    this.name = 'ServiceNotFoundError';
  }
}
