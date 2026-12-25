export function indexOfAppearanceOption<const T extends readonly string[]>(
  options: T,
  candidate: string,
  fallbackIndex = 0
): number {
  const index = (options as readonly string[]).indexOf(candidate);
  if (index >= 0) return index;
  return Number.isInteger(fallbackIndex) && fallbackIndex >= 0 && fallbackIndex < options.length
    ? fallbackIndex
    : 0;
}
