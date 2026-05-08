import { useEffect, useRef, useState } from 'react';
import { searchPeople } from '../api/tmdb';
import type { PersonResult, SearchFilters } from '../types';

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
}

export function SearchBar({ filters, onChange }: SearchBarProps) {
  const [personSuggestions, setPersonSuggestions] = useState<PersonResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const personTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestionsRef = useRef<HTMLUListElement>(null);
  const personInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!filters.person.trim() || filters.personId !== null) {
      setPersonSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    if (personTimerRef.current) clearTimeout(personTimerRef.current);
    personTimerRef.current = setTimeout(async () => {
      try {
        const results = await searchPeople(filters.person);
        setPersonSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch {
        setPersonSuggestions([]);
      }
    }, 350);
    return () => {
      if (personTimerRef.current) clearTimeout(personTimerRef.current);
    };
  }, [filters.person, filters.personId]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        personInputRef.current &&
        !personInputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectPerson = (person: PersonResult) => {
    onChange({ ...filters, person: person.name, personId: person.id });
    setShowSuggestions(false);
  };

  const clearPerson = () => {
    onChange({ ...filters, person: '', personId: null });
    setPersonSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <div className="search-bar">
      <div className="search-field search-field-title">
        <label htmlFor="search-title">Title</label>
        <input
          id="search-title"
          type="search"
          placeholder="Search by title…"
          value={filters.title}
          onChange={(e) => onChange({ ...filters, title: e.target.value })}
          autoComplete="off"
        />
      </div>

      <div className="search-field search-field-year">
        <label htmlFor="search-year">Year</label>
        <input
          id="search-year"
          type="number"
          placeholder="e.g. 2024"
          min="1900"
          max="2100"
          value={filters.year}
          onChange={(e) => onChange({ ...filters, year: e.target.value })}
        />
      </div>

      <div className="search-field search-field-person">
        <label htmlFor="search-person">Cast / Director</label>
        <div className="person-input-wrap">
          <input
            id="search-person"
            ref={personInputRef}
            type="search"
            placeholder="Search by name…"
            value={filters.person}
            onChange={(e) => onChange({ ...filters, person: e.target.value, personId: null })}
            onFocus={() => personSuggestions.length > 0 && setShowSuggestions(true)}
            autoComplete="off"
          />
          {filters.personId !== null && (
            <button
              className="person-clear"
              onClick={clearPerson}
              aria-label="Clear person filter"
              title="Clear"
            >
              ✕
            </button>
          )}
          {showSuggestions && (
            <ul className="person-suggestions" ref={suggestionsRef} role="listbox">
              {personSuggestions.map((p) => (
                <li key={p.id} role="option" aria-selected="false">
                  <button onClick={() => selectPerson(p)}>
                    <span className="suggestion-name">{p.name}</span>
                    <span className="suggestion-dept">{p.known_for_department}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {filters.personId !== null && (
          <p className="person-selected-label">Filtering by: {filters.person}</p>
        )}
      </div>
    </div>
  );
}
