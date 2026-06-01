import type { HarbourService } from '../domain/entities/harbour-service';

export interface ServiceCategoryGroup {
  readonly category: string;
  readonly services: readonly HarbourService[];
}

/** Groups services by category, sorted alphabetically by category name. */
export function groupServicesByCategory(
  services: readonly HarbourService[],
): readonly ServiceCategoryGroup[] {
  const byCategory = new Map<string, HarbourService[]>();

  for (const service of services) {
    const existing = byCategory.get(service.category);
    if (existing) {
      existing.push(service);
    } else {
      byCategory.set(service.category, [service]);
    }
  }

  return [...byCategory.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, grouped]) => ({
      category,
      services: grouped.sort((a, b) => a.name.localeCompare(b.name)),
    }));
}
