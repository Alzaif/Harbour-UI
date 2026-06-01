export function hasRequiredScopes(
  userScopes: readonly string[],
  requiredScopes: readonly string[],
): boolean {
  if (requiredScopes.length === 0) {
    return true;
  }
  const set = new Set(userScopes);
  return requiredScopes.every((scope) => set.has(scope));
}
