import React from 'react';
import { ComputedAnalytics } from '../analytics';
import { ChatData } from '../types';

interface Props {
  analytics: ComputedAnalytics;
  data: ChatData;
  onPersonClick: (name: string) => void;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function FunFacts({ analytics, data, onPersonClick }: Props) {
  const sortedByMsg = Array.from(analytics.personMessages.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByWords = Array.from(analytics.personWords.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByReactionsRecv = Array.from(analytics.personReactionsReceived.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByReactionsSent = Array.from(analytics.personReactionsSent.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByStreak = Array.from(analytics.personStreaks.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByQuestions = Array.from(analytics.personQuestions.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByEmojis = Array.from(analytics.personEmojis.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByUniqueEmojis = Array.from(analytics.personUniqueEmojis.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByVocab = Array.from(analytics.personVocabDiversity.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => b[1] - a[1]);
  const sortedByNight = Array.from(analytics.personLateNight.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByEarlyMorning = Array.from(analytics.personEarlyMorning.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByWeekend = Array.from(analytics.personWeekend.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByStarters = Array.from(analytics.conversationStarters.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByEnders = Array.from(analytics.conversationEnders.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByCaps = Array.from(analytics.personUppercase.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByPhotos = Array.from(analytics.personPhotos.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByLinks = Array.from(analytics.personLinks.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByMentions = Array.from(analytics.mentionCounts.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByExclamations = Array.from(analytics.personExclamations.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByActiveDays = Array.from(analytics.personActiveDays.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByAvgLen = Array.from(analytics.personAvgMessageLength.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => b[1] - a[1]);
  const sortedByShortMsg = Array.from(analytics.personAvgMessageLength.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => a[1] - b[1]);
  const sortedByLongestMsg = Array.from(analytics.personLongestMessage.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByGifs = Array.from(analytics.personGifs.entries()).sort((a, b) => b[1] - a[1]);
  const sortedByVideos = Array.from(analytics.personVideos.entries()).sort((a, b) => b[1] - a[1]);
  const sortedReactionPairs = Array.from(analytics.reactionPairs.entries()).sort((a, b) => b[1] - a[1]);
  const fastResponders = Array.from(analytics.avgResponseTimes.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => a[1] - b[1]);
  const slowResponders = Array.from(analytics.avgResponseTimes.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .sort((a, b) => b[1] - a[1]);

  const totalBooks = Math.round(analytics.totalWords / 70000);
  const totalTweets = Math.round(analytics.totalChars / 280);
  const avgPerDay = analytics.avgMessagesPerDay.toFixed(1);
  const topSender = sortedByMsg[0];
  const msgPercentTop = topSender ? ((topSender[1] / analytics.totalMessages) * 100).toFixed(1) : '0';

  const weekendPct = (name: string) => (((analytics.personWeekend.get(name) || 0) / (analytics.personMessages.get(name) || 1)) * 100).toFixed(1);
  const nightPct = (name: string) => (((analytics.personLateNight.get(name) || 0) / (analytics.personMessages.get(name) || 1)) * 100).toFixed(1);

  // Person who sends at most varied times
  const mostSpreadHours = Array.from(analytics.personHourly.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 50)
    .map(([name, hours]) => {
      const activeHours = hours.filter(h => h > 0).length;
      return { name, activeHours };
    })
    .sort((a, b) => b.activeHours - a.activeHours)[0];

  // Person most concentrated in one hour
  const mostConcentrated = Array.from(analytics.personHourly.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 50)
    .map(([name, hours]) => {
      const max = Math.max(...hours);
      const total = hours.reduce((a, b) => a + b, 0);
      return { name, pct: (max / total) * 100, peakHour: hours.indexOf(max) };
    })
    .sort((a, b) => b.pct - a.pct)[0];

  // Biggest single-day spike
  const busiestDay = analytics.busiestDay;

  // Quietest period (lowest activity day with messages)
  const quietestDay = analytics.dailyTimeline.filter(d => d.count > 0).sort((a, b) => a.count - b.count)[0];

  // Reaction emoji diversity per person
  const mostReactionTypes = Array.from(analytics.reactionReceivers.entries())
    .map(([name, emojis]) => ({ name, count: emojis.size }))
    .sort((a, b) => b.count - a.count)[0];

  // 2nd, 3rd place senders
  const secondSender = sortedByMsg[1];
  const thirdSender = sortedByMsg[2];

  // Bottom active sender (least messages but still sent some, min 5)
  const leastActive = [...sortedByMsg].filter(([, c]) => c >= 5).reverse()[0];

  // Average message length overall
  const avgWordsPerMsg = analytics.avgWordsPerMessage;

  // Person with highest question rate
  const questionRate = Array.from(analytics.personQuestions.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .map(([name, q]) => ({ name, rate: (q / (analytics.personMessages.get(name) || 1)) * 100 }))
    .sort((a, b) => b.rate - a.rate)[0];

  // Person with highest exclamation rate
  const exclamationRate = Array.from(analytics.personExclamations.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .map(([name, e]) => ({ name, rate: (e / (analytics.personMessages.get(name) || 1)) * 100 }))
    .sort((a, b) => b.rate - a.rate)[0];

  // Most one-word messages
  const shortMsgPerson = sortedByShortMsg[0];

  // Emoji per message rate
  const emojiRate = Array.from(analytics.personEmojis.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .map(([name, e]) => ({ name, rate: e / (analytics.personMessages.get(name) || 1) }))
    .sort((a, b) => b.rate - a.rate)[0];

  // Link rate
  const linkRate = Array.from(analytics.personLinks.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 20)
    .map(([name, l]) => ({ name, rate: (l / (analytics.personMessages.get(name) || 1)) * 100 }))
    .sort((a, b) => b.rate - a.rate)[0];

  // Top 2nd and 3rd emojis
  const secondEmoji = analytics.topEmojis[1];
  const thirdEmoji = analytics.topEmojis[2];

  // 2nd and 3rd words
  const secondWord = analytics.topWords[1];
  const thirdWord = analytics.topWords[2];

  // Top bigram
  const topBigram = analytics.topBigrams[0];
  const secondBigram = analytics.topBigrams[1];

  // Domains
  const secondDomain = analytics.topDomains[1];
  const thirdDomain = analytics.topDomains[2];

  // Reaction pair 2nd
  const secondPair = sortedReactionPairs[1];
  const thirdPair = sortedReactionPairs[2];

  // Total unique words estimate
  const totalUniqueWords = analytics.topWords.length;

  // Most consistent poster (active days / span days)
  const consistency = Array.from(analytics.personActiveDays.entries())
    .filter(([name]) => (analytics.personMessages.get(name) || 0) > 50)
    .map(([name, days]) => {
      const first = analytics.personFirstMessage.get(name) || 0;
      const last = analytics.personLastMessage.get(name) || 0;
      const span = Math.max(1, (last - first) / 86400000);
      return { name, pct: (days / span) * 100 };
    })
    .sort((a, b) => b.pct - a.pct)[0];

  const facts: { icon: string; title: string; fact: string; person?: string }[] = [
    // --- OVERALL STATS (1-10) ---
    { icon: '📊', title: 'Total Messages', fact: `${analytics.totalMessages.toLocaleString()} messages sent across the group's lifetime` },
    { icon: '📝', title: 'Total Words', fact: `${analytics.totalWords.toLocaleString()} words written — equivalent to ${totalBooks} novels (at 70k words each)` },
    { icon: '🐦', title: 'Twitter Equivalent', fact: `The group has written ${totalTweets.toLocaleString()} tweets worth of content (at 280 chars each)` },
    { icon: '📈', title: 'Daily Average', fact: `Average ${avgPerDay} messages per day across ${Math.round(analytics.spanDays)} days of activity` },
    { icon: '💬', title: 'Words Per Message', fact: `The average message is ${avgWordsPerMsg.toFixed(1)} words long` },
    { icon: '🏠', title: 'Group Size', fact: `${data.participants.length} total members invited, ${analytics.activeParticipants} have actually messaged` },
    { icon: '👻', title: 'Ghost Members', fact: `${analytics.ghostMembers.length} people joined but never sent a single message — pure lurkers` },
    { icon: '📅', title: 'First Message', fact: `The first message was sent on ${analytics.firstMessageDate.toLocaleDateString()}` },
    { icon: '📅', title: 'Latest Message', fact: `The most recent message was on ${analytics.lastMessageDate.toLocaleDateString()}` },
    { icon: '🔥', title: 'Overall Streak', fact: `The group had messages for ${analytics.overallStreak} consecutive days at its peak — no days off` },

    // --- TOP SENDERS (11-18) ---
    ...(topSender ? [{ icon: '👑', title: 'Chat Champion', fact: `${topSender[0]} sent the most messages (${topSender[1].toLocaleString()}) — ${msgPercentTop}% of all traffic`, person: topSender[0] }] : []),
    ...(secondSender ? [{ icon: '🥈', title: 'Silver Medal', fact: `${secondSender[0]} is #2 with ${secondSender[1].toLocaleString()} messages`, person: secondSender[0] }] : []),
    ...(thirdSender ? [{ icon: '🥉', title: 'Bronze Medal', fact: `${thirdSender[0]} takes 3rd place with ${thirdSender[1].toLocaleString()} messages`, person: thirdSender[0] }] : []),
    ...(sortedByWords[0] ? [{ icon: '✍️', title: 'Most Prolific Writer', fact: `${sortedByWords[0][0]} wrote the most words (${sortedByWords[0][1].toLocaleString()})`, person: sortedByWords[0][0] }] : []),
    ...(sortedByAvgLen[0] ? [{ icon: '📜', title: 'Longest Average Messages', fact: `${sortedByAvgLen[0][0]} writes the longest messages at ${sortedByAvgLen[0][1].toFixed(1)} words per message`, person: sortedByAvgLen[0][0] }] : []),
    ...(shortMsgPerson ? [{ icon: '⚡', title: 'Shortest Messages', fact: `${shortMsgPerson[0]} keeps it brief at ${shortMsgPerson[1].toFixed(1)} words per message on average`, person: shortMsgPerson[0] }] : []),
    ...(sortedByLongestMsg[0] ? [{ icon: '📖', title: 'Longest Single Message', fact: `${sortedByLongestMsg[0][0]} wrote a single message that was ${sortedByLongestMsg[0][1]} characters long`, person: sortedByLongestMsg[0][0] }] : []),
    ...(leastActive ? [{ icon: '🤫', title: 'Quietest Regular', fact: `${leastActive[0]} sent only ${leastActive[1]} messages total — quality over quantity`, person: leastActive[0] }] : []),

    // --- REACTIONS (19-30) ---
    ...(sortedByReactionsRecv[0] ? [{ icon: '🌟', title: 'Most Popular', fact: `${sortedByReactionsRecv[0][0]} received the most reactions (${sortedByReactionsRecv[0][1]}) — certified crowd-pleaser`, person: sortedByReactionsRecv[0][0] }] : []),
    ...(sortedByReactionsRecv[1] ? [{ icon: '⭐', title: '2nd Most Popular', fact: `${sortedByReactionsRecv[1][0]} received ${sortedByReactionsRecv[1][1]} reactions`, person: sortedByReactionsRecv[1][0] }] : []),
    ...(sortedByReactionsSent[0] ? [{ icon: '❤️', title: 'Biggest Fan', fact: `${sortedByReactionsSent[0][0]} gave the most reactions (${sortedByReactionsSent[0][1]}) — always showing love`, person: sortedByReactionsSent[0][0] }] : []),
    ...(sortedByReactionsSent[1] ? [{ icon: '💜', title: '2nd Biggest Fan', fact: `${sortedByReactionsSent[1][0]} gave ${sortedByReactionsSent[1][1]} reactions`, person: sortedByReactionsSent[1][0] }] : []),
    { icon: '🎯', title: 'Total Reactions', fact: `${analytics.totalReactions.toLocaleString()} total reactions given across all messages` },
    ...(sortedReactionPairs[0] ? [{ icon: '💕', title: '#1 Fan Duo', fact: `${sortedReactionPairs[0][0]} — ${sortedReactionPairs[0][1]} reactions`, person: sortedReactionPairs[0][0].split(' → ')[0] }] : []),
    ...(secondPair ? [{ icon: '💞', title: '#2 Fan Duo', fact: `${secondPair[0]} — ${secondPair[1]} reactions`, person: secondPair[0].split(' → ')[0] }] : []),
    ...(thirdPair ? [{ icon: '💗', title: '#3 Fan Duo', fact: `${thirdPair[0]} — ${thirdPair[1]} reactions`, person: thirdPair[0].split(' → ')[0] }] : []),
    ...(mostReactionTypes ? [{ icon: '🎨', title: 'Most Reaction Variety', fact: `${mostReactionTypes.name} received ${mostReactionTypes.count} different reaction emojis — something for everyone`, person: mostReactionTypes.name }] : []),
    { icon: '📊', title: 'Reaction Rate', fact: `On average, ${((analytics.totalReactions / analytics.totalMessages) * 100).toFixed(1)}% of messages get at least one reaction` },
    { icon: '🏆', title: 'Most Reacted Message', fact: `"${analytics.mostReactedMessage.content.slice(0, 60)}${analytics.mostReactedMessage.content.length > 60 ? '...' : ''}" got ${analytics.mostReactedMessage.reactions} reactions`, person: analytics.mostReactedMessage.sender },
    ...(analytics.topEmojis[0] ? [{ icon: '😍', title: 'Favourite Reaction', fact: `The most used reaction emoji is ${analytics.reactionCounts.entries().next().value?.[0] || '?'} — the go-to response` }] : []),

    // --- TIME PATTERNS (31-45) ---
    { icon: '⏰', title: 'Peak Hour', fact: `The group is most active at ${analytics.peakHour}:00` },
    { icon: '📆', title: 'Peak Day', fact: `${DAY_NAMES[analytics.peakDay]} is the most active day of the week` },
    { icon: '🌅', title: 'Peak Window', fact: `The busiest 3-hour window is ${analytics.peakWindow.startHour}:00-${(analytics.peakWindow.startHour + 3) % 24}:00 with ${analytics.peakWindow.count.toLocaleString()} messages` },
    { icon: '📅', title: 'Busiest Day Ever', fact: `${busiestDay.day} had ${busiestDay.count} messages — absolute chaos` },
    ...(quietestDay ? [{ icon: '🤐', title: 'Quietest Day', fact: `${quietestDay.day} had only ${quietestDay.count} message(s) — everyone was busy` }] : []),
    { icon: '🤫', title: 'Longest Silence', fact: `The longest gap without messages was ${analytics.longestConversationGap.durationHours.toFixed(1)} hours` },
    ...(sortedByNight[0] ? [{ icon: '🦉', title: 'Night Owl #1', fact: `${sortedByNight[0][0]} sent ${sortedByNight[0][1]} messages between midnight and 5am`, person: sortedByNight[0][0] }] : []),
    ...(sortedByNight[1] ? [{ icon: '🌙', title: 'Night Owl #2', fact: `${sortedByNight[1][0]} sent ${sortedByNight[1][1]} late-night messages`, person: sortedByNight[1][0] }] : []),
    ...(sortedByNight[0] ? [{ icon: '🌃', title: 'Night Owl %', fact: `${nightPct(sortedByNight[0][0])}% of ${sortedByNight[0][0]}'s messages are after midnight`, person: sortedByNight[0][0] }] : []),
    ...(sortedByEarlyMorning[0] ? [{ icon: '🌅', title: 'Early Bird', fact: `${sortedByEarlyMorning[0][0]} sent ${sortedByEarlyMorning[0][1]} messages between 5am and 8am`, person: sortedByEarlyMorning[0][0] }] : []),
    ...(sortedByWeekend[0] ? [{ icon: '🎉', title: 'Weekend Warrior #1', fact: `${sortedByWeekend[0][0]} sent ${sortedByWeekend[0][1]} weekend messages (${weekendPct(sortedByWeekend[0][0])}% of their total)`, person: sortedByWeekend[0][0] }] : []),
    ...(sortedByWeekend[1] ? [{ icon: '🎊', title: 'Weekend Warrior #2', fact: `${sortedByWeekend[1][0]} sent ${sortedByWeekend[1][1]} weekend messages`, person: sortedByWeekend[1][0] }] : []),
    ...(mostSpreadHours ? [{ icon: '🕐', title: 'All Hours', fact: `${mostSpreadHours.name} messages across ${mostSpreadHours.activeHours} different hours of the day — always online`, person: mostSpreadHours.name }] : []),
    ...(mostConcentrated ? [{ icon: '🎯', title: 'Predictable Schedule', fact: `${mostConcentrated.name} sends ${mostConcentrated.pct.toFixed(0)}% of their messages at ${mostConcentrated.peakHour}:00`, person: mostConcentrated.name }] : []),
    ...(consistency ? [{ icon: '📊', title: 'Most Consistent', fact: `${consistency.name} messaged on ${consistency.pct.toFixed(0)}% of the days they were active in the group`, person: consistency.name }] : []),

    // --- CONVERSATIONS (46-55) ---
    ...(sortedByStarters[0] ? [{ icon: '🎬', title: 'Conversation Starter #1', fact: `${sortedByStarters[0][0]} broke the silence ${sortedByStarters[0][1]} times`, person: sortedByStarters[0][0] }] : []),
    ...(sortedByStarters[1] ? [{ icon: '🎬', title: 'Conversation Starter #2', fact: `${sortedByStarters[1][0]} started ${sortedByStarters[1][1]} conversations`, person: sortedByStarters[1][0] }] : []),
    ...(sortedByEnders[0] ? [{ icon: '🎤', title: 'Last Word #1', fact: `${sortedByEnders[0][0]} had the last word ${sortedByEnders[0][1]} times before silence`, person: sortedByEnders[0][0] }] : []),
    ...(sortedByEnders[1] ? [{ icon: '🎤', title: 'Last Word #2', fact: `${sortedByEnders[1][0]} ended ${sortedByEnders[1][1]} conversations`, person: sortedByEnders[1][0] }] : []),
    ...(fastResponders[0] ? [{ icon: '⚡', title: 'Fastest Responder', fact: `${fastResponders[0][0]} responds in an average of ${(fastResponders[0][1] / 60000).toFixed(1)} minutes`, person: fastResponders[0][0] }] : []),
    ...(fastResponders[1] ? [{ icon: '💨', title: '2nd Fastest', fact: `${fastResponders[1][0]} responds in ${(fastResponders[1][1] / 60000).toFixed(1)} minutes on average`, person: fastResponders[1][0] }] : []),
    ...(slowResponders[0] ? [{ icon: '🐢', title: 'Slowest Responder', fact: `${slowResponders[0][0]} takes ${(slowResponders[0][1] / 60000).toFixed(0)} minutes to respond on average`, person: slowResponders[0][0] }] : []),
    ...(slowResponders[1] ? [{ icon: '🦥', title: '2nd Slowest', fact: `${slowResponders[1][0]} takes ${(slowResponders[1][1] / 60000).toFixed(0)} minutes on average`, person: slowResponders[1][0] }] : []),
    ...(sortedByActiveDays[0] ? [{ icon: '📆', title: 'Most Active Days', fact: `${sortedByActiveDays[0][0]} was active on ${sortedByActiveDays[0][1]} different days`, person: sortedByActiveDays[0][0] }] : []),
    ...(sortedByStreak[0] ? [{ icon: '🔥', title: 'Personal Streak Record', fact: `${sortedByStreak[0][0]} messaged for ${sortedByStreak[0][1]} consecutive days`, person: sortedByStreak[0][0] }] : []),

    // --- WORDS & LANGUAGE (56-72) ---
    ...(analytics.topWords[0] ? [{ icon: '💬', title: 'Favourite Word', fact: `The most common word is "${analytics.topWords[0].word}" (used ${analytics.topWords[0].count} times)` }] : []),
    ...(secondWord ? [{ icon: '💬', title: '2nd Word', fact: `The 2nd most common word is "${secondWord.word}" (${secondWord.count} times)` }] : []),
    ...(thirdWord ? [{ icon: '💬', title: '3rd Word', fact: `The 3rd most common word is "${thirdWord.word}" (${thirdWord.count} times)` }] : []),
    ...(topBigram ? [{ icon: '🔗', title: 'Top Phrase', fact: `The most common phrase is "${topBigram.bigram}" (${topBigram.count} times)` }] : []),
    ...(secondBigram ? [{ icon: '🔗', title: '2nd Phrase', fact: `"${secondBigram.bigram}" appears ${secondBigram.count} times` }] : []),
    ...(sortedByVocab[0] ? [{ icon: '📚', title: 'Biggest Vocabulary', fact: `${sortedByVocab[0][0]} has the most diverse vocabulary (score: ${sortedByVocab[0][1].toFixed(2)})`, person: sortedByVocab[0][0] }] : []),
    ...(sortedByVocab[1] ? [{ icon: '📖', title: '2nd Biggest Vocabulary', fact: `${sortedByVocab[1][0]} has vocabulary score ${sortedByVocab[1][1].toFixed(2)}`, person: sortedByVocab[1][0] }] : []),
    ...(sortedByQuestions[0] ? [{ icon: '❓', title: 'Most Curious', fact: `${sortedByQuestions[0][0]} asked ${sortedByQuestions[0][1]} questions`, person: sortedByQuestions[0][0] }] : []),
    ...(sortedByQuestions[1] ? [{ icon: '🤔', title: '2nd Most Curious', fact: `${sortedByQuestions[1][0]} asked ${sortedByQuestions[1][1]} questions`, person: sortedByQuestions[1][0] }] : []),
    ...(questionRate ? [{ icon: '❓', title: 'Highest Question Rate', fact: `${questionRate.name} asks a question in ${questionRate.rate.toFixed(1)}% of their messages`, person: questionRate.name }] : []),
    ...(sortedByExclamations[0] ? [{ icon: '❗', title: 'Most Excitable', fact: `${sortedByExclamations[0][0]} used exclamation marks in ${sortedByExclamations[0][1]} messages`, person: sortedByExclamations[0][0] }] : []),
    ...(exclamationRate ? [{ icon: '‼️', title: 'Highest Exclamation Rate', fact: `${exclamationRate.name} uses ! in ${exclamationRate.rate.toFixed(1)}% of messages — very enthusiastic`, person: exclamationRate.name }] : []),
    ...(sortedByCaps[0] && sortedByCaps[0][1] > 0 ? [{ icon: '📢', title: 'CAPS LOCK KING', fact: `${sortedByCaps[0][0]} sent ${sortedByCaps[0][1]} ALL CAPS messages`, person: sortedByCaps[0][0] }] : []),
    ...(sortedByCaps[1] && sortedByCaps[1][1] > 0 ? [{ icon: '🗣️', title: 'CAPS LOCK #2', fact: `${sortedByCaps[1][0]} sent ${sortedByCaps[1][1]} ALL CAPS messages`, person: sortedByCaps[1][0] }] : []),
    ...(sortedByMentions[0] ? [{ icon: '📛', title: 'Most Mentioned', fact: `${sortedByMentions[0][0]} was mentioned ${sortedByMentions[0][1]} times by others`, person: sortedByMentions[0][0] }] : []),
    ...(sortedByMentions[1] ? [{ icon: '📛', title: '2nd Most Mentioned', fact: `${sortedByMentions[1][0]} was mentioned ${sortedByMentions[1][1]} times`, person: sortedByMentions[1][0] }] : []),
    { icon: '📊', title: 'Total Questions', fact: `${analytics.totalQuestions.toLocaleString()} questions were asked in total across the group` },

    // --- EMOJIS (73-84) ---
    ...(analytics.topEmojis[0] ? [{ icon: '🏆', title: 'Top Emoji', fact: `The most used emoji is ${analytics.topEmojis[0].emoji} (used ${analytics.topEmojis[0].count} times)` }] : []),
    ...(secondEmoji ? [{ icon: '🥈', title: '2nd Emoji', fact: `${secondEmoji.emoji} was used ${secondEmoji.count} times` }] : []),
    ...(thirdEmoji ? [{ icon: '🥉', title: '3rd Emoji', fact: `${thirdEmoji.emoji} was used ${thirdEmoji.count} times` }] : []),
    { icon: '😀', title: 'Total Emojis', fact: `${analytics.totalEmojis.toLocaleString()} emojis used in messages across the group` },
    ...(sortedByEmojis[0] ? [{ icon: '😜', title: 'Emoji Champion', fact: `${sortedByEmojis[0][0]} used ${sortedByEmojis[0][1]} emojis in total`, person: sortedByEmojis[0][0] }] : []),
    ...(sortedByEmojis[1] ? [{ icon: '😄', title: 'Emoji #2', fact: `${sortedByEmojis[1][0]} used ${sortedByEmojis[1][1]} emojis`, person: sortedByEmojis[1][0] }] : []),
    ...(sortedByUniqueEmojis[0] ? [{ icon: '🎭', title: 'Most Emoji Variety', fact: `${sortedByUniqueEmojis[0][0]} used ${sortedByUniqueEmojis[0][1]} different unique emojis`, person: sortedByUniqueEmojis[0][0] }] : []),
    ...(sortedByUniqueEmojis[1] ? [{ icon: '🎪', title: 'Emoji Variety #2', fact: `${sortedByUniqueEmojis[1][0]} used ${sortedByUniqueEmojis[1][1]} unique emojis`, person: sortedByUniqueEmojis[1][0] }] : []),
    ...(emojiRate ? [{ icon: '📊', title: 'Highest Emoji Rate', fact: `${emojiRate.name} uses ${emojiRate.rate.toFixed(2)} emojis per message on average`, person: emojiRate.name }] : []),
    { icon: '🔢', title: 'Emoji Diversity', fact: `${analytics.topEmojis.length}+ different emojis have been used across the group` },
    ...(analytics.topEmojis[3] ? [{ icon: '4️⃣', title: '4th Emoji', fact: `${analytics.topEmojis[3].emoji} was used ${analytics.topEmojis[3].count} times` }] : []),
    ...(analytics.topEmojis[4] ? [{ icon: '5️⃣', title: '5th Emoji', fact: `${analytics.topEmojis[4].emoji} was used ${analytics.topEmojis[4].count} times` }] : []),

    // --- MEDIA & LINKS (85-95) ---
    ...(sortedByPhotos[0] && sortedByPhotos[0][1] > 0 ? [{ icon: '📸', title: 'Photographer #1', fact: `${sortedByPhotos[0][0]} shared the most photos (${sortedByPhotos[0][1]})`, person: sortedByPhotos[0][0] }] : []),
    ...(sortedByPhotos[1] && sortedByPhotos[1][1] > 0 ? [{ icon: '📷', title: 'Photographer #2', fact: `${sortedByPhotos[1][0]} shared ${sortedByPhotos[1][1]} photos`, person: sortedByPhotos[1][0] }] : []),
    ...(sortedByVideos[0] && sortedByVideos[0][1] > 0 ? [{ icon: '🎬', title: 'Video Sharer', fact: `${sortedByVideos[0][0]} shared ${sortedByVideos[0][1]} videos`, person: sortedByVideos[0][0] }] : []),
    ...(sortedByGifs[0] && sortedByGifs[0][1] > 0 ? [{ icon: '🎞️', title: 'GIF Master', fact: `${sortedByGifs[0][0]} shared ${sortedByGifs[0][1]} GIFs`, person: sortedByGifs[0][0] }] : []),
    { icon: '🖼️', title: 'Total Media', fact: `${analytics.totalPhotos} photos, ${analytics.totalVideos} videos, and ${analytics.totalGifs} GIFs shared` },
    ...(sortedByLinks[0] && sortedByLinks[0][1] > 0 ? [{ icon: '🔗', title: 'Link Sharer #1', fact: `${sortedByLinks[0][0]} shared ${sortedByLinks[0][1]} links`, person: sortedByLinks[0][0] }] : []),
    ...(sortedByLinks[1] && sortedByLinks[1][1] > 0 ? [{ icon: '🔗', title: 'Link Sharer #2', fact: `${sortedByLinks[1][0]} shared ${sortedByLinks[1][1]} links`, person: sortedByLinks[1][0] }] : []),
    ...(linkRate ? [{ icon: '📊', title: 'Highest Link Rate', fact: `${linkRate.name} shares a link in ${linkRate.rate.toFixed(1)}% of their messages`, person: linkRate.name }] : []),
    ...(analytics.topDomains[0] ? [{ icon: '🌐', title: 'Top Domain', fact: `The most shared website is ${analytics.topDomains[0].domain} (${analytics.topDomains[0].count} times)` }] : []),
    ...(secondDomain ? [{ icon: '🌐', title: '2nd Domain', fact: `${secondDomain.domain} was shared ${secondDomain.count} times` }] : []),
    ...(thirdDomain ? [{ icon: '🌐', title: '3rd Domain', fact: `${thirdDomain.domain} was shared ${thirdDomain.count} times` }] : []),

    // --- MISC FUN (96-100+) ---
    ...(analytics.totalCalls > 0 ? [{ icon: '📞', title: 'Calls', fact: `${analytics.totalCalls} calls made with ${Math.round(analytics.totalCallDuration / 60)} minutes of total call time` }] : []),
    { icon: '🔢', title: 'Unique Words', fact: `${totalUniqueWords}+ unique non-trivial words have been used in the group` },
    ...(sortedByStreak[1] ? [{ icon: '🔥', title: 'Streak #2', fact: `${sortedByStreak[1][0]} had a ${sortedByStreak[1][1]}-day messaging streak`, person: sortedByStreak[1][0] }] : []),
    ...(sortedByStreak[2] ? [{ icon: '🔥', title: 'Streak #3', fact: `${sortedByStreak[2][0]} had a ${sortedByStreak[2][1]}-day streak`, person: sortedByStreak[2][0] }] : []),
    ...(sortedByActiveDays[1] ? [{ icon: '📆', title: 'Active Days #2', fact: `${sortedByActiveDays[1][0]} was active on ${sortedByActiveDays[1][1]} days`, person: sortedByActiveDays[1][0] }] : []),
    ...(sortedByActiveDays[2] ? [{ icon: '📆', title: 'Active Days #3', fact: `${sortedByActiveDays[2][0]} was active on ${sortedByActiveDays[2][1]} days`, person: sortedByActiveDays[2][0] }] : []),
    { icon: '⏱️', title: 'Lifetime', fact: `The group has been active for ${Math.round(analytics.spanDays)} days (${(analytics.spanDays / 365).toFixed(1)} years)` },
    { icon: '📊', title: 'Messages Per Person', fact: `On average, each active member sent ${Math.round(analytics.totalMessages / analytics.activeParticipants)} messages` },
    { icon: '📊', title: 'Words Per Person', fact: `On average, each active member wrote ${Math.round(analytics.totalWords / analytics.activeParticipants).toLocaleString()} words` },
    { icon: '🎯', title: 'Participation Rate', fact: `${((analytics.activeParticipants / data.participants.length) * 100).toFixed(0)}% of invited members actually participated` },
  ];

  const validFacts = facts.filter(Boolean).slice(0, 100);

  return (
    <div className="panel">
      <h2 className="fun-facts-title">100 Fun Facts & Highlights</h2>
      <p style={{ textAlign: 'center', color: '#888', marginBottom: '1.5rem' }}>Showing {validFacts.length} facts</p>
      <div className="fun-facts-grid">
        {validFacts.map((f, i) => (
          <div key={i} className="fun-fact-card" onClick={() => f.person && onPersonClick(f.person)}>
            <div className="fun-fact-icon">{f.icon}</div>
            <div className="fun-fact-content">
              <h4>#{i + 1} — {f.title}</h4>
              <p>{f.fact}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
