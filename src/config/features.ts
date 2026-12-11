/**
 * Reference Device Catalog listing switch.
 *
 * Unlisted 2026-12-07: a regulatory audit found most 510(k) numbers in the
 * catalog pointed to unrelated or non-existent FDA records.
 * Re-listed 2026-12-11 (Phase 2A): all 12 Gold-Standard devices were audited
 * against openFDA and primary citations (unestablished σ_REF marked null),
 * while Silver (17) and Bronze (19) verification remains in progress with
 * unverified FDA 510(k) fields omitted in the UI until signed off.
 */
export const REFERENCE_CATALOG_LISTED = true;

/** Every route that serves catalog content. */
export const REFERENCE_CATALOG_PATHS = [
  '/reference-device-catalog',
  '/reference-devices',
  '/protocol/reference-devices',
] as const;
