import React, { useMemo, useState } from 'react';
import { Bell, SlidersHorizontal } from 'lucide-react';

import ActiveFilters from './components/ActiveFilters.jsx';
import EmptyState from './components/EmptyState.jsx';
import FiltersPanel from './components/FiltersPanel.jsx';
import InternshipCard from './components/InternshipCard.jsx';
import SearchBar from './components/SearchBar.jsx';
import TopNav from './components/TopNav.jsx';

import { EMPTY_FILTERS, MAX_FILTER_SUGGESTIONS } from './data/constants.js';
import { useInternships } from './hooks/useInternships.js';
import { useFilteredInternships } from './hooks/useFilteredInternships.js';

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Returns a sorted, de-duplicated array from a list of strings. */
function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const { internships, isLoading, notice } = useInternships();

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [keyword, setKeyword] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Derive autocomplete suggestions from the loaded data
  const profileOptions = useMemo(
    () =>
      unique(internships.map((i) => i.profile || i.title)).slice(
        0,
        MAX_FILTER_SUGGESTIONS,
      ),
    [internships],
  );

  const locationOptions = useMemo(
    () =>
      unique(
        internships.flatMap((i) =>
          i.location
            .split(',')
            .map((loc) => loc.replace(/\(Hybrid\)/gi, '').trim())
            .filter(Boolean),
        ),
      ).slice(0, MAX_FILTER_SUGGESTIONS),
    [internships],
  );

  // All filtering happens here in the frontend — no additional API requests
  const filteredInternships = useFilteredInternships(internships, filters, keyword);

  // ─── filter handlers ─────────────────────────────────────────────────────

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function removeFilter(key) {
    const resetValue = key === 'stipend' ? 0 : key === 'partTime' ? false : '';
    updateFilter(key, resetValue);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setKeyword('');
  }

  // ─── render ──────────────────────────────────────────────────────────────

  const totalLabel = isLoading
    ? 'Loading internships…'
    : `${internships.length.toLocaleString('en-IN')} Total Internships`;

  return (
    <div className="app">
      <TopNav />

      <main>
        {/* ── Hero strip with title + keyword search ── */}
        <section className="search-strip">
          <div>
            <p className="breadcrumb">Home / Internships</p>
            <h1>{totalLabel}</h1>
            <p>Latest internships in India — filters apply instantly without any extra requests.</p>
          </div>
          <SearchBar value={keyword} onChange={setKeyword} />
        </section>

        {/* ── Two-column layout: filters sidebar + results ── */}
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

          <section className="results-panel" aria-label="Internship results">
            {/* Toolbar: mobile filter button, heading, save-search button */}
            <div className="results-toolbar">
              <button
                className="filter-toggle"
                type="button"
                onClick={() => setIsFilterOpen(true)}
                aria-label="Open filters"
              >
                <SlidersHorizontal aria-hidden="true" size={17} />
                Filters
              </button>

              <div>
                <h2>Latest Summer Internships</h2>
                <p>
                  {isLoading
                    ? 'Loading internships…'
                    : `${filteredInternships.length.toLocaleString('en-IN')} of ${internships.length.toLocaleString('en-IN')} internships matched`}
                </p>
              </div>

              <button className="alert-button" type="button">
                <Bell aria-hidden="true" size={16} />
                Save this search
              </button>
            </div>

            {/* API notice (shown when falling back to sample data) */}
            {notice && <div className="notice">{notice}</div>}

            {/* Active filter chips */}
            <ActiveFilters
              filters={filters}
              keyword={keyword}
              onRemove={removeFilter}
              onClearKeyword={() => setKeyword('')}
              onClearAll={clearFilters}
            />

            {/* Results: skeleton → cards → empty state */}
            {isLoading ? (
              <div className="skeleton-stack" aria-label="Loading internships">
                <span />
                <span />
                <span />
              </div>
            ) : filteredInternships.length > 0 ? (
              <div className="internship-list">
                {filteredInternships.map((internship) => (
                  <InternshipCard key={internship.id} internship={internship} />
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
