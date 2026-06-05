import React, { useEffect, useMemo, useState } from 'react';
import { Bell, SlidersHorizontal } from 'lucide-react';
import ActiveFilters from './components/ActiveFilters.jsx';
import EmptyState from './components/EmptyState.jsx';
import FiltersPanel from './components/FiltersPanel.jsx';
import InternshipCard from './components/InternshipCard.jsx';
import SearchBar from './components/SearchBar.jsx';
import TopNav from './components/TopNav.jsx';
import { fallbackInternships } from './data/fallbackInternships.js';
import { fetchInternships } from './services/internshipService.js';

const emptyFilters = {
  profile: '',
  location: '',
  duration: '',
  stipend: 0,
  partTime: false,
};

export default function App() {
  const [internships, setInternships] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadInternships() {
      try {
        const liveInternships = await fetchInternships();

        if (!isMounted) {
          return;
        }

        if (liveInternships.length === 0) {
          setInternships(fallbackInternships);
          setNotice('Showing curated sample listings because the public API returned no usable records.');
          return;
        }

        setInternships(liveInternships);
        setNotice('');
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setInternships(fallbackInternships);
        setNotice('Showing sample listings because the live API could not be reached from this browser.');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadInternships();

    return () => {
      isMounted = false;
    };
  }, []);

  const profileOptions = useMemo(
    () => unique(internships.map((internship) => internship.profile || internship.title)).slice(0, 24),
    [internships],
  );

  const locationOptions = useMemo(
    () =>
      unique(
        internships.flatMap((internship) =>
          internship.location
            .split(',')
            .map((location) => location.replace(/\(Hybrid\)/gi, '').trim())
            .filter(Boolean),
        ),
      ).slice(0, 24),
    [internships],
  );

  const filteredInternships = useMemo(() => {
    const keywordText = keyword.trim().toLowerCase();
    const profileText = filters.profile.trim().toLowerCase();
    const locationText = filters.location.trim().toLowerCase();
    const durationLimit = Number(filters.duration);
    const stipendLimit = Number(filters.stipend);

    return internships.filter((internship) => {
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
      const matchesLocation = !locationText || internship.location.toLowerCase().includes(locationText);
      const matchesDuration = !durationLimit || internship.durationMonths === 0 || internship.durationMonths <= durationLimit;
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
  }, [filters, internships, keyword]);

  const totalInternshipsLabel = isLoading
    ? 'Loading internships'
    : `${internships.length.toLocaleString('en-IN')} Total Internships`;

  function updateFilter(key, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [key]: value,
    }));
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setKeyword('');
  }

  function removeFilter(key) {
    const nextValue = key === 'stipend' ? 0 : key === 'partTime' ? false : '';
    updateFilter(key, nextValue);
  }

  return (
    <div className="app">
      <TopNav />

      <main>
        <section className="search-strip">
          <div>
            <p className="breadcrumb">Home / Internships</p>
            <h1>{totalInternshipsLabel}</h1>
            <p>Latest internships in India with filters that work instantly on the loaded results.</p>
          </div>
          <SearchBar value={keyword} onChange={setKeyword} />
        </section>

        <div className="page-shell">
          <FiltersPanel
            filters={filters}
            onFilterChange={updateFilter}
            onClear={clearFilters}
            profileOptions={profileOptions}
            locationOptions={locationOptions}
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
          />

          <section className="results-panel">
            <div className="results-toolbar">
              <button className="filter-toggle" type="button" onClick={() => setIsFilterOpen(true)}>
                <SlidersHorizontal aria-hidden="true" size={17} />
                Filters
              </button>

              <div>
                <h2>Latest Summer Internships</h2>
                <p>
                  {isLoading
                    ? 'Loading internships...'
                    : `${filteredInternships.length.toLocaleString('en-IN')} of ${internships.length.toLocaleString(
                        'en-IN',
                      )} internships matched`}
                </p>
              </div>

              <button className="alert-button" type="button">
                <Bell aria-hidden="true" size={16} />
                Save this search
              </button>
            </div>

            {notice ? <div className="notice">{notice}</div> : null}

            <ActiveFilters
              filters={filters}
              keyword={keyword}
              onRemove={removeFilter}
              onClearKeyword={() => setKeyword('')}
              onClearAll={clearFilters}
            />

            {isLoading ? (
              <div className="skeleton-stack" aria-label="Loading internships">
                <span />
                <span />
                <span />
              </div>
            ) : filteredInternships.length > 0 ? (
              <div className="internship-list">
                {filteredInternships.map((internship) => (
                  <InternshipCard internship={internship} key={internship.id} />
                ))}
              </div>
            ) : (
              <EmptyState onClear={clearFilters} />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((first, second) => first.localeCompare(second));
}
