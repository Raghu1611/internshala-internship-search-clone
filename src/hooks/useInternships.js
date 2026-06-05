import { useEffect, useState } from 'react';
import { fallbackInternships } from '../data/fallbackInternships.js';
import { fetchInternships } from '../services/internshipService.js';

/**
 * Custom hook that loads internship data from the API on mount.
 * Falls back to curated sample data if the live endpoint is unavailable.
 *
 * @returns {{ internships: Array, isLoading: boolean, notice: string }}
 */
export function useInternships() {
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadInternships() {
      try {
        const liveInternships = await fetchInternships();

        if (!isMounted) return;

        if (liveInternships.length === 0) {
          setInternships(fallbackInternships);
          setNotice(
            'Showing curated sample listings because the public API returned no usable records.',
          );
          return;
        }

        setInternships(liveInternships);
        setNotice('');
      } catch {
        if (!isMounted) return;
        setInternships(fallbackInternships);
        setNotice(
          'Showing sample listings because the live API could not be reached from this browser.',
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadInternships();

    return () => {
      isMounted = false;
    };
  }, []);

  return { internships, isLoading, notice };
}
