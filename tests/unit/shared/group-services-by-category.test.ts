import { describe, expect, it } from 'vitest';
import type { HarbourService } from '@/domain/entities/harbour-service';
import { groupServicesByCategory } from '@/shared/group-services-by-category';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

const tasks: HarbourService = {
  id: 'tasks',
  name: 'Tasks',
  url: 'https://tasks.harbour.local',
  description: 'Shared tasks',
  category: 'Productivity',
  requiredScopes: [],
};

const recipes: HarbourService = {
  id: 'recipes',
  name: 'Recipes',
  url: 'https://recipes.harbour.local',
  description: 'Recipes',
  category: 'Home',
  requiredScopes: [],
};

describe('groupServicesByCategory', () => {
  it('groups and sorts categories alphabetically', () => {
    const groups = groupServicesByCategory([tasks, recipes, notes]);
    expect(groups.map((g) => g.category)).toEqual(['Home', 'Knowledge', 'Productivity']);
    expect(groups.find((g) => g.category === 'Knowledge')?.services).toEqual([notes]);
  });
});
