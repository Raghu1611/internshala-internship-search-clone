/**
 * Application-wide constants shared across components.
 * Centralising these avoids magic numbers scattered through the codebase.
 */

/** Stipend range slider step markers (in ₹/month). */
export const STIPEND_MARKS = [0, 2000, 4000, 6000, 8000, 10000];

/** Duration dropdown options (in months). */
export const DURATION_OPTIONS = [1, 2, 3, 4, 6, 12, 24, 36];

/** Maximum number of profile / location suggestions shown in datalist. */
export const MAX_FILTER_SUGGESTIONS = 24;

/** Maximum number of skills shown per internship card. */
export const MAX_SKILLS_SHOWN = 5;

/** Default empty state for all active filters. */
export const EMPTY_FILTERS = {
  profile: '',
  location: '',
  duration: '',
  stipend: 0,
  partTime: false,
};
