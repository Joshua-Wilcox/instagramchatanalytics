import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface Props {
  analytics: ComputedAnalytics;
  participants: string[];
}

export default function ComparePanel({ analytics, participants }: Props) {
  const activePeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const [personA, setPersonA] = useState(activePeople[0] || '');
  const [personB, setPersonB] = useState(activePeople[1] || '');

  const getStats = (person: string) => ({
    messages: analytics.personMessages.get(person) || 0,
    words: analytics.personWords.get(person) || 0,
    avgLength: analytics.personAvgMessageLength.get(person) || 0,
    reactionsReceived: analytics.personReactionsReceived.get(person) || 0,
    reactionsSent: analytics.personReactionsSent.get(person) || 0,
    emojis: analytics.personEmojis.get(person) || 0,
    uniqueEmojis: analytics.personUniqueEmojis.get(person) || 0,
    activeDays: analytics.personActiveDays.get(person) || 0,
    streak: analytics.personStreaks.get(person) || 0,
    vocabDiversity: analytics.personVocabDiversity.get(person) || 0,
    questions: analytics.personQuestions.get(person) || 0,
    links: analytics.personLinks.get(person) || 0,
    photos: analytics.personPhotos.get(person) || 0,
    lateNight: analytics.personLateNight.get(person) || 0,
    weekend: analytics.personWeekend.get(person) || 0,
    uppercase: analytics.personUppercase.get(person) || 0,
    convStarters: analytics.conversationStarters.get(person) || 0,
    avgResponse: analytics.avgResponseTimes.get(person) || 0,
  });

  const statsA = getStats(personA);
  const statsB = getStats(personB);

  const maxes = {
    messages: Math.max(...Array.from(analytics.personMessages.values())),
    reactionsReceived: Math.max(...Array.from(analytics.personReactionsReceived.values())),
    emojis: Math.max(...Array.from(analytics.personEmojis.values())),
    activeDays: Math.max(...Array.from(analytics.personActiveDays.values())),
    vocabDiversity: Math.max(...Array.from(analytics.personVocabDiversity.values())),
    streak: Math.max(...Array.from(analytics.personStreaks.values())),
  };

  const radarData = [
    { stat: 'Messages', A: (statsA.messages / maxes.messages) * 100, B: (statsB.messages / maxes.messages) * 100 },
    { stat: 'Reactions', A: (statsA.reactionsReceived / (maxes.reactionsReceived || 1)) * 100, B: (statsB.reactionsReceived / (maxes.reactionsReceived || 1)) * 100 },
    { stat: 'Emojis', A: (statsA.emojis / (maxes.emojis || 1)) * 100, B: (statsB.emojis / (maxes.emojis || 1)) * 100 },
    { stat: 'Active Days', A: (statsA.activeDays / (maxes.activeDays || 1)) * 100, B: (statsB.activeDays / (maxes.activeDays || 1)) * 100 },
    { stat: 'Vocabulary', A: (statsA.vocabDiversity / (maxes.vocabDiversity || 1)) * 100, B: (statsB.vocabDiversity / (maxes.vocabDiversity || 1)) * 100 },
    { stat: 'Streak', A: (statsA.streak / (maxes.streak || 1)) * 100, B: (statsB.streak / (maxes.streak || 1)) * 100 },
  ];

  const comparisonBars = [
    { stat: 'Messages', A: statsA.messages, B: statsB.messages },
    { stat: 'Words', A: statsA.words, B: statsB.words },
    { stat: 'Reactions Got', A: statsA.reactionsReceived, B: statsB.reactionsReceived },
    { stat: 'Reactions Gave', A: statsA.reactionsSent, B: statsB.reactionsSent },
    { stat: 'Emojis', A: statsA.emojis, B: statsB.emojis },
    { stat: 'Questions', A: statsA.questions, B: statsB.questions },
    { stat: 'Links', A: statsA.links, B: statsB.links },
    { stat: 'Active Days', A: statsA.activeDays, B: statsB.activeDays },
    { stat: 'Streak', A: statsA.streak, B: statsB.streak },
    { stat: 'Late Night', A: statsA.lateNight, B: statsB.lateNight },
    { stat: 'Weekend', A: statsA.weekend, B: statsB.weekend },
    { stat: 'Conv Starts', A: statsA.convStarters, B: statsB.convStarters },
  ];

  const hourlyA = analytics.personHourly.get(personA) || new Array(24).fill(0);
  const hourlyB = analytics.personHourly.get(personB) || new Array(24).fill(0);
  const hourlyComparison = Array.from({ length: 24 }, (_, h) => ({
    hour: `${h}:00`,
    [personA]: hourlyA[h],
    [personB]: hourlyB[h],
  }));

  return (
    <div className="panel">
      <div className="compare-selectors">
        <select value={personA} onChange={e => setPersonA(e.target.value)} className="person-select">
          {activePeople.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span className="vs-badge">VS</span>
        <select value={personB} onChange={e => setPersonB(e.target.value)} className="person-select">
          {activePeople.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Radar Comparison</h3>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={radarData}>
              <PolarGrid />
              {/* @ts-ignore */}
              <PolarAngleAxis dataKey="stat" />
              <PolarRadiusAxis domain={[0, 100]} tick={false} />
              <Radar name={personA} dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
              <Radar name={personB} dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Hourly Activity Comparison</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={hourlyComparison}>
              <XAxis dataKey="hour" interval={3} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={personA} fill="#8884d8" />
              <Bar dataKey={personB} fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card">
        <h3>Side-by-Side Stats</h3>
        <div className="compare-table">
          <table>
            <thead>
              <tr>
                <th>Stat</th>
                <th className="text-purple">{personA}</th>
                <th className="text-green">{personB}</th>
                <th>Winner</th>
              </tr>
            </thead>
            <tbody>
              {comparisonBars.map(row => (
                <tr key={row.stat}>
                  <td>{row.stat}</td>
                  <td className={row.A > row.B ? 'winner-cell' : ''}>{row.A.toLocaleString()}</td>
                  <td className={row.B > row.A ? 'winner-cell' : ''}>{row.B.toLocaleString()}</td>
                  <td>{row.A > row.B ? personA : row.B > row.A ? personB : 'Tie'}</td>
                </tr>
              ))}
              <tr>
                <td>Avg Words/Msg</td>
                <td className={statsA.avgLength > statsB.avgLength ? 'winner-cell' : ''}>{statsA.avgLength.toFixed(1)}</td>
                <td className={statsB.avgLength > statsA.avgLength ? 'winner-cell' : ''}>{statsB.avgLength.toFixed(1)}</td>
                <td>{statsA.avgLength > statsB.avgLength ? personA : statsB.avgLength > statsA.avgLength ? personB : 'Tie'}</td>
              </tr>
              <tr>
                <td>Vocab Diversity</td>
                <td className={statsA.vocabDiversity > statsB.vocabDiversity ? 'winner-cell' : ''}>{statsA.vocabDiversity.toFixed(2)}</td>
                <td className={statsB.vocabDiversity > statsA.vocabDiversity ? 'winner-cell' : ''}>{statsB.vocabDiversity.toFixed(2)}</td>
                <td>{statsA.vocabDiversity > statsB.vocabDiversity ? personA : statsB.vocabDiversity > statsA.vocabDiversity ? personB : 'Tie'}</td>
              </tr>
              <tr>
                <td>Avg Response (min)</td>
                <td className={statsA.avgResponse < statsB.avgResponse && statsA.avgResponse > 0 ? 'winner-cell' : ''}>{statsA.avgResponse ? (statsA.avgResponse / 60000).toFixed(1) : 'N/A'}</td>
                <td className={statsB.avgResponse < statsA.avgResponse && statsB.avgResponse > 0 ? 'winner-cell' : ''}>{statsB.avgResponse ? (statsB.avgResponse / 60000).toFixed(1) : 'N/A'}</td>
                <td>{statsA.avgResponse && statsB.avgResponse ? (statsA.avgResponse < statsB.avgResponse ? personA : personB) : 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="compare-summary">
        <h3>Summary</h3>
        <p>
          {(() => {
            let aWins = 0, bWins = 0;
            comparisonBars.forEach(r => { if (r.A > r.B) aWins++; else if (r.B > r.A) bWins++; });
            if (aWins > bWins) return `${personA} wins ${aWins} out of ${comparisonBars.length} categories!`;
            if (bWins > aWins) return `${personB} wins ${bWins} out of ${comparisonBars.length} categories!`;
            return "It's a tie!";
          })()}
        </p>
      </div>
    </div>
  );
}
