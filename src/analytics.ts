import { ChatData } from './types';

const emojiRegex = /(?:\p{Emoji_Presentation}|\p{Emoji}️)/gu;

const SYSTEM_MESSAGE_PATTERNS = [
  /reacted .+ to your message/,
  /added .+ to the group/,
  /removed .+ from the group/,
  /left the group/,
  /joined the group/,
  /named the group/,
  /set the emoji to/,
  /changed the group photo/,
  /set (?:the|your|his own|her own|their own) nickname/,
  /created (?:a poll|the group)/,
  /^You are now connected on Messenger/,
  /^Say hi to your new Facebook friend/,
  /sent an attachment\.?$/,
  /liked a message$/,
  /^Liked a message$/,
  /sent a doodle/,
  /^This poll is no longer available/,
  /is no longer available\.?$/,
  /Update your app to view/,
  /^You can now message and call each other/,
  /^.+ is now an admin\.?$/,
  /^.+ pinned a message/,
  /^.+ started a video chat/,
  /^.+ ended the video chat/,
  /^.+ started sharing video/,
];

export function isSystemMessage(content: string | undefined): boolean {
  if (!content) return false;
  return SYSTEM_MESSAGE_PATTERNS.some(pattern => pattern.test(content));
}

export function extractEmojis(text: string): string[] {
  return text.match(emojiRegex) || [];
}

export function getWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

export function getHour(timestamp: number): number {
  return new Date(timestamp).getHours();
}

export function getDay(timestamp: number): number {
  return new Date(timestamp).getDay();
}

export function getMonthKey(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getWeekKey(timestamp: number): string {
  const d = new Date(timestamp);
  const startOfYear = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function getDayKey(timestamp: number): string {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface ComputedAnalytics {
  totalMessages: number;
  totalWords: number;
  totalChars: number;
  totalReactions: number;
  totalPhotos: number;
  totalVideos: number;
  totalLinks: number;
  totalGifs: number;
  totalCalls: number;
  totalCallDuration: number;
  totalQuestions: number;
  totalEmojis: number;
  uniqueParticipants: number;
  activeParticipants: number;
  firstMessageDate: Date;
  lastMessageDate: Date;
  spanDays: number;
  avgMessagesPerDay: number;
  avgWordsPerMessage: number;
  peakHour: number;
  peakDay: number;
  longestMessage: { content: string; sender: string; length: number };
  mostReactedMessage: { content: string; sender: string; reactions: number; timestamp: number };

  // Per-person stats
  personMessages: Map<string, number>;
  personWords: Map<string, number>;
  personChars: Map<string, number>;
  personAvgWordLength: Map<string, number>;
  personAvgMessageLength: Map<string, number>;
  personReactionsReceived: Map<string, number>;
  personReactionsSent: Map<string, number>;
  personPhotos: Map<string, number>;
  personVideos: Map<string, number>;
  personLinks: Map<string, number>;
  personGifs: Map<string, number>;
  personCalls: Map<string, number>;
  personCallDuration: Map<string, number>;
  personQuestions: Map<string, number>;
  personExclamations: Map<string, number>;
  personEmojis: Map<string, number>;
  personUniqueEmojis: Map<string, number>;
  personFirstMessage: Map<string, number>;
  personLastMessage: Map<string, number>;
  personActiveDays: Map<string, number>;
  personLongestMessage: Map<string, number>;
  personAvgResponseTime: Map<string, number>;
  personConversationStarters: Map<string, number>;
  personLateNight: Map<string, number>;
  personEarlyMorning: Map<string, number>;
  personWeekend: Map<string, number>;
  personUppercase: Map<string, number>;

  // Distributions
  hourlyDistribution: number[];
  dailyDistribution: number[];
  monthlyTimeline: { month: string; count: number; participants: number }[];
  weeklyTimeline: { week: string; count: number }[];
  dailyTimeline: { day: string; count: number }[];

  // Per-person distributions
  personHourly: Map<string, number[]>;
  personDaily: Map<string, number[]>;
  personMonthly: Map<string, Map<string, number>>;
  personDailyTimeline: Map<string, Map<string, number>>;

  // Reaction analytics
  reactionCounts: Map<string, number>;
  reactionGivers: Map<string, Map<string, number>>;
  reactionReceivers: Map<string, Map<string, number>>;
  reactionPairs: Map<string, number>;

  // Word analytics
  topWords: { word: string; count: number }[];
  topBigrams: { bigram: string; count: number }[];
  personTopWords: Map<string, { word: string; count: number }[]>;

  // Emoji analytics
  topEmojis: { emoji: string; count: number }[];
  personTopEmojis: Map<string, { emoji: string; count: number }[]>;

  // Conversation patterns
  conversationStarters: Map<string, number>;
  conversationEnders: Map<string, number>;
  avgResponseTimes: Map<string, number>;
  longestConversationGap: { start: number; end: number; durationHours: number };
  busiestDay: { day: string; count: number };

  // Link analytics
  topDomains: { domain: string; count: number }[];
  personDomains: Map<string, Map<string, number>>;

  // Activity streaks
  personStreaks: Map<string, number>;
  overallStreak: number;

  // Message type distribution per person
  personTextOnly: Map<string, number>;
  personMediaMessages: Map<string, number>;

  // Vocabulary diversity
  personVocabDiversity: Map<string, number>;

  // Sentiment (basic - caps, exclamations, questions)
  personSentiment: Map<string, { positive: number; questions: number; exclamations: number; caps: number }>;

  // Mention/reply patterns
  mentionCounts: Map<string, number>;

  // Time between messages per person
  personMedianGap: Map<string, number>;

  // Messages per hour of day per day of week (heatmap data)
  heatmapData: number[][];

  // Ghost members (joined but never messaged)
  ghostMembers: string[];

  // Most active consecutive hours
  peakWindow: { startHour: number; count: number };
}

export function computeAnalytics(data: ChatData): ComputedAnalytics {
  const messages = [...data.messages].sort((a, b) => a.timestamp_ms - b.timestamp_ms);
  const participants = data.participants;

  // Initialize maps
  const personMessages = new Map<string, number>();
  const personWords = new Map<string, number>();
  const personChars = new Map<string, number>();
  const personWordLengths = new Map<string, number[]>();
  const personReactionsReceived = new Map<string, number>();
  const personReactionsSent = new Map<string, number>();
  const personPhotos = new Map<string, number>();
  const personVideos = new Map<string, number>();
  const personLinks = new Map<string, number>();
  const personGifs = new Map<string, number>();
  const personCalls = new Map<string, number>();
  const personCallDuration = new Map<string, number>();
  const personQuestions = new Map<string, number>();
  const personExclamations = new Map<string, number>();
  const personEmojis = new Map<string, number>();
  const personUniqueEmojisSet = new Map<string, Set<string>>();
  const personFirstMessage = new Map<string, number>();
  const personLastMessage = new Map<string, number>();
  const personDays = new Map<string, Set<string>>();
  const personLongestMessage = new Map<string, number>();
  const personHourly = new Map<string, number[]>();
  const personDaily = new Map<string, number[]>();
  const personMonthly = new Map<string, Map<string, number>>();
  const personDailyTimeline = new Map<string, Map<string, number>>();
  const personResponseTimes = new Map<string, number[]>();
  const conversationStarters = new Map<string, number>();
  const conversationEnders = new Map<string, number>();
  const personLateNight = new Map<string, number>();
  const personEarlyMorning = new Map<string, number>();
  const personWeekend = new Map<string, number>();
  const personUppercase = new Map<string, number>();
  const personTextOnly = new Map<string, number>();
  const personMediaMessages = new Map<string, number>();
  const personVocabSets = new Map<string, Set<string>>();
  const personStreaks = new Map<string, number>();
  const personCurrentStreak = new Map<string, number>();
  const personLastDay = new Map<string, string>();

  const reactionCounts = new Map<string, number>();
  const reactionGivers = new Map<string, Map<string, number>>();
  const reactionReceivers = new Map<string, Map<string, number>>();
  const reactionPairs = new Map<string, number>();

  const wordCounts = new Map<string, number>();
  const bigramCounts = new Map<string, number>();
  const personWordCounts = new Map<string, Map<string, number>>();
  const emojiCounts = new Map<string, number>();
  const personEmojiCounts = new Map<string, Map<string, number>>();
  const domainCounts = new Map<string, number>();
  const personDomains = new Map<string, Map<string, number>>();
  const mentionCounts = new Map<string, number>();

  const hourlyDistribution = new Array(24).fill(0);
  const dailyDistribution = new Array(7).fill(0);
  const heatmapData: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0));
  const monthlyMap = new Map<string, { count: number; participants: Set<string> }>();
  const weeklyMap = new Map<string, number>();
  const dailyMap = new Map<string, number>();

  let totalWords = 0;
  let totalChars = 0;
  let totalReactions = 0;
  let totalPhotos = 0;
  let totalVideos = 0;
  let totalLinks = 0;
  let totalGifs = 0;
  let totalCalls = 0;
  let totalCallDuration = 0;
  let totalQuestions = 0;
  let totalEmojis = 0;
  let longestMessage = { content: '', sender: '', length: 0 };
  let mostReactedMessage = { content: '', sender: '', reactions: 0, timestamp: 0 };

  const stopWords = new Set(['the', 'a', 'an', 'is', 'it', 'to', 'in', 'for', 'of', 'and', 'on', 'at', 'i', 'you', 'he', 'she', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'was', 'are', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'but', 'or', 'not', 'no', 'so', 'if', 'then', 'than', 'too', 'very', 'just', 'about', 'up', 'out', 'with', 'from', 'as', 'by', 'what', 'when', 'where', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some', 'such', 'only', 'same', 'also', 'into', 'over', 'after', 'before', 'between', 'under', 'again', 'there', 'here', 'am', 'been', 'being', 'get', 'got', 'me', 'him', 'them', 'us', 'who', 'which', 'these', 'those', 'like', 'dont', "don't", 'im', "i'm", 'its', "it's", "that's", 'thats', 'yeah', 'yes', 'no', 'oh', 'ok', 'okay', 'lol', 'haha']);

  const CONVERSATION_GAP = 3600000 * 4; // 4 hours gap = new conversation
  let lastMessageTime = 0;
  let lastSender = '';

  for (const msg of messages) {
    const sender = msg.sender_name;
    const hour = getHour(msg.timestamp_ms);
    const day = getDay(msg.timestamp_ms);
    const monthKey = getMonthKey(msg.timestamp_ms);
    const weekKey = getWeekKey(msg.timestamp_ms);
    const dayKey = getDayKey(msg.timestamp_ms);

    // Initialize person maps
    if (!personMessages.has(sender)) {
      personMessages.set(sender, 0);
      personWords.set(sender, 0);
      personChars.set(sender, 0);
      personWordLengths.set(sender, []);
      personReactionsReceived.set(sender, 0);
      personReactionsSent.set(sender, 0);
      personPhotos.set(sender, 0);
      personVideos.set(sender, 0);
      personLinks.set(sender, 0);
      personGifs.set(sender, 0);
      personCalls.set(sender, 0);
      personCallDuration.set(sender, 0);
      personQuestions.set(sender, 0);
      personExclamations.set(sender, 0);
      personEmojis.set(sender, 0);
      personUniqueEmojisSet.set(sender, new Set());
      personDays.set(sender, new Set());
      personLongestMessage.set(sender, 0);
      personHourly.set(sender, new Array(24).fill(0));
      personDaily.set(sender, new Array(7).fill(0));
      personMonthly.set(sender, new Map());
      personDailyTimeline.set(sender, new Map());
      personResponseTimes.set(sender, []);
      conversationStarters.set(sender, 0);
      conversationEnders.set(sender, 0);
      personLateNight.set(sender, 0);
      personEarlyMorning.set(sender, 0);
      personWeekend.set(sender, 0);
      personUppercase.set(sender, 0);
      personTextOnly.set(sender, 0);
      personMediaMessages.set(sender, 0);
      personVocabSets.set(sender, new Set());
      personWordCounts.set(sender, new Map());
      personEmojiCounts.set(sender, new Map());
      personDomains.set(sender, new Map());
      personStreaks.set(sender, 0);
      personCurrentStreak.set(sender, 0);
      personLastDay.set(sender, '');
    }

    personMessages.set(sender, personMessages.get(sender)! + 1);
    hourlyDistribution[hour]++;
    dailyDistribution[day]++;
    heatmapData[day][hour]++;

    personHourly.get(sender)![hour]++;
    personDaily.get(sender)![day]++;

    const pm = personMonthly.get(sender)!;
    pm.set(monthKey, (pm.get(monthKey) || 0) + 1);

    const pdt = personDailyTimeline.get(sender)!;
    pdt.set(dayKey, (pdt.get(dayKey) || 0) + 1);

    if (!monthlyMap.has(monthKey)) monthlyMap.set(monthKey, { count: 0, participants: new Set() });
    monthlyMap.get(monthKey)!.count++;
    monthlyMap.get(monthKey)!.participants.add(sender);

    weeklyMap.set(weekKey, (weeklyMap.get(weekKey) || 0) + 1);
    dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + 1);

    personDays.get(sender)!.add(dayKey);

    if (!personFirstMessage.has(sender) || msg.timestamp_ms < personFirstMessage.get(sender)!) {
      personFirstMessage.set(sender, msg.timestamp_ms);
    }
    if (!personLastMessage.has(sender) || msg.timestamp_ms > personLastMessage.get(sender)!) {
      personLastMessage.set(sender, msg.timestamp_ms);
    }

    // Streaks
    if (personLastDay.get(sender) !== dayKey) {
      const lastDay = personLastDay.get(sender)!;
      if (lastDay) {
        const diff = (new Date(dayKey).getTime() - new Date(lastDay).getTime()) / 86400000;
        if (diff === 1) {
          personCurrentStreak.set(sender, personCurrentStreak.get(sender)! + 1);
        } else {
          personStreaks.set(sender, Math.max(personStreaks.get(sender)!, personCurrentStreak.get(sender)!));
          personCurrentStreak.set(sender, 1);
        }
      } else {
        personCurrentStreak.set(sender, 1);
      }
      personLastDay.set(sender, dayKey);
    }

    // Late night / early morning / weekend
    if (hour >= 0 && hour < 5) personLateNight.set(sender, personLateNight.get(sender)! + 1);
    if (hour >= 5 && hour < 8) personEarlyMorning.set(sender, personEarlyMorning.get(sender)! + 1);
    if (day === 0 || day === 6) personWeekend.set(sender, personWeekend.get(sender)! + 1);

    // Conversation starters/enders
    if (msg.timestamp_ms - lastMessageTime > CONVERSATION_GAP) {
      conversationStarters.set(sender, conversationStarters.get(sender)! + 1);
      if (lastSender && lastMessageTime > 0) {
        conversationEnders.set(lastSender, (conversationEnders.get(lastSender) || 0) + 1);
      }
    }

    // Response time
    if (lastSender && lastSender !== sender && msg.timestamp_ms - lastMessageTime < CONVERSATION_GAP) {
      personResponseTimes.get(sender)!.push(msg.timestamp_ms - lastMessageTime);
    }

    // Content analysis - skip Instagram system messages
    const isSystem = isSystemMessage(msg.content);
    if (msg.content && !isSystem) {
      const words = getWordCount(msg.content);
      const chars = msg.content.length;
      totalWords += words;
      totalChars += chars;
      personWords.set(sender, personWords.get(sender)! + words);
      personChars.set(sender, personChars.get(sender)! + chars);

      if (chars > longestMessage.length) {
        longestMessage = { content: msg.content, sender, length: chars };
      }
      if (chars > personLongestMessage.get(sender)!) {
        personLongestMessage.set(sender, chars);
      }

      // Questions and exclamations
      if (msg.content.includes('?')) {
        totalQuestions++;
        personQuestions.set(sender, personQuestions.get(sender)! + 1);
      }
      if (msg.content.includes('!')) {
        personExclamations.set(sender, personExclamations.get(sender)! + 1);
      }

      // Uppercase detection
      const upperRatio = msg.content.replace(/[^a-zA-Z]/g, '').length > 0
        ? (msg.content.replace(/[^A-Z]/g, '').length / msg.content.replace(/[^a-zA-Z]/g, '').length)
        : 0;
      if (upperRatio > 0.7 && msg.content.length > 5) {
        personUppercase.set(sender, personUppercase.get(sender)! + 1);
      }

      // Word analysis
      const wordList = msg.content.toLowerCase().replace(/[^\w\s']/g, '').split(/\s+/).filter(w => w.length > 2);
      for (const word of wordList) {
        if (!stopWords.has(word)) {
          wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
          const pwc = personWordCounts.get(sender)!;
          pwc.set(word, (pwc.get(word) || 0) + 1);
          personVocabSets.get(sender)!.add(word);
        }
        personWordLengths.get(sender)!.push(word.length);
      }

      // Bigrams
      for (let i = 0; i < wordList.length - 1; i++) {
        if (!stopWords.has(wordList[i]) || !stopWords.has(wordList[i + 1])) {
          const bigram = `${wordList[i]} ${wordList[i + 1]}`;
          bigramCounts.set(bigram, (bigramCounts.get(bigram) || 0) + 1);
        }
      }

      // Emojis
      const emojis = extractEmojis(msg.content);
      totalEmojis += emojis.length;
      personEmojis.set(sender, personEmojis.get(sender)! + emojis.length);
      for (const emoji of emojis) {
        personUniqueEmojisSet.get(sender)!.add(emoji);
        emojiCounts.set(emoji, (emojiCounts.get(emoji) || 0) + 1);
        const pec = personEmojiCounts.get(sender)!;
        pec.set(emoji, (pec.get(emoji) || 0) + 1);
      }

      // Link/domain analysis
      const urlRegex = /https?:\/\/([^\s/]+)/g;
      let match;
      while ((match = urlRegex.exec(msg.content)) !== null) {
        totalLinks++;
        personLinks.set(sender, personLinks.get(sender)! + 1);
        const domain = match[1].replace('www.', '');
        domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
        const pd = personDomains.get(sender)!;
        pd.set(domain, (pd.get(domain) || 0) + 1);
      }

      // Mentions
      for (const p of participants) {
        if (msg.content.toLowerCase().includes(p.toLowerCase()) && p !== sender) {
          mentionCounts.set(p, (mentionCounts.get(p) || 0) + 1);
        }
      }
    }

    // Media
    const hasMedia = !!(msg.photos || msg.videos || msg.audio_files || msg.gifs);
    if (hasMedia) {
      personMediaMessages.set(sender, personMediaMessages.get(sender)! + 1);
    } else if (msg.content && !isSystem) {
      personTextOnly.set(sender, personTextOnly.get(sender)! + 1);
    }

    if (msg.photos) {
      totalPhotos += msg.photos.length;
      personPhotos.set(sender, personPhotos.get(sender)! + msg.photos.length);
    }
    if (msg.videos) {
      totalVideos += msg.videos.length;
      personVideos.set(sender, personVideos.get(sender)! + msg.videos.length);
    }
    if (msg.gifs) {
      totalGifs += msg.gifs.length;
      personGifs.set(sender, personGifs.get(sender)! + msg.gifs.length);
    }
    if (msg.call_duration !== undefined) {
      totalCalls++;
      totalCallDuration += msg.call_duration;
      personCalls.set(sender, personCalls.get(sender)! + 1);
      personCallDuration.set(sender, personCallDuration.get(sender)! + msg.call_duration);
    }

    // Reactions
    if (msg.reactions) {
      totalReactions += msg.reactions.length;
      personReactionsReceived.set(sender, personReactionsReceived.get(sender)! + msg.reactions.length);

      if (msg.reactions.length > mostReactedMessage.reactions) {
        mostReactedMessage = {
          content: msg.content || '[media]',
          sender,
          reactions: msg.reactions.length,
          timestamp: msg.timestamp_ms
        };
      }

      for (const r of msg.reactions) {
        reactionCounts.set(r.reaction, (reactionCounts.get(r.reaction) || 0) + 1);

        if (!personReactionsSent.has(r.actor)) personReactionsSent.set(r.actor, 0);
        personReactionsSent.set(r.actor, personReactionsSent.get(r.actor)! + 1);

        if (!reactionGivers.has(r.actor)) reactionGivers.set(r.actor, new Map());
        const rg = reactionGivers.get(r.actor)!;
        rg.set(r.reaction, (rg.get(r.reaction) || 0) + 1);

        if (!reactionReceivers.has(sender)) reactionReceivers.set(sender, new Map());
        const rr = reactionReceivers.get(sender)!;
        rr.set(r.reaction, (rr.get(r.reaction) || 0) + 1);

        const pairKey = `${r.actor} → ${sender}`;
        reactionPairs.set(pairKey, (reactionPairs.get(pairKey) || 0) + 1);
      }
    }

    lastMessageTime = msg.timestamp_ms;
    lastSender = sender;
  }

  // Finalize streaks
  for (const [sender] of personStreaks) {
    personStreaks.set(sender, Math.max(personStreaks.get(sender)!, personCurrentStreak.get(sender)!));
  }

  // Overall streak
  const allDays = Array.from(dailyMap.keys()).sort();
  let overallStreak = 1;
  let currentStreak = 1;
  for (let i = 1; i < allDays.length; i++) {
    const diff = (new Date(allDays[i]).getTime() - new Date(allDays[i - 1]).getTime()) / 86400000;
    if (diff === 1) {
      currentStreak++;
      overallStreak = Math.max(overallStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  // Compute derived stats
  const personAvgWordLength = new Map<string, number>();
  const personAvgMessageLength = new Map<string, number>();
  const personUniqueEmojis = new Map<string, number>();
  const avgResponseTimes = new Map<string, number>();
  const personVocabDiversity = new Map<string, number>();
  const personMedianGap = new Map<string, number>();
  const personSentiment = new Map<string, { positive: number; questions: number; exclamations: number; caps: number }>();

  for (const [sender] of personMessages) {
    const msgCount = personMessages.get(sender)!;
    const wLengths = personWordLengths.get(sender)!;
    personAvgWordLength.set(sender, wLengths.length > 0 ? wLengths.reduce((a, b) => a + b, 0) / wLengths.length : 0);
    personAvgMessageLength.set(sender, msgCount > 0 ? personWords.get(sender)! / msgCount : 0);
    personUniqueEmojis.set(sender, personUniqueEmojisSet.get(sender)!.size);

    const rt = personResponseTimes.get(sender)!;
    if (rt.length > 0) {
      avgResponseTimes.set(sender, rt.reduce((a, b) => a + b, 0) / rt.length);
      const sorted = [...rt].sort((a, b) => a - b);
      personMedianGap.set(sender, sorted[Math.floor(sorted.length / 2)]);
    }

    const vocabSize = personVocabSets.get(sender)!.size;
    const totalW = personWords.get(sender)!;
    personVocabDiversity.set(sender, totalW > 0 ? vocabSize / Math.sqrt(totalW) : 0);

    personSentiment.set(sender, {
      positive: personEmojis.get(sender)! + personExclamations.get(sender)!,
      questions: personQuestions.get(sender)!,
      exclamations: personExclamations.get(sender)!,
      caps: personUppercase.get(sender)!
    });
  }

  // Top words
  const topWords = Array.from(wordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 100)
    .map(([word, count]) => ({ word, count }));

  const topBigrams = Array.from(bigramCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([bigram, count]) => ({ bigram, count }));

  const topEmojis = Array.from(emojiCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([emoji, count]) => ({ emoji, count }));

  const personTopWords = new Map<string, { word: string; count: number }[]>();
  const personTopEmojis = new Map<string, { emoji: string; count: number }[]>();
  for (const [sender, wc] of personWordCounts) {
    personTopWords.set(sender, Array.from(wc.entries()).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([word, count]) => ({ word, count })));
  }
  for (const [sender, ec] of personEmojiCounts) {
    personTopEmojis.set(sender, Array.from(ec.entries()).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([emoji, count]) => ({ emoji, count })));
  }

  // Top domains
  const topDomains = Array.from(domainCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([domain, count]) => ({ domain, count }));

  // Monthly timeline
  const monthlyTimeline = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, data]) => ({ month, count: data.count, participants: data.participants.size }));

  const weeklyTimeline = Array.from(weeklyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([week, count]) => ({ week, count }));

  const dailyTimeline = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, count]) => ({ day, count }));

  // Find longest gap
  let longestGap = { start: 0, end: 0, durationHours: 0 };
  for (let i = 1; i < messages.length; i++) {
    const gap = messages[i].timestamp_ms - messages[i - 1].timestamp_ms;
    if (gap > longestGap.durationHours * 3600000) {
      longestGap = { start: messages[i - 1].timestamp_ms, end: messages[i].timestamp_ms, durationHours: gap / 3600000 };
    }
  }

  // Busiest day
  const busiestDay = dailyTimeline.reduce((max, d) => d.count > max.count ? d : max, { day: '', count: 0 });

  // Peak hour window (3-hour window)
  let peakWindow = { startHour: 0, count: 0 };
  for (let i = 0; i < 24; i++) {
    const count = hourlyDistribution[i] + hourlyDistribution[(i + 1) % 24] + hourlyDistribution[(i + 2) % 24];
    if (count > peakWindow.count) {
      peakWindow = { startHour: i, count };
    }
  }

  // Ghost members
  const activeSenders = new Set(messages.map(m => m.sender_name));
  const ghostMembers = participants.filter(p => !activeSenders.has(p));

  const firstMsg = messages[0];
  const lastMsg = messages[messages.length - 1];
  const spanDays = (lastMsg.timestamp_ms - firstMsg.timestamp_ms) / 86400000;

  return {
    totalMessages: messages.length,
    totalWords,
    totalChars,
    totalReactions,
    totalPhotos,
    totalVideos,
    totalLinks,
    totalGifs,
    totalCalls,
    totalCallDuration,
    totalQuestions,
    totalEmojis,
    uniqueParticipants: participants.length,
    activeParticipants: activeSenders.size,
    firstMessageDate: new Date(firstMsg.timestamp_ms),
    lastMessageDate: new Date(lastMsg.timestamp_ms),
    spanDays,
    avgMessagesPerDay: messages.length / spanDays,
    avgWordsPerMessage: totalWords / messages.length,
    peakHour: hourlyDistribution.indexOf(Math.max(...hourlyDistribution)),
    peakDay: dailyDistribution.indexOf(Math.max(...dailyDistribution)),
    longestMessage,
    mostReactedMessage,
    personMessages,
    personWords,
    personChars,
    personAvgWordLength,
    personAvgMessageLength,
    personReactionsReceived,
    personReactionsSent,
    personPhotos,
    personVideos,
    personLinks,
    personGifs,
    personCalls,
    personCallDuration,
    personQuestions,
    personExclamations,
    personEmojis,
    personUniqueEmojis,
    personFirstMessage,
    personLastMessage,
    personActiveDays: new Map(Array.from(personDays.entries()).map(([k, v]) => [k, v.size])),
    personLongestMessage,
    personAvgResponseTime: avgResponseTimes,
    personConversationStarters: conversationStarters,
    personLateNight,
    personEarlyMorning,
    personWeekend,
    personUppercase,
    hourlyDistribution,
    dailyDistribution,
    monthlyTimeline,
    weeklyTimeline,
    dailyTimeline,
    personHourly,
    personDaily,
    personMonthly,
    personDailyTimeline,
    reactionCounts,
    reactionGivers,
    reactionReceivers,
    reactionPairs,
    topWords,
    topBigrams,
    personTopWords,
    topEmojis,
    personTopEmojis,
    conversationStarters,
    conversationEnders,
    avgResponseTimes,
    longestConversationGap: longestGap,
    busiestDay,
    topDomains,
    personDomains,
    personStreaks,
    overallStreak,
    personTextOnly,
    personMediaMessages,
    personVocabDiversity,
    personSentiment,
    mentionCounts,
    personMedianGap,
    heatmapData,
    ghostMembers,
    peakWindow,
  };
}
