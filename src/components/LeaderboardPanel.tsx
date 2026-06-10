import React, { useState } from 'react';
import { ComputedAnalytics } from '../analytics';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
}

interface LeaderboardCategory {
  title: string;
  description: string;
  data: { name: string; value: string | number; detail?: string }[];
}

export default function LeaderboardPanel({ analytics, onPersonClick }: Props) {
  const [filter, setFilter] = useState('');

  const getTop = (map: Map<string, number>, n: number = 5, minMessages: number = 0) =>
    Array.from(map.entries())
      .filter(([name]) => (analytics.personMessages.get(name) || 0) >= minMessages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);

  const getBottom = (map: Map<string, number>, n: number = 5, minMessages: number = 20) =>
    Array.from(map.entries())
      .filter(([name]) => (analytics.personMessages.get(name) || 0) >= minMessages)
      .filter(([, v]) => v > 0)
      .sort((a, b) => a[1] - b[1])
      .slice(0, n);

  const categories: LeaderboardCategory[] = [
    {
      title: "Most Messages",
      description: "Total message count",
      data: getTop(analytics.personMessages).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Words Written",
      description: "Total word count",
      data: getTop(analytics.personWords).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Longest Messages",
      description: "Average words per message (min 20 msgs)",
      data: getTop(analytics.personAvgMessageLength, 5, 20).map(([name, v]) => ({ name, value: v.toFixed(1) + ' words/msg' }))
    },
    {
      title: "Shortest Messages",
      description: "Fewest words per message (min 20 msgs)",
      data: getBottom(analytics.personAvgMessageLength).map(([name, v]) => ({ name, value: v.toFixed(1) + ' words/msg' }))
    },
    {
      title: "Most Reactions Received",
      description: "People get the most love",
      data: getTop(analytics.personReactionsReceived).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Reactions Sent",
      description: "Most generous reactors",
      data: getTop(analytics.personReactionsSent).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Biggest Vocabulary",
      description: "Vocabulary diversity score (min 20 msgs)",
      data: getTop(analytics.personVocabDiversity, 5, 20).map(([name, v]) => ({ name, value: v.toFixed(2) }))
    },
    {
      title: "Most Questions Asked",
      description: "Messages containing ?",
      data: getTop(analytics.personQuestions).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Conversation Starters",
      description: "Who breaks the silence most",
      data: getTop(analytics.conversationStarters).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Fastest Responders",
      description: "Average response time (min 20 msgs)",
      data: getBottom(analytics.avgResponseTimes, 5, 20).map(([name, v]) => ({ name, value: (v / 60000).toFixed(1) + ' min' }))
    },
    {
      title: "Night Owls",
      description: "Most messages between 12am-5am",
      data: getTop(analytics.personLateNight).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Weekend Warriors",
      description: "Most weekend messages",
      data: getTop(analytics.personWeekend).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Active Days",
      description: "Days with at least one message",
      data: getTop(analytics.personActiveDays).map(([name, v]) => ({ name, value: v.toLocaleString() + ' days' }))
    },
    {
      title: "Longest Streaks",
      description: "Consecutive days messaging",
      data: getTop(analytics.personStreaks).map(([name, v]) => ({ name, value: v + ' days' }))
    },
    {
      title: "Most Emojis Used",
      description: "Total emoji count in messages",
      data: getTop(analytics.personEmojis).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Unique Emojis",
      description: "Different emojis used",
      data: getTop(analytics.personUniqueEmojis).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Links Shared",
      description: "URLs posted",
      data: getTop(analytics.personLinks).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Photos Shared",
      description: "Photos posted to chat",
      data: getTop(analytics.personPhotos).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "CAPS LOCK ENTHUSIASTS",
      description: "Most ALL CAPS messages",
      data: getTop(analytics.personUppercase).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
    {
      title: "Most Mentioned",
      description: "Whose name appears in others' messages",
      data: getTop(analytics.mentionCounts).map(([name, v]) => ({ name, value: v.toLocaleString() }))
    },
  ];

  const filteredCategories = filter
    ? categories.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()) || c.description.toLowerCase().includes(filter.toLowerCase()))
    : categories;

  return (
    <div className="panel">
      <div className="panel-controls">
        <input
          type="text"
          placeholder="Filter leaderboards..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="filter-search"
        />
      </div>

      <div className="leaderboard-grid">
        {filteredCategories.map(cat => (
          <div key={cat.title} className="leaderboard-card">
            <h3>{cat.title}</h3>
            <p className="leaderboard-desc">{cat.description}</p>
            <div className="leaderboard-list">
              {cat.data.map((item, i) => (
                <div key={item.name} className="leaderboard-item" onClick={() => onPersonClick(item.name)}>
                  <span className="leaderboard-rank">#{i + 1}</span>
                  <span className="leaderboard-name">{item.name}</span>
                  <span className="leaderboard-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
