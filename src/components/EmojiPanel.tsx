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

export default function EmojiPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<'overall' | 'perPerson' | 'users' | 'unique'>('overall');
  const [selectedPerson, setSelectedPerson] = useState('');

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  const emojiUsers = Array.from(analytics.personEmojis.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, count]) => ({
      name,
      count,
      unique: analytics.personUniqueEmojis.get(name) || 0,
      perMsg: ((count / (analytics.personMessages.get(name) || 1)) * 100).toFixed(1)
    }));

  const uniqueEmojiLeaders = Array.from(analytics.personUniqueEmojis.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 10)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'overall' ? 'active' : ''} onClick={() => setView('overall')}>Top Emojis</button>
          <button className={view === 'users' ? 'active' : ''} onClick={() => setView('users')}>Top Users</button>
          <button className={view === 'unique' ? 'active' : ''} onClick={() => setView('unique')}>Most Unique</button>
          <button className={view === 'perPerson' ? 'active' : ''} onClick={() => setView('perPerson')}>Per Person</button>
        </div>
      </div>

      {view === 'overall' && (
        <div className="chart-row">
          <div className="chart-card">
            <h3>Most Used Emojis in Messages</h3>
            <ResponsiveContainer width="100%" height={500}>
              <BarChart data={analytics.topEmojis.slice(0, 30)}>
                <XAxis dataKey="emoji" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3>Emoji Distribution (Top 10)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie data={analytics.topEmojis.slice(0, 10)} cx="50%" cy="50%" outerRadius={130} dataKey="count" nameKey="emoji" label={({ emoji, percent }: any) => `${emoji} ${(percent * 100).toFixed(0)}%`}>
                  {analytics.topEmojis.slice(0, 10).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {view === 'users' && (
        <div className="chart-card">
          <h3>Who Uses the Most Emojis</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, emojiUsers.length * 28)}>
            <BarChart data={emojiUsers} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="custom-tooltip">
                    <p><strong>{d.name}</strong></p>
                    <p>Total emojis: {d.count}</p>
                    <p>Unique emojis: {d.unique}</p>
                    <p>Emoji rate: {d.perMsg}%</p>
                  </div>
                );
              }} />
              <Bar dataKey="count" fill="#82ca9d" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'unique' && (
        <div className="chart-card">
          <h3>Most Unique Emojis Used (min 10 messages)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, uniqueEmojiLeaders.length * 28)}>
            <BarChart data={uniqueEmojiLeaders} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#dda0dd" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'perPerson' && (
        <div className="chart-card">
          <h3>Favourite Emojis per Person</h3>
          <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
            <option value="">Select a person...</option>
            {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {selectedPerson && analytics.personTopEmojis.has(selectedPerson) && (
            <div className="emoji-grid">
              {analytics.personTopEmojis.get(selectedPerson)!.map(e => (
                <div key={e.emoji} className="emoji-item">
                  <span className="emoji-big">{e.emoji}</span>
                  <span className="emoji-count">{e.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
