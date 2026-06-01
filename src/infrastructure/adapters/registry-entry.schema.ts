import type { HarbourService } from '../../domain/entities/harbour-service';

export interface RegistryEntryJson {
  id: string;
  name: string;
  url: string;
  description: string;
  category?: string;
  requiredScopes?: string[];
}

const DEFAULT_CATEGORY = 'General';

export class InvalidRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidRegistryError';
  }
}

export function parseRegistryEntries(data: unknown): readonly HarbourService[] {
  if (!Array.isArray(data)) {
    throw new InvalidRegistryError('Registry must be a JSON array');
  }

  return data.map((entry, index) => parseRegistryEntry(entry, index));
}

function parseRegistryEntry(entry: unknown, index: number): HarbourService {
  if (typeof entry !== 'object' || entry === null) {
    throw new InvalidRegistryError(`Entry at index ${index} must be an object`);
  }

  const row = entry as Record<string, unknown>;
  const id = requireString(row.id, `entries[${index}].id`);
  const name = requireString(row.name, `entries[${index}].name`);
  const url = requireString(row.url, `entries[${index}].url`);
  const description = requireString(row.description, `entries[${index}].description`);
  const category = parseCategory(row.category, index);
  const requiredScopes = parseScopes(row.requiredScopes, index);

  return { id, name, url, description, category, requiredScopes };
}

function parseCategory(value: unknown, index: number): string {
  if (value === undefined) {
    return DEFAULT_CATEGORY;
  }
  return requireString(value, `entries[${index}].category`);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidRegistryError(`${field} must be a non-empty string`);
  }
  return value.trim();
}

function parseScopes(value: unknown, index: number): readonly string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new InvalidRegistryError(`entries[${index}].requiredScopes must be an array`);
  }
  return value.map((scope, scopeIndex) =>
    requireString(scope, `entries[${index}].requiredScopes[${scopeIndex}]`),
  );
}
