import { BriefcaseBusiness, Clock3, IndianRupee, MapPin, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import React from 'react';

const stipendMarks = [0, 2000, 4000, 6000, 8000, 10000];
const durationOptions = [1, 2, 3, 4, 6, 12, 24, 36];

export default function FiltersPanel({
  filters,
  onFilterChange,
  onClear,
  profileOptions,
  locationOptions,
  isOpen,
  onClose,
}) {
  const hasFilters = Boolean(
    filters.profile || filters.location || filters.duration || Number(filters.stipend) > 0,
  );

  return (
    <>
      <div className={`filter-backdrop ${isOpen ? 'visible' : ''}`} onClick={onClose} />
      <aside className={`filters-panel ${isOpen ? 'open' : ''}`} aria-label="Internship filters">
        <div className="filters-heading">
          <div>
            <p className="eyebrow">
              <SlidersHorizontal aria-hidden="true" size={15} />
              Filters
            </p>
            <h2>Refine internships</h2>
          </div>
          <button className="icon-button mobile-only" type="button" onClick={onClose} aria-label="Close filters">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="filter-group">
          <label htmlFor="profile-filter">
            <BriefcaseBusiness aria-hidden="true" size={16} />
            Profile
          </label>
          <input
            id="profile-filter"
            list="profile-options"
            placeholder="e.g. Web Development"
            value={filters.profile}
            onChange={(event) => onFilterChange('profile', event.target.value)}
          />
          <datalist id="profile-options">
            {profileOptions.map((profile) => (
              <option value={profile} key={profile} />
            ))}
          </datalist>
        </div>

        <div className="filter-group">
          <label htmlFor="location-filter">
            <MapPin aria-hidden="true" size={16} />
            Location
          </label>
          <input
            id="location-filter"
            list="location-options"
            placeholder="e.g. Bangalore"
            value={filters.location}
            onChange={(event) => onFilterChange('location', event.target.value)}
          />
          <datalist id="location-options">
            {locationOptions.map((location) => (
              <option value={location} key={location} />
            ))}
          </datalist>
        </div>

        <div className="filter-group">
          <label htmlFor="duration-filter">
            <Clock3 aria-hidden="true" size={16} />
            Max. duration
          </label>
          <select
            id="duration-filter"
            value={filters.duration}
            onChange={(event) => onFilterChange('duration', event.target.value)}
          >
            <option value="">Any duration</option>
            {durationOptions.map((months) => (
              <option value={months} key={months}>
                Up to {months} {months === 1 ? 'month' : 'months'}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group stipend-filter">
          <label htmlFor="stipend-filter">
            <IndianRupee aria-hidden="true" size={16} />
            Desired minimum monthly stipend
          </label>
          <div className="range-value">Rs. {Number(filters.stipend).toLocaleString('en-IN')}</div>
          <input
            id="stipend-filter"
            type="range"
            min="0"
            max="10000"
            step="2000"
            value={filters.stipend}
            onChange={(event) => onFilterChange('stipend', Number(event.target.value))}
          />
          <div className="range-marks" aria-hidden="true">
            {stipendMarks.map((mark) => (
              <span key={mark}>{mark === 0 ? '0' : `${mark / 1000}K`}</span>
            ))}
          </div>
        </div>

        <div className="quick-filters">
          <label>
            <input
              type="checkbox"
              checked={filters.location.toLowerCase() === 'work from home'}
              onChange={(event) => onFilterChange('location', event.target.checked ? 'Work from home' : '')}
            />
            Work from home
          </label>
          <label>
            <input
              type="checkbox"
              checked={filters.partTime}
              onChange={(event) => onFilterChange('partTime', event.target.checked)}
            />
            Part-time
          </label>
        </div>

        <button className="clear-button" type="button" onClick={onClear} disabled={!hasFilters && !filters.partTime}>
          <RotateCcw aria-hidden="true" size={16} />
          Clear all
        </button>
      </aside>
    </>
  );
}
