import { X } from 'lucide-react';
import React from 'react';

export default function ActiveFilters({ filters, keyword, onRemove, onClearKeyword, onClearAll }) {
  const chips = getChips(filters, keyword);

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="active-filters" aria-label="Active filters">
      <div className="active-filters-label">
        <strong>Active filters</strong>
        <button type="button" onClick={onClearAll}>
          Clear all
        </button>
      </div>

      <div className="filter-chips">
        {chips.map((chip) => (
          <button
            className="filter-chip"
            type="button"
            key={chip.key}
            onClick={() => {
              if (chip.key === 'keyword') {
                onClearKeyword();
                return;
              }

              onRemove(chip.key);
            }}
          >
            <span>{chip.label}</span>
            <X aria-hidden="true" size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}

function getChips(filters, keyword) {
  const chips = [];
  const trimmedKeyword = keyword.trim();

  if (trimmedKeyword) {
    chips.push({ key: 'keyword', label: `Search: ${trimmedKeyword}` });
  }

  if (filters.profile) {
    chips.push({ key: 'profile', label: `Profile: ${filters.profile}` });
  }

  if (filters.location) {
    chips.push({ key: 'location', label: `Location: ${filters.location}` });
  }

  if (filters.duration) {
    chips.push({ key: 'duration', label: `Duration: up to ${filters.duration} months` });
  }

  if (Number(filters.stipend) > 0) {
    chips.push({
      key: 'stipend',
      label: `Stipend: Rs. ${Number(filters.stipend).toLocaleString('en-IN')}+`,
    });
  }

  if (filters.partTime) {
    chips.push({ key: 'partTime', label: 'Part-time' });
  }

  return chips;
}
