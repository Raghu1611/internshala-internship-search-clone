import { ChevronDown, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

/**
 * Custom searchable dropdown — replaces <input list="..."> + <datalist>.
 * Renders its own white suggestion list so OS dark-mode never affects it.
 *
 * Props:
 *   id          – linked to the visible <label htmlFor>
 *   placeholder – grey hint text when empty
 *   value       – controlled value string
 *   onChange    – called with the new string value
 *   options     – string[] of suggestions
 */
export default function FilterDropdown({ id, placeholder, value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const containerRef = useRef(null);

  // Keep internal query in sync when the parent clears the value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close on outside click
  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(query.toLowerCase()),
  );

  function handleInputChange(e) {
    const val = e.target.value;
    setQuery(val);
    onChange(val);           // live filter as user types
    setIsOpen(true);
  }

  function handleSelect(opt) {
    setQuery(opt);
    onChange(opt);
    setIsOpen(false);
  }

  function handleClear() {
    setQuery('');
    onChange('');
    setIsOpen(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') setIsOpen(false);
  }

  return (
    <div className="fd-container" ref={containerRef}>
      <div className={`fd-input-wrap ${isOpen ? 'focused' : ''}`}>
        <input
          id={id}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
        />
        {query ? (
          <button
            className="fd-clear"
            type="button"
            onClick={handleClear}
            aria-label="Clear"
            tabIndex={-1}
          >
            <X size={13} />
          </button>
        ) : (
          <ChevronDown
            className="fd-chevron"
            size={15}
            aria-hidden="true"
            onClick={() => setIsOpen((o) => !o)}
          />
        )}
      </div>

      {isOpen && filtered.length > 0 && (
        <ul
          className="fd-list"
          id={`${id}-list`}
          role="listbox"
          aria-label={placeholder}
        >
          {filtered.map((opt) => (
            <li
              key={opt}
              role="option"
              aria-selected={opt === value}
              className={`fd-option ${opt === value ? 'selected' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault(); // prevent input blur before click fires
                handleSelect(opt);
              }}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
