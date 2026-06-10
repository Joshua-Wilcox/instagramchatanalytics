import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, CartesianGrid } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

type ConvView = 'starters' | 'enders' | 'responseTime' | 'lateNight' | 'weekend' | 'engagement';

export default function ConversationPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<ConvView>('starters');
  const [showTop, setShowTop] = useState(20);

  const filter = (entries: [string, number][]) =>
    entries.filter(([name]) => personFilter.length === 0 || personFilter.includes(name));

  const starters = filter(Array.from(analytics.conversationStarters.entries()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const enders = filter(Array.from(analytics.conversationEnders.entries()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const responseTimes = filter(Array.from(analytics.avgResponseTimes.entries()))
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => a[1] - b[1])
    .slice(0, showTop)
    .map(([name, ms]) => ({ name, minutes: Number((ms / 60000).toFixed(1)) }));

  const lateNighters = filter(Array.from(analytics.personLateNight.entries()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const weekenders = filter(Array.from(analytics.personWeekend.entries()))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count, pct: Number(((count / (analytics.personMessages.get(name) || 1)) * 100).toFixed(1)) }));

  const engagementData = filter(Array.from(analytics.personMessages.entries()))
    .filter(([, count]) => count > 20)
    .map(([name]) => ({
      name,
      messages: analytics.personMessages.get(name) || 0,
      reactionsReceived: analytics.personReactionsReceived.get(name) || 0,
      reactionsSent: analytics.personReactionsSent.get(name) || 0,
      engagement: ((analytics.personReactionsReceived.get(name) || 0) + (analytics.personReactionsSent.get(name) || 0)) / (analytics.personMessages.get(name) || 1),
    }))
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, showTop);

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'starters' ? 'active' : ''} onClick={() => setView('starters')}>Conversation Starters</button>
          <button className={view === 'enders' ? 'active' : ''} onClick={() => setView('enders')}>Conversation Enders</button>
          <button className={view === 'responseTime' ? 'active' : ''} onClick={() => setView('responseTime')}>Response Times</button>
          <button className={view === 'lateNight' ? 'active' : ''} onClick={() => setView('lateNight')}>Night Owls</button>
          <button className={view === 'weekend' ? 'active' : ''} onClick={() => setView('weekend')}>Weekend Warriors</button>
          <button className={view === 'engagement' ? 'active' : ''} onClick={() => setView('engagement')}>Engagement</button>
        </div>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={50}>Top 50</option>
        </select>
      </div>

      {view === 'starters' && (
        <div className="chart-card">
          <h3>Who Starts Conversations Most (4hr gap = new conversation)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, starters.length * 28)}>
            <BarChart data={starters} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'enders' && (
        <div className="chart-card">
          <h3>Who Sends the Last Message Before Silence</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, enders.length * 28)}>
            <BarChart data={enders} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#ff7c7c" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'responseTime' && (
        <div className="chart-card">
          <h3>Fastest Average Response Times (min 20 msgs)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, responseTimes.length * 28)}>
            <BarChart data={responseTimes} layout="vertical">
              <XAxis type="number" label={{ value: 'Minutes', position: 'bottom' }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => [`${v} min`, 'Avg Response Time']} />
              <Bar dataKey="minutes" fill="#82ca9d" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'lateNight' && (
        <div className="chart-card">
          <h3>Night Owls (Messages between 12am-5am)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, lateNighters.length * 28)}>
            <BarChart data={lateNighters} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#6b5b95" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'weekend' && (
        <div className="chart-card">
          <h3>Weekend Warriors (Messages on Sat/Sun)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, weekenders.length * 28)}>
            <BarChart data={weekenders} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Weekend messages: {d.count}</p>
                    <p>% of their messages: {d.pct}%</p>
                  </div>
                );
              }} />
              <Bar dataKey="count" fill="#ffc658" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'engagement' && (
        <div className="chart-card">
          <h3>Engagement Score (reactions given + received per message)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="messages" name="Messages" />
              <YAxis dataKey="engagement" name="Engagement" />
              <Tooltip content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Messages: {d.messages}</p>
                    <p>Reactions received: {d.reactionsReceived}</p>
                    <p>Reactions sent: {d.reactionsSent}</p>
                    <p>Engagement: {d.engagement.toFixed(3)}</p>
                  </div>
                );
              }} />
              <Scatter data={engagementData} fill="#8dd1e1" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
