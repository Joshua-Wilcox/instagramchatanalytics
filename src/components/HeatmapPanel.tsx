import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function HeatmapPanel({ analytics, personFilter, setPersonFilter, participants }: Props) {
  const [selectedPerson, setSelectedPerson] = useState('');

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  let heatmapData = analytics.heatmapData;

  if (selectedPerson && analytics.personHourly.has(selectedPerson)) {
    const ph = analytics.personHourly.get(selectedPerson)!;
    const pd = analytics.personDaily.get(selectedPerson)!;
    heatmapData = Array.from({ length: 7 }, (_, day) =>
      Array.from({ length: 24 }, (_, hour) => {
        const hourTotal = ph[hour] || 0;
        return Math.round((hourTotal * (pd[day] / (analytics.personMessages.get(selectedPerson) || 1))));
      })
    );
  }

  const maxVal = Math.max(...heatmapData.flat());

  const getColor = (val: number) => {
    if (val === 0) return '#1a1a2e';
    const intensity = val / maxVal;
    const r = Math.round(30 + intensity * 100);
    const g = Math.round(30 + intensity * 180);
    const b = Math.round(80 + intensity * 100);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
          <option value="">All Members</option>
          {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="chart-card">
        <h3>Activity Heatmap {selectedPerson && `- ${selectedPerson}`}</h3>
        <p className="heatmap-description">Messages by day of week and hour of day</p>
        <div className="heatmap-container">
          <div className="heatmap-header">
            <div className="heatmap-label"></div>
            {HOURS.map(h => (
              <div key={h} className="heatmap-hour-label">{h}</div>
            ))}
          </div>
          {DAY_NAMES.map((day, dayIdx) => (
            <div key={day} className="heatmap-row">
              <div className="heatmap-label">{day}</div>
              {HOURS.map(hour => (
                <div
                  key={hour}
                  className="heatmap-cell"
                  style={{ backgroundColor: getColor(heatmapData[dayIdx][hour]) }}
                  title={`${day} ${hour}:00 - ${heatmapData[dayIdx][hour]} messages`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="heatmap-legend">
          <span>Less</span>
          <div className="heatmap-legend-gradient"></div>
          <span>More</span>
        </div>
      </div>

      <div className="chart-card">
        <h3>Peak Activity Window</h3>
        <div className="peak-info">
          <p>The busiest 3-hour window is <strong>{analytics.peakWindow.startHour}:00 - {(analytics.peakWindow.startHour + 3) % 24}:00</strong> with {analytics.peakWindow.count.toLocaleString()} messages</p>
          <p>Peak hour overall: <strong>{analytics.peakHour}:00</strong></p>
          <p>Peak day: <strong>{DAY_NAMES[analytics.peakDay]}</strong></p>
        </div>
      </div>
    </div>
  );
}
