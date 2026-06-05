import { SearchX } from 'lucide-react';
import React from 'react';

export default function EmptyState({ onClear }) {
  return (
    <div className="empty-state">
      <SearchX aria-hidden="true" size={34} />
      <h3>No internships found</h3>
      <p>Try clearing a filter or searching for a broader profile, skill, or location.</p>
      <button className="primary-button" type="button" onClick={onClear}>
        Clear filters
      </button>
    </div>
  );
}
