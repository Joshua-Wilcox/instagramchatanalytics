import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

export default function MediaPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<'overview' | 'photos' | 'calls' | 'textVsMedia'>('overview');

  const mediaOverview = [
    { type: 'Photos', count: analytics.totalPhotos },
    { type: 'Videos', count: analytics.totalVideos },
    { type: 'GIFs', count: analytics.totalGifs },
    { type: 'Links', count: analytics.totalLinks },
    { type: 'Calls', count: analytics.totalCalls },
  ];

  const photoSharers = Array.from(analytics.personPhotos.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, count]) => ({ name, count }));

  const callers = Array.from(analytics.personCalls.entries())
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, duration: analytics.personCallDuration.get(name) || 0 }));

  const textVsMedia = Array.from(analytics.personMessages.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .filter(([, count]) => count > 20)
    .map(([name]) => ({
      name,
      text: analytics.personTextOnly.get(name) || 0,
      media: analytics.personMediaMessages.get(name) || 0,
      mediaPct: Number((((analytics.personMediaMessages.get(name) || 0) / (analytics.personMessages.get(name) || 1)) * 100).toFixed(1))
    }))
    .sort((a, b) => b.mediaPct - a.mediaPct)
    .slice(0, 20);

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'overview' ? 'active' : ''} onClick={() => setView('overview')}>Overview</button>
          <button className={view === 'photos' ? 'active' : ''} onClick={() => setView('photos')}>Photos</button>
          <button className={view === 'calls' ? 'active' : ''} onClick={() => setView('calls')}>Calls</button>
          <button className={view === 'textVsMedia' ? 'active' : ''} onClick={() => setView('textVsMedia')}>Text vs Media</button>
        </div>
      </div>

      {view === 'overview' && (
        <div className="chart-row">
          <div className="chart-card">
            <h3>Media Type Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={mediaOverview} cx="50%" cy="50%" outerRadius={100} dataKey="count" nameKey="type" label={({ type, count }: any) => `${type}: ${count}`}>
                  {mediaOverview.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3>Media Stats</h3>
            <div className="stats-grid small">
              <div className="stat-card">
                <div className="stat-value">{analytics.totalPhotos}</div>
                <div className="stat-label">Photos</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{analytics.totalVideos}</div>
                <div className="stat-label">Videos</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{analytics.totalGifs}</div>
                <div className="stat-label">GIFs</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{analytics.totalCalls}</div>
                <div className="stat-label">Calls</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{Math.round(analytics.totalCallDuration / 60)}m</div>
                <div className="stat-label">Call Time</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'photos' && (
        <div className="chart-card">
          <h3>Top Photo Sharers</h3>
          <ResponsiveContainer width="100%" height={Math.max(300, photoSharers.length * 28)}>
            <BarChart data={photoSharers} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'calls' && (
        <div className="chart-card">
          <h3>Call Activity</h3>
          {callers.length > 0 ? (
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Calls Initiated</th>
                    <th>Total Duration (sec)</th>
                  </tr>
                </thead>
                <tbody>
                  {callers.map(c => (
                    <tr key={c.name} className="clickable-row" onClick={() => onPersonClick(c.name)}>
                      <td>{c.name}</td>
                      <td>{c.count}</td>
                      <td>{c.duration}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p>No call data available</p>}
        </div>
      )}

      {view === 'textVsMedia' && (
        <div className="chart-card">
          <h3>Media Message Percentage (min 20 messages)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, textVsMedia.length * 28)}>
            <BarChart data={textVsMedia} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Text messages: {d.text}</p>
                    <p>Media messages: {d.media}</p>
                    <p>Media %: {d.mediaPct}%</p>
                  </div>
                );
              }} />
              <Bar dataKey="mediaPct" fill="#ffc658" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
