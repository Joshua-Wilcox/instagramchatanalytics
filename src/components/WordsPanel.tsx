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

type WordView = 'topWords' | 'bigrams' | 'perPerson' | 'vocabulary';

export default function WordsPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [view, setView] = useState<WordView>('topWords');
  const [selectedPerson, setSelectedPerson] = useState<string>('');
  const [showCount, setShowCount] = useState(30);

  const topPeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([name]) => name);

  const vocabData = Array.from(analytics.personVocabDiversity.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, diversity]) => ({ name, diversity: Number(diversity.toFixed(2)) }));

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <div className="view-toggle">
          <button className={view === 'topWords' ? 'active' : ''} onClick={() => setView('topWords')}>Top Words</button>
          <button className={view === 'bigrams' ? 'active' : ''} onClick={() => setView('bigrams')}>Top Phrases</button>
          <button className={view === 'perPerson' ? 'active' : ''} onClick={() => setView('perPerson')}>Per Person</button>
          <button className={view === 'vocabulary' ? 'active' : ''} onClick={() => setView('vocabulary')}>Vocabulary</button>
        </div>
        <select value={showCount} onChange={e => setShowCount(Number(e.target.value))}>
          <option value={20}>Show 20</option>
          <option value={30}>Show 30</option>
          <option value={50}>Show 50</option>
        </select>
      </div>

      {view === 'topWords' && (
        <div className="chart-card">
          <h3>Most Common Words (excluding stop words)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, Math.min(showCount, analytics.topWords.length) * 25)}>
            <BarChart data={analytics.topWords.slice(0, showCount)} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="word" width={100} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'bigrams' && (
        <div className="chart-card">
          <h3>Most Common Phrases (Bigrams)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, Math.min(showCount, analytics.topBigrams.length) * 25)}>
            <BarChart data={analytics.topBigrams.slice(0, showCount)} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="bigram" width={140} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === 'perPerson' && (
        <div className="chart-card">
          <h3>Top Words per Person</h3>
          <select value={selectedPerson} onChange={e => setSelectedPerson(e.target.value)} className="person-select">
            <option value="">Select a person...</option>
            {topPeople.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {selectedPerson && analytics.personTopWords.has(selectedPerson) && (
            <ResponsiveContainer width="100%" height={500}>
              <BarChart data={analytics.personTopWords.get(selectedPerson)!} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="word" width={100} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ffc658" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {view === 'vocabulary' && (
        <div className="chart-card">
          <h3>Vocabulary Diversity (unique words / √total words, min 20 messages)</h3>
          <ResponsiveContainer width="100%" height={Math.max(400, vocabData.length * 28)}>
            <BarChart data={vocabData} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="diversity" fill="#dda0dd" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="word-cloud">
        <h3>Word Cloud</h3>
        <div className="word-cloud-container">
          {analytics.topWords.slice(0, 60).map((w, i) => (
            <span
              key={w.word}
              className="word-tag"
              style={{
                fontSize: `${Math.max(12, Math.min(48, 12 + (w.count / analytics.topWords[0].count) * 36))}px`,
                opacity: 0.5 + (w.count / analytics.topWords[0].count) * 0.5
              }}
            >
              {w.word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
