import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, CartesianGrid, Legend } from 'recharts';
import PersonFilter from './PersonFilter';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
  personFilter: string[];
  setPersonFilter: (f: string[]) => void;
  participants: string[];
}

type SortKey = 'messages' | 'words' | 'chars' | 'avgLength' | 'avgWordLen' | 'longest' | 'questions' | 'exclamations' | 'activeDays' | 'streak' | 'vocabDiversity' | 'uppercase';

export default function MessagesPanel({ analytics, onPersonClick, personFilter, setPersonFilter, participants }: Props) {
  const [sortBy, setSortBy] = useState<SortKey>('messages');
  const [showTop, setShowTop] = useState(20);

  const allPeople = Array.from(analytics.personMessages.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .map(([name]) => ({
      name,
      messages: analytics.personMessages.get(name) || 0,
      words: analytics.personWords.get(name) || 0,
      chars: analytics.personChars.get(name) || 0,
      avgLength: analytics.personAvgMessageLength.get(name) || 0,
      avgWordLen: analytics.personAvgWordLength.get(name) || 0,
      longest: analytics.personLongestMessage.get(name) || 0,
      questions: analytics.personQuestions.get(name) || 0,
      exclamations: analytics.personExclamations.get(name) || 0,
      activeDays: analytics.personActiveDays.get(name) || 0,
      streak: analytics.personStreaks.get(name) || 0,
      vocabDiversity: analytics.personVocabDiversity.get(name) || 0,
      uppercase: analytics.personUppercase.get(name) || 0,
    }))
    .sort((a, b) => (b[sortBy] as number) - (a[sortBy] as number))
    .slice(0, showTop);

  const scatterData = Array.from(analytics.personMessages.entries())
    .filter(([name]) => personFilter.length === 0 || personFilter.includes(name))
    .filter(([, count]) => count > 10)
    .map(([name]) => ({
      name,
      messages: analytics.personMessages.get(name) || 0,
      avgLength: Number((analytics.personAvgMessageLength.get(name) || 0).toFixed(1)),
    }));

  return (
    <div className="panel">
      <div className="panel-controls">
        <PersonFilter participants={participants} personFilter={personFilter} setPersonFilter={setPersonFilter} />
        <select value={sortBy} onChange={e => setSortBy(e.target.value as SortKey)}>
          <option value="messages">Sort: Message Count</option>
          <option value="words">Sort: Word Count</option>
          <option value="chars">Sort: Character Count</option>
          <option value="avgLength">Sort: Avg Words/Message</option>
          <option value="avgWordLen">Sort: Avg Word Length</option>
          <option value="longest">Sort: Longest Message</option>
          <option value="questions">Sort: Questions Asked</option>
          <option value="exclamations">Sort: Exclamations</option>
          <option value="activeDays">Sort: Active Days</option>
          <option value="streak">Sort: Longest Streak</option>
          <option value="vocabDiversity">Sort: Vocabulary Diversity</option>
          <option value="uppercase">Sort: ALL CAPS Messages</option>
        </select>
        <select value={showTop} onChange={e => setShowTop(Number(e.target.value))}>
          <option value={10}>Top 10</option>
          <option value={20}>Top 20</option>
          <option value={50}>Top 50</option>
          <option value={100}>All</option>
        </select>
      </div>

      <div className="chart-card">
        <h3>Messages per Person (sorted by {sortBy})</h3>
        <ResponsiveContainer width="100%" height={Math.max(400, allPeople.length * 28)}>
          <BarChart data={allPeople} layout="vertical">
            <XAxis type="number" />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
            <Tooltip content={({ payload }) => {
              if (!payload?.[0]) return null;
              const d = payload[0].payload;
              return (
                <div className="custom-tooltip">
                  <p><strong>{d.name}</strong></p>
                  <p>Messages: {d.messages.toLocaleString()}</p>
                  <p>Words: {d.words.toLocaleString()}</p>
                  <p>Avg words/msg: {d.avgLength.toFixed(1)}</p>
                  <p>Active days: {d.activeDays}</p>
                  <p>Streak: {d.streak} days</p>
                  <p>Vocab diversity: {d.vocabDiversity.toFixed(2)}</p>
                </div>
              );
            }} />
            <Bar dataKey={sortBy} fill="#8884d8" onClick={(d: any) => onPersonClick(d.name)} cursor="pointer" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-card">
        <h3>Message Count vs Avg Length</h3>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="messages" name="Messages" />
            <YAxis dataKey="avgLength" name="Avg Words/Msg" />
            <Tooltip content={({ payload }) => {
              if (!payload?.[0]) return null;
              const d = payload[0].payload;
              return (
                <div className="custom-tooltip">
                  <p><strong>{d.name}</strong></p>
                  <p>Messages: {d.messages}</p>
                  <p>Avg words/msg: {d.avgLength}</p>
                </div>
              );
            }} />
            <Legend />
            <Scatter name="Members" data={scatterData} fill="#82ca9d" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="data-table">
        <h3>Detailed Message Statistics</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Messages</th>
              <th>Words</th>
              <th>Avg W/Msg</th>
              <th>Avg Word Len</th>
              <th>Longest</th>
              <th>Questions</th>
              <th>Active Days</th>
              <th>Streak</th>
              <th>Vocab Div</th>
              <th>CAPS Msgs</th>
            </tr>
          </thead>
          <tbody>
            {allPeople.map(p => (
              <tr key={p.name} onClick={() => onPersonClick(p.name)} className="clickable-row">
                <td>{p.name}</td>
                <td>{p.messages.toLocaleString()}</td>
                <td>{p.words.toLocaleString()}</td>
                <td>{p.avgLength.toFixed(1)}</td>
                <td>{p.avgWordLen.toFixed(1)}</td>
                <td>{p.longest}</td>
                <td>{p.questions}</td>
                <td>{p.activeDays}</td>
                <td>{p.streak}</td>
                <td>{p.vocabDiversity.toFixed(2)}</td>
                <td>{p.uppercase}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
