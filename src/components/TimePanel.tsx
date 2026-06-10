import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid, Legend } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

type TimeView = 'daily' | 'perPerson' | 'growth';

export default function TimePanel({ analytics, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<TimeView>('daily');
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#a4de6c', '#d0ed57', '#ffa07a', '#dda0dd', '#98fb98'];

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name]) => name);

  const effectivePeople = selectedPeople.length > 0 ? selectedPeople : topPeople.slice(0, 5);

  const personDailyData = analytics.dailyTimeline.map(d => {
    const row: any = { day: d.day };
    for (const person of effectivePeople) {
      const pdt = analytics.personDailyTimeline.get(person);
      row[person] = pdt?.get(d.day) || 0;
    }
    return row;
  });

  // Cumulative growth (daily)
  let cumulative = 0;
  const growthData = analytics.dailyTimeline.map(d => {
    cumulative += d.count;
    return { day: d.day, total: cumulative, daily: d.count };
  });

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'daily' ? 'active' : ''} onClick={() => setView('daily')}>Daily</button>
          <button className={view === 'perPerson' ? 'active' : ''} onClick={() => setView('perPerson')}>Per Person</button>
          <button className={view === 'growth' ? 'active' : ''} onClick={() => setView('growth')}>Growth</button>
        </div>
      </div>

      {view === 'daily' && (
        <div className="chart-card">
          <h3>Messages Over Time (Daily)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={analytics.dailyTimeline}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" interval={Math.floor(analytics.dailyTimeline.length / 15)} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'perPerson' && (
        <div className="chart-card">
          <h3>Individual Activity Over Time (Daily)</h3>
          <div className="person-selector">
            {topPeople.map(p => (
              <button
                key={p}
                className={`person-tag ${effectivePeople.includes(p) ? 'active' : ''}`}
                onClick={() => {
                  if (selectedPeople.includes(p)) {
                    setSelectedPeople(selectedPeople.filter(x => x !== p));
                  } else {
                    setSelectedPeople([...selectedPeople, p]);
                  }
                }}
              >
                {p}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={personDailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" interval={Math.floor(personDailyData.length / 15)} />
              <YAxis />
              <Tooltip />
              <Legend />
              {effectivePeople.map((person, i) => (
                <Line key={person} type="monotone" dataKey={person} stroke={COLORS[i % COLORS.length]} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'growth' && (
        <div className="chart-card">
          <h3>Cumulative Message Growth (Daily)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" interval={Math.floor(growthData.length / 15)} />
              <YAxis />
              <Tooltip content={({ payload, label }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{label}</strong></p>
                    <p>Cumulative: {d.total.toLocaleString()}</p>
                    <p>This day: {d.daily.toLocaleString()}</p>
                  </div>
                );
              }} />
              <Legend />
              <Area type="monotone" dataKey="total" stroke="#8884d8" fill="#8884d8" fillOpacity={0.2} name="Cumulative Messages" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
