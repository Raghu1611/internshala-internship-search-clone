import { useMemo } from 'react';

/**
 * Pure filtering hook — keeps all filter logic out of the UI layer.
 * All filtering happens client-side; no additional API calls are made.
 *
 * @param {Array}  internships - Full list of internships loaded from the API.
 * @param {Object} filters     - Active filter values (profile, location, duration, stipend, partTime).
 * @param {string} keyword     - Free-text search string.
 * @returns {Array} Internships that match every active filter.
 */
export function useFilteredInternships(internships, filters, keyword) {
  return useMemo(() => {
    const keywordText = keyword.trim().toLowerCase();
    const profileText = filters.profile.trim().toLowerCase();
    const locationText = filters.location.trim().toLowerCase();
    const durationLimit = Number(filters.duration);
    const stipendLimit = Number(filters.stipend);

    return internships.filter((internship) => {
      // Build one searchable string for the keyword check
      const searchableText = [
        internship.title,
        internship.profile,
        internship.company,
        internship.location,
        internship.description,
        internship.skills.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      const matchesKeyword = !keywordText || searchableText.includes(keywordText);
      const matchesProfile =
        !profileText ||
        internship.profile.toLowerCase().includes(profileText) ||
        internship.title.toLowerCase().includes(profileText);
      const matchesLocation =
        !locationText || internship.location.toLowerCase().includes(locationText);
      const matchesDuration =
        !durationLimit ||
        internship.durationMonths === 0 ||
        internship.durationMonths <= durationLimit;
      const matchesStipend = internship.minStipend >= stipendLimit;
      const matchesPartTime = !filters.partTime || internship.isPartTime;

      return (
        matchesKeyword &&
        matchesProfile &&
        matchesLocation &&
        matchesDuration &&
        matchesStipend &&
        matchesPartTime
      );
    });
  }, [internships, filters, keyword]);
}
