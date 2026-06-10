import React, { useState, useEffect } from 'react';
import { ChatData } from '../types';
import { ComputedAnalytics, isSystemMessage } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  data: ChatData;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

const SWEAR_WORDS = [
  'fuck', 'fucking', 'fucked', 'fucks', 'fucker', 'fuckers', 'fck', 'fuk',
  'shit', 'shitting', 'shitted', 'shits', 'shitty',
  'bitch', 'bitches', 'bitching',
  'ass', 'asses', 'asshole', 'assholes',
  'damn', 'damned', 'damnit',
  'hell',
  'dick', 'dicks', 'dickhead',
  'crap', 'crappy',
  'bastard', 'bastards',
  'piss', 'pissed', 'pissing',
  'cunt', 'cunts',
  'twat', 'twats',
  'wanker', 'wankers', 'wank',
  'bollocks', 'bollox',
  'arse', 'arsehole',
  'bloody',
  'bugger',
  'knob', 'knobhead',
  'tosser',
  'bellend',
  'minger',
  'slag',
  'prick', 'pricks',
];

const COLORS = ['#ff7c7c', '#ff6b6b', '#e74c3c', '#c0392b', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#dda0dd', '#8dd1e1'];

interface SwearStats {
  personSwears: Map<string, number>;
  personSwearWords: Map<string, Map<string, number>>;
  totalSwears: number;
  swearCounts: Map<string, number>;
  personSwearRate: Map<string, number>;
  dailySwears: { day: string; count: number }[];
}

function computeSwearStats(data: ChatData, analytics: ComputedAnalytics): SwearStats {
  const personSwears = new Map<string, number>();
  const personSwearWords = new Map<string, Map<string, number>>();
  const swearCounts = new Map<string, number>();
  const monthlyMap = new Map<string, number>();
  let totalSwears = 0;

  const swearSet = new Set(SWEAR_WORDS);

  for (const msg of data.messages) {
    if (!msg.content || isSystemMessage(msg.content)) continue;
    const sender = msg.sender_name;
    const words = msg.content.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);

    if (!personSwears.has(sender)) {
      personSwears.set(sender, 0);
      personSwearWords.set(sender, new Map());
    }

    for (const word of words) {
      if (swearSet.has(word)) {
        totalSwears++;
        personSwears.set(sender, personSwears.get(sender)! + 1);
        swearCounts.set(word, (swearCounts.get(word) || 0) + 1);
        const psw = personSwearWords.get(sender)!;
        psw.set(word, (psw.get(word) || 0) + 1);

        const d = new Date(msg.timestamp_ms);
        const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        monthlyMap.set(dayKey, (monthlyMap.get(dayKey) || 0) + 1);
      }
    }
  }

  const personSwearRate = new Map<string, number>();
  for (const [name, count] of personSwears) {
    const msgCount = analytics.personMessages.get(name) || 1;
    personSwearRate.set(name, (count / msgCount) * 100);
  }

  const dailySwears = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, count]) => ({ day, count }));

  return { personSwears, personSwearWords, totalSwears, swearCounts, personSwearRate, dailySwears };
}

type SwearView = 'total' | 'rate' | 'words' | 'perPerson' | 'timeline';

export default function SwearPanel({ analytics, data, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [stats, setStats] = useState<SwearStats | null>(null);
  const [view, setView] = useState<SwearView>('total');
  const [selectedPerson, setSelectedPerson] = useState('');
  const [showTop, setShowTop] = useState(20);

  useEffect(() => {
    const computed = computeSwearStats(data, analytics);
    setStats(computed);
  }, [data, analytics]);

  if (!stats) return <div className="panel">Computing...</div>;

  const topSwearers = Array.from(stats.personSwears.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, count]) => ({ name, count }));

  const topSwearRate = Array.from(stats.personSwearRate.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, showTop)
    .map(([name, rate]) => ({ name, rate: Number(rate.toFixed(2)) }));

  const topSwearWords = Array.from(stats.swearCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }));

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  const personSwearData = selectedPerson && stats.personSwearWords.has(selectedPerson)
    ? Array.from(stats.personSwearWords.get(selectedPerson)!.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([word, count]) => ({ word, count }))
    : [];

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'total' ? 'active' : ''} onClick={() => setView('total')}>Most Swears</button>
          <button className={view === 'rate' ? 'active' : ''} onClick={() => setView('rate')}>Swear Rate</button>
          <button className={view === 'words' ? 'active' : ''} onClick={() => setView('words')}>Top Words</button>
          <button className={view === 'perPerson' ? 'active' : ''} onClick={() => setView('perPerson')}>Per Person</button>
          <button className={view === 'timeline' ? 'active' : ''} onClick={() => setView('timeline')}>Timeline</button>
        </div>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={30}>Top 30</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalSwears.toLocaleString()}</div>
          <div className="stat-label">Total Swear Words</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{((stats.totalSwears / analytics.totalWords) * 100).toFixed(2)}%</div>
          <div className="stat-label">Swear Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{topSwearWords[0]?.word || 'N/A'}</div>
          <div className="stat-label">Most Common Swear</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{topSwearers[0]?.name || 'N/A'}</div>
          <div className="stat-label">Biggest Swearer</div>
        </div>
      </div>

      {view === 'total' && (
        <div className="chart-card">
          <h3>Who Swears the Most (Total Count)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, topSwearers.length * 28)}>
            <BarChart data={topSwearers} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#ff7c7c" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'rate' && (
        <div className="chart-card">
          <h3>Swear Rate (% of messages containing swears, min 20 msgs)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, topSwearRate.length * 28)}>
            <BarChart data={topSwearRate} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => [`${v}%`, 'Swear Rate']} />
              <Bar dataKey="rate" fill="#e74c3c" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'words' && (
        <div className="chart-row">
          <div className="chart-card">
            <h3>Most Used Swear Words</h3>
            <ResponsiveContainer width="100%" height={Math.max(400, topSwearWords.length * 25)}>
              <BarChart data={topSwearWords} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="word" width={100} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#c0392b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3>Swear Word Distribution</h3>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie data={topSwearWords.slice(0, 10)} cx="50%" cy="50%" outerRadius={120} dataKey="count" nameKey="word" label={({ word, percent }: any) => `${word} ${(percent * 100).toFixed(0)}%`}>
                  {topSwearWords.slice(0, 10).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {view === 'perPerson' && (
        <div className="chart-card">
          <h3>Favourite Swear Words per Person</h3>
          <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
            <option value="">Select a person...</option>
            {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {selectedPerson && personSwearData.length > 0 && (
            <ResponsiveContainer width="100%" height={Math.max(300, personSwearData.length * 30)}>
              <BarChart data={personSwearData} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="word" width={100} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ff6b6b" />
              </BarChart>
            </ResponsiveContainer>
          )}
          {selectedPerson && personSwearData.length === 0 && (
            <p style={{ marginTop: '1rem', color: '#888' }}>This person hasn't used any tracked swear words!</p>
          )}
        </div>
      )}

      {view === 'timeline' && (
        <div className="chart-card">
          <h3>Swearing Over Time (Daily)</h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={stats.dailySwears}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" interval={Math.floor(stats.dailySwears.length / 15)} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#ff7c7c" name="Swear Words" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
