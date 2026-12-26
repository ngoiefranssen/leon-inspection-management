/** Old links used packing. The operation is now packaging. */
export function canonicalOperationSlug(slug: string | undefined) {
  if (!slug) return undefined;
  if (slug === 'sampling-mnn' || slug === 'sampling-packaging' || slug === 'sampling-packing') return 'sampling';
  return slug.replace(/-packing$/, '-packaging');
}
