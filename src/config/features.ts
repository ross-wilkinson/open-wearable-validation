/**
 * Reference Device Catalog listing switch.
 *
 * Unlisted 2026-12-07: a regulatory audit found most 510(k) numbers in the
 * catalog point to unrelated or non-existent FDA records. The pages stay in
 * the codebase but are hidden and their routes redirect home until each tier
 * (gold, then silver, then bronze) passes strict verification and sign-off.
 * Set to true to relist.
 */
export const REFERENCE_CATALOG_LISTED = false;

/** Every route that serves catalog content. */
export const REFERENCE_CATALOG_PATHS = [
  '/reference-device-catalog',
  '/reference-devices',
  '/protocol/reference-devices',
] as const;
