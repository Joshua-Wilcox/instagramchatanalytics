import React, { useState, useEffect } from 'react';
import { ChatData } from '../types';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  data: ChatData;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

interface FlowPair {
  from: string;
  to: string;
  count: number;
}

export default function ReplyFlowPanel({ analytics, data, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [flows, setFlows] = useState<FlowPair[]>([]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [view, setView] = useState<'topPairs' | 'whoRepliesTo' | 'whoGetsReplies'>('topPairs');
  const [showTop, setShowTop] = useState(20);

  useEffect(() => {
    const messages = [...data.messages].sort((a, b) => a.timestamp_ms - b.timestamp_ms);
    const pairCounts = new Map<string, number>();
    const GAP = 3600000 * 4;

    for (let i = 1; i < messages.length; i++) {
      const prev = messages[i - 1];
      const curr = messages[i];
      if (curr.timestamp_ms - prev.timestamp_ms < GAP && curr.sender_name !== prev.sender_name) {
        const key = `${prev.sender_name}|||${curr.sender_name}`;
        pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
      }
    }

    const flowList = Array.from(pairCounts.entries())
      .map(([key, count]) => {
        const [from, to] = key.split('|||');
        return { from, to, count };
      })
      .sort((a, b) => b.count - a.count);

    setFlows(flowList);
  }, [data]);

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  const filteredFlows = flows.filter(f =>
    (personFilter.length === 0 || personFilter.includes(f.from) || personFilter.includes(f.to))
  );

  const whoRepliesTo = selectedPerson
    ? filteredFlows
        .filter(f => f.from === selectedPerson)
        .sort((a, b) => b.count - a.count)
        .slice(0, showTop)
        .map(f => ({ name: f.to, count: f.count }))
    : [];

  const whoGetsReplies = selectedPerson
    ? filteredFlows
        .filter(f => f.to === selectedPerson)
        .sort((a, b) => b.count - a.count)
        .slice(0, showTop)
        .map(f => ({ name: f.from, count: f.count }))
    : [];

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'topPairs' ? 'active' : ''} onClick={() => setView('topPairs')}>Top Reply Pairs</button>
          <button className={view === 'whoRepliesTo' ? 'active' : ''} onClick={() => setView('whoRepliesTo')}>Who X Replies To</button>
          <button className={view === 'whoGetsReplies' ? 'active' : ''} onClick={() => setView('whoGetsReplies')}>Who Replies to X</button>
        </div>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={15}>Top 15</option>
          <option value={20}>Top 20</option>
          <option value={30}>Top 30</option>
        </select>
      </div>

      {view === 'topPairs' && (
        <div className="chart-card">
          <h3>Most Common Reply Flows (A messages, then B replies)</h3>
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Person A (sends)</th>
                  <th>→</th>
                  <th>Person B (replies)</th>
                  <th>Times</th>
                </tr>
              </thead>
              <tbody>
                {filteredFlows.slice(0, showTop).map((f, i) => (
                  <tr key={`${f.from}-${f.to}`}>
                    <td>{i + 1}</td>
                    <td className="clickable" onClick={() => onPersonClick(f.from)}>{f.from}</td>
                    <td>→</td>
                    <td className="clickable" onClick={() => onPersonClick(f.to)}>{f.to}</td>
                    <td>{f.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(view === 'whoRepliesTo' || view === 'whoGetsReplies') && (
        <div className="chart-card">
          <h3>{view === 'whoRepliesTo' ? 'Who Does This Person Reply To Most' : 'Who Replies to This Person Most'}</h3>
          <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
            <option value="">Select a person...</option>
            {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {selectedPerson && (
            <ResponsiveContainer width="100%" height={Math.max(300, (view === 'whoRepliesTo' ? whoRepliesTo : whoGetsReplies).length * 28)}>
              <BarChart data={view === 'whoRepliesTo' ? whoRepliesTo : whoGetsReplies} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill={view === 'whoRepliesTo' ? '#8884d8' : '#82ca9d'} onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </div>
  );
}
