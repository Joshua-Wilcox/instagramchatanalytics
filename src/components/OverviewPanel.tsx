import React from 'react';
import { ComputedAnalytics } from '../analytics';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Props {
  analytics: ComputedAnalytics;
  onPersonClick: (name: string) => void;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#a4de6c', '#d0ed57', '#ffa07a'];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function OverviewPanel({ analytics, onPersonClick }: Props) {
  const topSenders = Array.from(analytics.personMessages.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name: name.length > 12 ? name.slice(0, 12) + '…' : name, fullName: name, count }));

  const hourData = analytics.hourlyDistribution.map((count, hour) => ({
    hour: `${hour}:00`,
    messages: count
  }));

  const dayData = analytics.dailyDistribution.map((count, day) => ({
    day: DAY_NAMES[day],
    messages: count
  }));

  return (
    <div className="panel overview-panel">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{analytics.totalMessages.toLocaleString()}</div>
          <div className="stat-label">Total Messages</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalWords.toLocaleString()}</div>
          <div className="stat-label">Total Words</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.activeParticipants}</div>
          <div className="stat-label">Active Members</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(analytics.spanDays)}</div>
          <div className="stat-label">Days Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalReactions.toLocaleString()}</div>
          <div className="stat-label">Total Reactions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(analytics.avgMessagesPerDay)}</div>
          <div className="stat-label">Avg Messages/Day</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.avgWordsPerMessage.toFixed(1)}</div>
          <div className="stat-label">Avg Words/Message</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalEmojis.toLocaleString()}</div>
          <div className="stat-label">Emojis Used</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalPhotos + analytics.totalVideos}</div>
          <div className="stat-label">Media Shared</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalLinks}</div>
          <div className="stat-label">Links Shared</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.totalCalls}</div>
          <div className="stat-label">Calls Made</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{analytics.overallStreak}</div>
          <div className="stat-label">Longest Streak (days)</div>
        </div>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Top 10 Most Active Members</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topSenders} layout="vertical">
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={100} />
              <Tooltip formatter={(value: any) => [value.toLocaleString(), 'Messages']} />
              <Bar dataKey="count" fill="#8884d8" onClick={(d: any) => onPersonClick(d.fullName)} cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Messages by Hour of Day</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hourData}>
              <XAxis dataKey="hour" interval={2} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="messages" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <h3>Messages by Day of Week</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dayData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="messages" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Message Share (Top 8)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={topSenders.slice(0, 8)}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="count"
                nameKey="name"
                label={({ name, percent }: any) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {topSenders.slice(0, 8).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="highlight-cards">
        <div className="highlight-card">
          <h4>Most Reacted Message</h4>
          <p className="highlight-text">"{analytics.mostReactedMessage.content}"</p>
          <p className="highlight-meta">
            — <span className="clickable" onClick={() => onPersonClick(analytics.mostReactedMessage.sender)}>{analytics.mostReactedMessage.sender}</span> ({analytics.mostReactedMessage.reactions} reactions)
          </p>
        </div>
        <div className="highlight-card">
          <h4>Longest Message</h4>
          <p className="highlight-text">"{analytics.longestMessage.content.slice(0, 200)}..."</p>
          <p className="highlight-meta">
            — <span className="clickable" onClick={() => onPersonClick(analytics.longestMessage.sender)}>{analytics.longestMessage.sender}</span> ({analytics.longestMessage.length} chars)
          </p>
        </div>
        <div className="highlight-card">
          <h4>Longest Conversation Gap</h4>
          <p className="highlight-text">{analytics.longestConversationGap.durationHours.toFixed(1)} hours of silence</p>
          <p className="highlight-meta">
            {new Date(analytics.longestConversationGap.start).toLocaleDateString()} — {new Date(analytics.longestConversationGap.end).toLocaleDateString()}
          </p>
        </div>
        <div className="highlight-card">
          <h4>Busiest Day</h4>
          <p className="highlight-text">{analytics.busiestDay.count} messages</p>
          <p className="highlight-meta">{analytics.busiestDay.day}</p>
        </div>
      </div>

      {analytics.ghostMembers.length > 0 && (
        <div className="chart-card">
          <h3>Ghost Members ({analytics.ghostMembers.length})</h3>
          <p className="ghost-description">Members who joined but never sent a message</p>
          <div className="ghost-list">
            {analytics.ghostMembers.map(name => (
              <span key={name} className="ghost-tag">{name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
