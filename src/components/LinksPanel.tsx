import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

export default function LinksPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<'domains' | 'sharers' | 'perPerson'>('domains');
  const [selectedPerson, setSelectedPerson] = useState('');

  const topSharers = Array.from(analytics.personLinks.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, count]) => ({ name, count }));

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'domains' ? 'active' : ''} onClick={() => setView('domains')}>Top Domains</button>
          <button className={view === 'sharers' ? 'active' : ''} onClick={() => setView('sharers')}>Top Sharers</button>
          <button className={view === 'perPerson' ? 'active' : ''} onClick={() => setView('perPerson')}>Per Person</button>
        </div>
      </div>

      {view === 'domains' && (
        <div className="chart-card">
          <h3>Most Shared Domains</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, analytics.topDomains.length * 28)}>
            <BarChart data={analytics.topDomains} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="domain" width={180} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'sharers' && (
        <div className="chart-card">
          <h3>Who Shares the Most Links</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, topSharers.length * 28)}>
            <BarChart data={topSharers} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#82ca9d" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'perPerson' && (
        <div className="chart-card">
          <h3>Domains Shared Per Person</h3>
          <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
            <option value="">Select a person...</option>
            {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {selectedPerson && analytics.personDomains.has(selectedPerson) && (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={Array.from(analytics.personDomains.get(selectedPerson)!.entries())
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 15)
                  .map(([domain, count]) => ({ domain, count }))}
                layout="vertical"
              >
                <XAxis type="number" />
                <YAxis type="category" dataKey="domain" width={180} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}
