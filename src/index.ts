// src/bot.ts
// TAL3NT Twitter Monitoring & Engagement Bot (TypeScript)
// Optimized for 100 API calls per month

import { TwitterApi, TweetV2, TweetSearchRecentV2Paginator } from 'twitter-api-v2';
import * as cron from 'node-cron';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

// Types
interface TweetAnalysis {
  relevance: number;
  type: 'lookingForWork' | 'hiringTalent' | 'platformComplaints' | 'general' | null;
  keywords: string[];
}

interface Opportunity {
  tweetId: string;
  text: string;
  authorId: string;
  createdAt: string;
  keyword: string;
  analysis: TweetAnalysis;
  url: string;
}

interface Interaction {
  type: 'reply' | 'value_post';
  tweetId?: string;
  content: string;
  timestamp: string;
}

interface EngagementLog {
  interactions: Interaction[];
  opportunities: Opportunity[];
  apiUsage: {
    month: string;
    searchesUsed: number;
    searchesRemaining: number;
    lastReset: string;
  };
}

interface ValueContent {
  text: string;
  type: 'tip' | 'education' | 'insight' | 'market';
}

// Configuration
const CONFIG = {
  // API Usage Management (100 searches per month)
  maxMonthlySearches: 100,
  searchesPerDay: 3, // 100 / 30 days ≈ 3 per day (with buffer)

  // Keywords to monitor (using simpler, broader terms)
  // Free API has very limited search - using single high-volume keywords
  monitorKeywords: [
    // Single broad keywords work better on free tier
    ['web3'],
    ['blockchain'],
    ['solidity'],
    ['crypto'],
    ['defi'],
    ['dao'],
    ['nft'],
    ['ethereum'],
    ['smart contract'],
    ['web3 developer'],
    ['blockchain developer'],
    ['hiring web3'],
    ['web3 job'],
  ],

  // Value content to post
  valueContent: [
    {
      text: "🔍 Finding Web3 talent? Here's what to look for:\n\n✅ On-chain portfolio\n✅ Smart contract experience\n✅ Active in Web3 communities\n✅ Understanding of tokenomics\n\nThe future of hiring is transparent and verifiable. 🚀",
      type: 'tip'
    },
    {
      text: "💡 Did you know? Traditional freelance platforms take up to 20% in fees.\n\nIn Web3, we can do better. Smart contracts enable:\n• Lower fees (5%)\n• Instant payments\n• Transparent escrow\n• Verifiable work history\n\nThe future is decentralized.",
      type: 'education'
    },
    {
      text: "🌐 Why Web3 freelancers need on-chain credentials:\n\n1️⃣ Portable reputation across platforms\n2️⃣ Immutable proof of work\n3️⃣ No platform lock-in\n4️⃣ Own your professional identity\n\nYour work, your NFT, your career. 💪",
      type: 'insight'
    },
    {
      text: "🚀 The Web3 job market is booming!\n\nTop skills in demand:\n• Solidity/Rust development\n• Smart contract auditing\n• Tokenomics design\n• DeFi protocol development\n• Web3 frontend (ethers.js, web3.js)\n\nAre you building the future?",
      type: 'market'
    },
    {
      text: "💼 Web3 hiring tip: Look for developers who contribute to open source.\n\nGitHub activity shows:\n✨ Code quality\n✨ Collaboration skills\n✨ Passion for the space\n✨ Real-world experience\n\nPublic contributions = verifiable skills.",
      type: 'tip'
    },
    {
      text: "🔐 Smart contract escrow > traditional payment:\n\n• Funds locked until delivery\n• No payment disputes\n• Transparent terms\n• Automated release\n• Both parties protected\n\nThis is how Web3 fixes freelancing.",
      type: 'education'
    },
  ] as ValueContent[],

  // Response templates
  responseTemplates: {
    lookingForWork: [
      "Have you checked out decentralized job platforms? They offer lower fees and verifiable credentials. Happy to share more if you're interested!",
      "Web3 job marketplaces are changing the game for freelancers. On-chain credentials + smart contract escrow = better experience. Want to know more?",
    ],
    hiringTalent: [
      "Finding Web3 talent can be tough! Have you considered platforms that offer verifiable on-chain work history? Makes vetting much easier.",
      "The key to hiring in Web3 is verifiable credentials. Some new platforms are using NFTs as proof-of-work. Game changer for due diligence!",
    ],
    platformComplaints: [
      "Yeah, those fees are brutal. Web3 solutions are bringing them down to ~5% through smart contracts. The tech enables better economics.",
      "Payment disputes are the worst. Smart contract escrow solves this - funds locked until work approved. Some new platforms are doing this.",
    ],
  },

  maxDailyEngagements: 50,
  logFile: 'engagement-log.json',
};

// Twitter Client
const client = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY!,
  appSecret: process.env.TWITTER_API_SECRET!,
  accessToken: process.env.TWITTER_ACCESS_TOKEN!,
  accessSecret: process.env.TWITTER_ACCESS_SECRET!,
});

const rwClient = client.readWrite;

// State Management
class BotState {
  private log: EngagementLog;
  private dailyEngagements: number = 0;
  private lastResetDate: string;

  constructor() {
    this.log = this.loadLog();
    this.lastResetDate = new Date().toDateString();
    this.checkAndResetMonthlyUsage();
  }

  private loadLog(): EngagementLog {
    try {
      if (fs.existsSync(CONFIG.logFile)) {
        const data = fs.readFileSync(CONFIG.logFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading log:', error);
    }

    return {
      interactions: [],
      opportunities: [],
      apiUsage: {
        month: new Date().toISOString().slice(0, 7), // YYYY-MM
        searchesUsed: 0,
        searchesRemaining: CONFIG.maxMonthlySearches,
        lastReset: new Date().toISOString(),
      },
    };
  }

  private saveLog(): void {
    try {
      fs.writeFileSync(CONFIG.logFile, JSON.stringify(this.log, null, 2));
    } catch (error) {
      console.error('Error saving log:', error);
    }
  }

  private checkAndResetMonthlyUsage(): void {
    const currentMonth = new Date().toISOString().slice(0, 7);

    if (this.log.apiUsage.month !== currentMonth) {
      console.log('🔄 New month detected. Resetting API usage counter.');
      this.log.apiUsage = {
        month: currentMonth,
        searchesUsed: 0,
        searchesRemaining: CONFIG.maxMonthlySearches,
        lastReset: new Date().toISOString(),
      };
      this.saveLog();
    }
  }

  resetDailyCounter(): void {
    const today = new Date().toDateString();
    if (today !== this.lastResetDate) {
      this.dailyEngagements = 0;
      this.lastResetDate = today;
      console.log('✅ Daily engagement counter reset');
    }
  }

  canMakeSearch(): boolean {
    this.checkAndResetMonthlyUsage();

    const daysInMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate();

    const dayOfMonth = new Date().getDate();
    const searchesAllowedToday = Math.floor(
      (CONFIG.maxMonthlySearches * dayOfMonth) / daysInMonth
    );

    const canSearch = this.log.apiUsage.searchesUsed < searchesAllowedToday;

    if (!canSearch) {
      console.log(`⚠️  API limit reached for today. Used: ${this.log.apiUsage.searchesUsed}/${searchesAllowedToday} allowed today.`);
    }

    return canSearch;
  }

  incrementSearchCount(): void {
    this.log.apiUsage.searchesUsed++;
    this.log.apiUsage.searchesRemaining = CONFIG.maxMonthlySearches - this.log.apiUsage.searchesUsed;
    this.saveLog();
  }

  canEngage(): boolean {
    return this.dailyEngagements < CONFIG.maxDailyEngagements;
  }

  incrementEngagement(): void {
    this.dailyEngagements++;
  }

  addInteraction(interaction: Interaction): void {
    this.log.interactions.push(interaction);
    this.saveLog();
  }

  addOpportunities(opportunities: Opportunity[]): void {
    this.log.opportunities = opportunities;
    this.saveLog();
  }

  getOpportunities(): Opportunity[] {
    return this.log.opportunities;
  }

  hasEngagedWith(tweetId: string): boolean {
    return this.log.interactions.some(i => i.tweetId === tweetId);
  }

  getApiUsageStats() {
    return {
      ...this.log.apiUsage,
      dailyEngagements: this.dailyEngagements,
      maxDailyEngagements: CONFIG.maxDailyEngagements,
    };
  }
}

const botState = new BotState();

// Helper Functions
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function analyzeTweetContext(tweet: TweetV2): TweetAnalysis {
  const text = tweet.text.toLowerCase();
  const score: TweetAnalysis = {
    relevance: 0,
    type: null,
    keywords: []
  };

  // Job seeking signals
  const jobSeekingKeywords = ['looking for', 'seeking', 'available for', 'open to', 'hiring me', 'freelance'];
  if (jobSeekingKeywords.some(kw => text.includes(kw))) {
    score.type = 'lookingForWork';
    score.relevance += 3;
  }

  // Hiring signals
  const hiringKeywords = ['hiring', 'looking for developer', 'need developer', 'seeking talent', 'recruiting'];
  if (hiringKeywords.some(kw => text.includes(kw))) {
    score.type = 'hiringTalent';
    score.relevance += 4;
  }

  // Platform complaints
  const complaintKeywords = ['upwork fees', 'fiverr fees', 'platform fees', 'payment dispute', 'escrow issue'];
  if (complaintKeywords.some(kw => text.includes(kw))) {
    score.type = 'platformComplaints';
    score.relevance += 5;
  }

  // Web3 relevance boost
  const web3Keywords = ['web3', 'blockchain', 'crypto', 'dao', 'defi', 'nft', 'solidity', 'smart contract'];
  web3Keywords.forEach(kw => {
    if (text.includes(kw)) {
      score.relevance += 2;
      score.keywords.push(kw);
    }
  });

  return score;
}

// Core Functions
async function searchRelevantTweets(keywords: string[]): Promise<Opportunity[]> {
  if (!botState.canMakeSearch()) {
    return [];
  }

  try {
    // Calculate date for 2 days ago
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const startTime = twoDaysAgo.toISOString();

    // Combine keywords with OR - removed quotes for broader matching
    // Quotes made it too restrictive
    const query = `(${keywords.join(' OR ')}) -is:retweet -is:reply lang:en`;

    console.log(`🔍 Searching: ${keywords.join(', ')} (last 2 days)`);

    const tweets = await rwClient.v2.search(query, {
      max_results: 10,
      'tweet.fields': ['created_at', 'author_id', 'public_metrics'],
      start_time: startTime,
    });

    botState.incrementSearchCount();

    const opportunities: Opportunity[] = [];

    for (const tweet of tweets.data.data || []) {
      if (botState.hasEngagedWith(tweet.id)) {
        continue;
      }

      const analysis = analyzeTweetContext(tweet);

      if (analysis.relevance >= 3) {
        opportunities.push({
          tweetId: tweet.id,
          text: tweet.text,
          authorId: tweet.author_id!,
          createdAt: tweet.created_at!,
          keyword: keywords.join(', '),
          analysis: analysis,
          url: `https://twitter.com/i/web/status/${tweet.id}`
        });
      }
    }

    return opportunities;
  } catch (error: any) {
    console.error('Error searching tweets:', error.message);
    return [];
  }
}

async function monitorConversations(): Promise<void> {
  console.log('\n🔍 Starting monitoring cycle...');
  botState.resetDailyCounter();

  const apiStats = botState.getApiUsageStats();
  console.log(`📊 API Usage: ${apiStats.searchesUsed}/${CONFIG.maxMonthlySearches} this month`);
  console.log(`📅 Daily Engagements: ${apiStats.dailyEngagements}/${apiStats.maxDailyEngagements}`);

  if (!botState.canMakeSearch()) {
    console.log('⚠️  Reached search limit for today. Will try again tomorrow.');
    return;
  }

  const allOpportunities: Opportunity[] = [];

  // Rotate through keyword groups (3 searches per day max)
  const dayOfMonth = new Date().getDate();
  const keywordGroupsToSearch = CONFIG.monitorKeywords
    .slice(0, CONFIG.searchesPerDay)
    .map((_, idx) => {
      const rotationIndex = (dayOfMonth + idx) % CONFIG.monitorKeywords.length;
      return CONFIG.monitorKeywords[rotationIndex];
    });

  for (const keywordGroup of keywordGroupsToSearch) {
    if (!botState.canMakeSearch()) {
      break;
    }

    const opportunities = await searchRelevantTweets(keywordGroup);
    allOpportunities.push(...opportunities);

    // Rate limit protection
    await sleep(3000);
  }

  // Sort by relevance
  allOpportunities.sort((a, b) => b.analysis.relevance - a.analysis.relevance);

  console.log(`\n📊 Found ${allOpportunities.length} opportunities`);

  if (allOpportunities.length > 0) {
    console.log('\n🎯 Top Opportunities:');
    allOpportunities.slice(0, 10).forEach((opp, idx) => {
      console.log(`\n${idx + 1}. [Score: ${opp.analysis.relevance}] ${opp.analysis.type || 'general'}`);
      console.log(`   Tweet: ${opp.text.substring(0, 100)}...`);
      console.log(`   URL: ${opp.url}`);
    });

    botState.addOpportunities(allOpportunities.slice(0, 20));
  }

  const finalStats = botState.getApiUsageStats();
  console.log(`\n✅ Monitoring complete. API: ${finalStats.searchesUsed}/${CONFIG.maxMonthlySearches} | Engagements: ${finalStats.dailyEngagements}/${finalStats.maxDailyEngagements}`);
}

async function postValueContent(): Promise<void> {
  try {
    botState.resetDailyCounter();

    const content = CONFIG.valueContent[Math.floor(Math.random() * CONFIG.valueContent.length)];

    await rwClient.v2.tweet(content.text);

    console.log(`✅ Posted value content: ${content.type}`);

    botState.addInteraction({
      type: 'value_post',
      content: content.text,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error posting content:', error.message);
  }
}

async function engageWithTweet(tweetId: string, responseText: string): Promise<boolean> {
  try {
    if (!botState.canEngage()) {
      console.log('⚠️  Daily engagement limit reached');
      return false;
    }

    await rwClient.v2.reply(responseText, tweetId);

    botState.incrementEngagement();

    botState.addInteraction({
      type: 'reply',
      tweetId: tweetId,
      content: responseText,
      timestamp: new Date().toISOString(),
    });

    console.log(`✅ Replied to tweet ${tweetId}`);
    return true;
  } catch (error: any) {
    console.error('Error engaging with tweet:', error.message);
    return false;
  }
}

// Scheduling
function startBot(): void {
  console.log('🚀 TAL3NT Twitter Bot Started!');
  console.log(`📊 API Budget: ${CONFIG.maxMonthlySearches} searches/month (~${CONFIG.searchesPerDay}/day)`);
  console.log(`📝 Posting value content 3x daily`);
  console.log(`📊 Max daily engagements: ${CONFIG.maxDailyEngagements}\n`);

  // Monitor conversations 3 times a day (spread throughout day)
  cron.schedule('0 9 * * *', monitorConversations);  // 9 AM
  cron.schedule('0 15 * * *', monitorConversations); // 3 PM
  cron.schedule('0 21 * * *', monitorConversations); // 9 PM

  // Post value content 3 times a day
  cron.schedule('0 10 * * *', postValueContent);  // 10 AM
  cron.schedule('0 14 * * *', postValueContent);  // 2 PM
  cron.schedule('0 19 * * *', postValueContent);  // 7 PM

  // Run initial monitoring
  monitorConversations();
}

// Exports
export {
  startBot,
  monitorConversations,
  postValueContent,
  engageWithTweet,
  botState,
  CONFIG,
};

// Start bot if run directly
if (require.main === module) {
  startBot();
}