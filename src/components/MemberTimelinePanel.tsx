import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
}

export default function MemberTimelinePanel({ analytics, onPersonClick }: Props) {
  const [view, setView] = useState<'joined' | 'lastSeen' | 'tenure'>('joined');
  const [showTop, setShowTop] = useState(30);

  const members = Array.from(analytics.personFirstMessage.entries())
    .map(([name, firstMs]) => ({
      name,
      firstMessage: new Date(firstMs),
      lastMessage: new Date(analytics.personLastMessage.get(name) || firstMs),
      tenure: ((analytics.personLastMessage.get(name) || firstMs) - firstMs) / 86400000,
      messages: analytics.personMessages.get(name) || 0,
    }));

  const joinedSorted = [...members].sort((a, b) => a.firstMessage.getTime() - b.firstMessage.getTime());
  const lastSeenSorted = [...members].sort((a, b) => b.lastMessage.getTime() - a.lastMessage.getTime());
  const tenureSorted = [...members].sort((a, b) => b.tenure - a.tenure).slice(0, showTop);

  const joinTimeline = joinedSorted.map((m, i) => ({
    name: m.name,
    date: m.firstMessage.toLocaleDateString(),
    cumulative: i + 1,
    messages: m.messages,
  }));

  const monthlyJoins = new Map<string, number>();
  joinedSorted.forEach(m => {
    const key = `${m.firstMessage.getFullYear()}-${String(m.firstMessage.getMonth() + 1).padStart(2, '0')}`;
    monthlyJoins.set(key, (monthlyJoins.get(key) || 0) + 1);
  });
  const monthlyJoinData = Array.from(monthlyJoins.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, count]) => ({ month, count }));

  return (
    <div className="panel">
      <div className="panel-controls">
        <div className="view-toggle">
          <button className={view === 'joined' ? 'active' : ''} onClick={() => setView('joined')}>Join Timeline</button>
          <button className={view === 'lastSeen' ? 'active' : ''} onClick={() => setView('lastSeen')}>Last Seen</button>
          <button className={view === 'tenure' ? 'active' : ''} onClick={() => setView('tenure')}>Longest Tenure</button>
        </div>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={20}>Top 20</option>
          <option value={30}>Top 30</option>
          <option value={50}>Top 50</option>
          <option value={200}>All</option>
        </select>
      </div>

      {view === 'joined' && (
        <>
          <div className="chart-card">
            <h3>New Members per Month</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyJoinData}>
                <XAxis dataKey="month" interval={Math.floor(monthlyJoinData.length / 10)} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3>Member Join Order (First Message Date)</h3>
            <div className="data-table">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>First Message</th>
                    <th>Messages</th>
                  </tr>
                </thead>
                <tbody>
                  {joinTimeline.slice(0, showTop).map((m, i) => (
                    <tr key={m.name} className="clickable-row" onClick={() => onPersonClick(m.name)}>
                      <td>{i + 1}</td>
                      <td>{m.name}</td>
                      <td>{m.date}</td>
                      <td>{m.messages.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {view === 'lastSeen' && (
        <div className="chart-card">
          <h3>Last Active (Most Recent First)</h3>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Last Message</th>
                  <th>Days Since</th>
                  <th>Messages</th>
                </tr>
              </thead>
              <tbody>
                {lastSeenSorted.slice(0, showTop).map((m, i) => {
                  const daysSince = Math.round((Date.now() - m.lastMessage.getTime()) / 86400000);
                  return (
                    <tr key={m.name} className="clickable-row" onClick={() => onPersonClick(m.name)}>
                      <td>{i + 1}</td>
                      <td>{m.name}</td>
                      <td>{m.lastMessage.toLocaleDateString()}</td>
                      <td>{daysSince} days ago</td>
                      <td>{m.messages.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'tenure' && (
        <div className="chart-card">
          <h3>Longest Tenure (Days Between First and Last Message)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, tenureSorted.length * 28)}>
            <BarChart data={tenureSorted} layout="vertical">
              <XAxis type="number" label={{ value: 'Days', position: 'bottom' }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip content={({ payload }: any) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Tenure: {Math.round(d.tenure)} days</p>
                    <p>First: {d.firstMessage.toLocaleDateString()}</p>
                    <p>Last: {d.lastMessage.toLocaleDateString()}</p>
                  </div>
                );
              }} />
              <Bar dataKey="tenure" fill="#82ca9d" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
