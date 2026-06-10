import React from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line, CartesianGrid } from 'recharts';

interface Props {
  analytics: ComputedAnalytics;
  selectedPerson: string | null;
  setSelectedPerson: (p: string | null) => void;
  participants: string[];
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function PersonProfile({ analytics, selectedPerson, setSelectedPerson, participants }: Props) {
  const activePeople = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  const person = selectedPerson || activePeople[0];

  if (!person || !analytics.personMessages.has(person)) {
    return (
      <div className="panel">
        <select value="" onChange={e => setSelectedPerson(e.target.value)} className="person-select large">
          <option value="">Select a person...</option>
          {activePeople.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
    );
  }

  const messages = analytics.personMessages.get(person) || 0;
  const words = analytics.personWords.get(person) || 0;
  const _chars = analytics.personChars.get(person) || 0;
  const reactionsReceived = analytics.personReactionsReceived.get(person) || 0;
  const reactionsSent = analytics.personReactionsSent.get(person) || 0;
  const photos = analytics.personPhotos.get(person) || 0;
  const links = analytics.personLinks.get(person) || 0;
  const questions = analytics.personQuestions.get(person) || 0;
  const exclamations = analytics.personExclamations.get(person) || 0;
  const emojis = analytics.personEmojis.get(person) || 0;
  const uniqueEmojis = analytics.personUniqueEmojis.get(person) || 0;
  const activeDays = analytics.personActiveDays.get(person) || 0;
  const streak = analytics.personStreaks.get(person) || 0;
  const avgMsgLen = analytics.personAvgMessageLength.get(person) || 0;
  const vocabDiv = analytics.personVocabDiversity.get(person) || 0;
  const lateNight = analytics.personLateNight.get(person) || 0;
  const _earlyMorning = analytics.personEarlyMorning.get(person) || 0;
  const weekend = analytics.personWeekend.get(person) || 0;
  const uppercase = analytics.personUppercase.get(person) || 0;
  const convStarters = analytics.conversationStarters.get(person) || 0;
  const avgResponse = analytics.avgResponseTimes.get(person);
  const firstMsg = analytics.personFirstMessage.get(person);
  const lastMsg = analytics.personLastMessage.get(person);

  const rank = activePeople.indexOf(person) + 1;
  const hourly = analytics.personHourly.get(person) || new Array(24).fill(0);
  const daily = analytics.personDaily.get(person) || new Array(7).fill(0);
  const personDailyMap = analytics.personDailyTimeline.get(person) || new Map();

  const hourData = hourly.map((count, h) => ({ hour: `${h}:00`, count }));
  const dayData = daily.map((count, d) => ({ day: DAY_NAMES[d], count }));
  const dailyTimelineData = Array.from(personDailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([day, count]) => ({ day, count }));

  const maxMsg = Math.max(...Array.from(analytics.personMessages.values()));
  const maxReact = Math.max(...Array.from(analytics.personReactionsReceived.values()));
  const maxVocab = Math.max(...Array.from(analytics.personVocabDiversity.values()));
  const maxStreak = Math.max(...Array.from(analytics.personStreaks.values()));
  const maxEmoji = Math.max(...Array.from(analytics.personEmojis.values()));

  const radarData = [
    { stat: 'Messages', value: (messages / maxMsg) * 100 },
    { stat: 'Reactions', value: (reactionsReceived / (maxReact || 1)) * 100 },
    { stat: 'Vocabulary', value: (vocabDiv / (maxVocab || 1)) * 100 },
    { stat: 'Streak', value: (streak / (maxStreak || 1)) * 100 },
    { stat: 'Emojis', value: (emojis / (maxEmoji || 1)) * 100 },
    { stat: 'Active Days', value: (activeDays / (Math.max(...Array.from(analytics.personActiveDays.values())) || 1)) * 100 },
  ];

  const topWords = analytics.personTopWords.get(person) || [];
  const topEmojis = analytics.personTopEmojis.get(person) || [];

  return (
    <div className="panel person-profile">
      <select value={person} onChange={e => setSelectedPerson(e.target.value)} className="person-select large">
        {activePeople.map(p => <option key={p} value={p}>{p}</option>)}
      </select>

      <div className="profile-header">
        <h2>{person}</h2>
        <p className="rank-badge">Rank #{rank} of {activePeople.length}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value">{messages.toLocaleString()}</div><div className="stat-label">Messages</div></div>
        <div className="stat-card"><div className="stat-value">{words.toLocaleString()}</div><div className="stat-label">Words</div></div>
        <div className="stat-card"><div className="stat-value">{avgMsgLen.toFixed(1)}</div><div className="stat-label">Avg Words/Msg</div></div>
        <div className="stat-card"><div className="stat-value">{reactionsReceived}</div><div className="stat-label">Reactions Got</div></div>
        <div className="stat-card"><div className="stat-value">{reactionsSent}</div><div className="stat-label">Reactions Gave</div></div>
        <div className="stat-card"><div className="stat-value">{activeDays}</div><div className="stat-label">Active Days</div></div>
        <div className="stat-card"><div className="stat-value">{streak}</div><div className="stat-label">Best Streak</div></div>
        <div className="stat-card"><div className="stat-value">{emojis}</div><div className="stat-label">Emojis</div></div>
        <div className="stat-card"><div className="stat-value">{uniqueEmojis}</div><div className="stat-label">Unique Emojis</div></div>
        <div className="stat-card"><div className="stat-value">{questions}</div><div className="stat-label">Questions</div></div>
        <div className="stat-card"><div className="stat-value">{photos}</div><div className="stat-label">Photos</div></div>
        <div className="stat-card"><div className="stat-value">{links}</div><div className="stat-label">Links</div></div>
        <div className="stat-card"><div className="stat-value">{vocabDiv.toFixed(2)}</div><div className="stat-label">Vocab Score</div></div>
        <div className="stat-card"><div className="stat-value">{lateNight}</div><div className="stat-label">Late Night</div></div>
        <div className="stat-card"><div className="stat-value">{convStarters}</div><div className="stat-label">Conv. Started</div></div>
        <div className="stat-card"><div className="stat-value">{avgResponse ? (avgResponse / 60000).toFixed(0) + 'm' : 'N/A'}</div><div className="stat-label">Avg Response</div></div>
      </div>

      <div className="profile-meta">
        {firstMsg && <p>First message: {new Date(firstMsg).toLocaleDateString()}</p>}
        {lastMsg && <p>Last message: {new Date(lastMsg).toLocaleDateString()}</p>}
        <p>Weekend messages: {weekend} ({((weekend / messages) * 100).toFixed(1)}%)</p>
        <p>ALL CAPS messages: {uppercase}</p>
        <p>Exclamations: {exclamations}</p>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Activity Radar</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid />
              {/* @ts-ignore */}
              <PolarAngleAxis dataKey="stat" />
              <PolarRadiusAxis domain={[0, 100]} tick={false} />
              <Radar dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Activity by Hour</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hourData}>
              <XAxis dataKey="hour" interval={3} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Activity by Day</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dayData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Daily Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dailyTimelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" interval={Math.floor(dailyTimelineData.length / 10)} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#ff7c7c" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Top Words</h3>
          <div className="word-cloud-container small">
            {topWords.slice(0, 15).map(w => (
              <span key={w.word} className="word-tag" style={{ fontSize: `${Math.max(14, 14 + (w.count / (topWords[0]?.count || 1)) * 24)}px` }}>
                {w.word} ({w.count})
              </span>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>Favourite Emojis</h3>
          <div className="emoji-grid">
            {topEmojis.slice(0, 10).map(e => (
              <div key={e.emoji} className="emoji-item">
                <span className="emoji-big">{e.emoji}</span>
                <span className="emoji-count">{e.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
