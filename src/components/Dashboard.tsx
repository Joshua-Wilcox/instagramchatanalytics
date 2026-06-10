import React, { useState } from 'react';
import { ChatData } from '../types';
import { ComputedAnalytics } from '../analytics';
import OverviewPanel from './OverviewPanel';
import MessagesPanel from './MessagesPanel';
import ReactionsPanel from './ReactionsPanel';
import TimePanel from './TimePanel';
import WordsPanel from './WordsPanel';
import EmojiPanel from './EmojiPanel';
import LinksPanel from './LinksPanel';
import PersonProfile from './PersonProfile';
import LeaderboardPanel from './LeaderboardPanel';
import ConversationPanel from './ConversationPanel';
import HeatmapPanel from './HeatmapPanel';
import MediaPanel from './MediaPanel';
import FunFacts from './FunFacts';
import ComparePanel from './ComparePanel';
import MemberTimelinePanel from './MemberTimelinePanel';
import ReplyFlowPanel from './ReplyFlowPanel';
import SwearPanel from './SwearPanel';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'messages', label: 'Messages' },
  { id: 'reactions', label: 'Reactions' },
  { id: 'time', label: 'Timeline' },
  { id: 'heatmap', label: 'Heatmap' },
  { id: 'words', label: 'Words' },
  { id: 'swears', label: 'Swear Words' },
  { id: 'emojis', label: 'Emojis' },
  { id: 'links', label: 'Links' },
  { id: 'conversations', label: 'Conversations' },
  { id: 'replyflow', label: 'Reply Flow' },
  { id: 'media', label: 'Media' },
  { id: 'members', label: 'Members' },
  { id: 'compare', label: 'Compare' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'funfacts', label: 'Fun Facts' },
  { id: 'person', label: 'Person Lookup' },
];

interface Props {
  data: ChatData;
  analytics: ComputedAnalytics;
}

export default function Dashboard({ data, analytics }: Props) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [personFilter, setPersonFilter] = useState<string[]>([]);

  const handlePersonClick = (name: string) => {
    setSelectedPerson(name);
    setActiveTab('person');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>{data.title}</h1>
        <p className="subtitle">
          {analytics.totalMessages.toLocaleString()} messages &middot;{' '}
          {analytics.activeParticipants} active members &middot;{' '}
          {Math.round(analytics.spanDays)} days
        </p>
      </header>

      <nav className="tab-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="panel-container">
        {activeTab === 'overview' && (
          <OverviewPanel analytics={analytics} onPersonClick={handlePersonClick} />
        )}
        {activeTab === 'messages' && (
          <MessagesPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'reactions' && (
          <ReactionsPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'time' && (
          <TimePanel analytics={analytics} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'heatmap' && (
          <HeatmapPanel analytics={analytics} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'words' && (
          <WordsPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'swears' && (
          <SwearPanel analytics={analytics} data={data} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'emojis' && (
          <EmojiPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'links' && (
          <LinksPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'conversations' && (
          <ConversationPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'replyflow' && (
          <ReplyFlowPanel analytics={analytics} data={data} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'media' && (
          <MediaPanel analytics={analytics} onPersonClick={handlePersonClick} personFilter={personFilter} setPersonFilter={setPersonFilter} participants={data.participants} />
        )}
        {activeTab === 'members' && (
          <MemberTimelinePanel analytics={analytics} onPersonClick={handlePersonClick} />
        )}
        {activeTab === 'compare' && (
          <ComparePanel analytics={analytics} participants={data.participants} />
        )}
        {activeTab === 'leaderboard' && (
          <LeaderboardPanel analytics={analytics} onPersonClick={handlePersonClick} />
        )}
        {activeTab === 'funfacts' && (
          <FunFacts analytics={analytics} data={data} onPersonClick={handlePersonClick} />
        )}
        {activeTab === 'person' && (
          <PersonProfile analytics={analytics} selectedPerson={selectedPerson} setSelectedPerson={setSelectedPerson} participants={data.participants} />
        )}
      </div>
    </div>
  );
}
