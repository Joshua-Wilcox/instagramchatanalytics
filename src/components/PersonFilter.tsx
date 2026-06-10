import React, { useState } from 'react';

interface Props {
  participants: string[];
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
}

export default function PersonFilter({ participants, personFilter, setPersonFilter }: Props) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = participants.filter(p =>
    p.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="person-filter">
      <button className="filter-toggle" onClick={() => setOpen(!open)}>
        Filter People {personFilter.length > 0 && `(${personFilter.length})`}
      </button>
      {open && (
        <div className="filter-dropdown">
          <input
            type="text"
            placeholder="Search people..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="filter-search"
          />
          {personFilter.length > 0 && (
            <button className="clear-filter" onClick={() => setPersonFilter([])}>
              Clear All
            </button>
          )}
          <div className="filter-list">
            {filtered.slice(0, 30).map(p => (
              <label key={p} className="filter-item">
                <input
                  type="checkbox"
                  checked={personFilter.includes(p)}
                  onChange={e => {
                    if (e.target.checked) {
                      setPersonFilter([...personFilter, p]);
                    } else {
                      setPersonFilter(personFilter.filter(x => x !== p));
                    }
                  }}
                />
                {p}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
