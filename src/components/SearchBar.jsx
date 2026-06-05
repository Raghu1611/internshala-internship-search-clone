import { Search, X } from 'lucide-react';
import React from 'react';

export default function SearchBar({ value, onChange }) {
  return (
    <label className="keyword-search" htmlFor="keyword-search">
      <Search aria-hidden="true" size={18} />
      <input
        id="keyword-search"
        type="search"
        placeholder="Search by profile, company, skill or city"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button className="icon-button" type="button" onClick={() => onChange('')} aria-label="Clear search">
          <X aria-hidden="true" size={16} />
        </button>
      ) : null}
    </label>
  );
}
