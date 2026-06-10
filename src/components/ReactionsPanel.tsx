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

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#a4de6c', '#d0ed57', '#ffa07a', '#dda0dd', '#98fb98'];

type ViewMode = 'received' | 'sent' | 'emojis' | 'pairs' | 'ratio';

export default function ReactionsPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<ViewMode>('received');
  const [showTop, setShowTop] = useState(20);

  const topReceivers = Array.from(analytics.personReactionsReceived.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const topSenders = Array.from(analytics.personReactionsSent.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const topEmojis = Array.from(analytics.reactionCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([emoji, count]) => ({ emoji, count }));

  const topPairs = Array.from(analytics.reactionPairs.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([pair, count]) => ({ pair, count }));

  const ratioData = Array.from(analytics.personReactionsReceived.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .map(([name, received]) => ({
      name,
      received,
      sent: analytics.personReactionsSent.get(name) || 0,
      ratio: received / (analytics.personMessages.get(name) || 1),
      givenRatio: (analytics.personReactionsSent.get(name) || 0) / (analytics.personMessages.get(name) || 1),
    }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, showTop);

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'received' ? 'active' : ''} onClick={() => setView('received')}>Most Received</button>
          <button className={view === 'sent' ? 'active' : ''} onClick={() => setView('sent')}>Most Sent</button>
          <button className={view === 'emojis' ? 'active' : ''} onClick={() => setView('emojis')}>Top Emojis</button>
          <button className={view === 'pairs' ? 'active' : ''} onClick={() => setView('pairs')}>Reaction Pairs</button>
          <button className={view === 'ratio' ? 'active' : ''} onClick={() => setView('ratio')}>Reactions/Message</button>
        </div>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={50}>Top 50</option>
        </select>
      </div>

      {view === 'received' && (
        <div className="chart-card">
          <h3>Most Reactions Received</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, topReceivers.length * 28)}>
            <BarChart data={topReceivers} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#ff7c7c" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'sent' && (
        <div className="chart-card">
          <h3>Most Reactions Sent</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, topSenders.length * 28)}>
            <BarChart data={topSenders} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#82ca9d" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'emojis' && (
        <div className="chart-row">
          <div className="chart-card">
            <h3>Most Used Reaction Emojis</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topEmojis}>
                <XAxis dataKey="emoji" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3>Reaction Distribution</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie data={topEmojis.slice(0, 10)} cx="50%" cy="50%" outerRadius={120} dataKey="count" nameKey="emoji" label={({ emoji, percent }: any) => `${emoji} ${(percent * 100).toFixed(0)}%`}>
                  {topEmojis.slice(0, 10).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {view === 'pairs' && (
        <div className="chart-card">
          <h3>Top Reaction Pairs (Who Reacts to Whom Most)</h3>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Reactor → Receiver</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {topPairs.map((p, i) => (
                  <tr key={p.pair}>
                    <td>{i + 1}</td>
                    <td>{p.pair}</td>
                    <td>{p.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'ratio' && (
        <div className="chart-card">
          <h3>Reactions Received per Message (min 20 messages)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, ratioData.length * 28)}>
            <BarChart data={ratioData} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Reactions received: {d.received}</p>
                    <p>Reactions sent: {d.sent}</p>
                    <p>Ratio (received/msg): {d.ratio.toFixed(3)}</p>
                    <p>Ratio (given/msg): {d.givenRatio.toFixed(3)}</p>
                  </div>
                );
              }} />
              <Bar dataKey="ratio" fill="#dda0dd" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
