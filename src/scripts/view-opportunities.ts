// src/scripts/view-opportunities.ts
// View current opportunities found by the bot

import * as fs from 'fs';
import * as path from 'path';

interface EngagementLog {
  opportunities: Array<{
    tweetId: string;
    text: string;
    analysis: {
      relevance: number;
      type: string | null;
      keywords: string[];
    };
    createdAt: string;
    url: string;
  }>;
}

function viewOpportunities(): void {
  const logPath = path.join(__dirname, '../../engagement-log.json');

  if (!fs.existsSync(logPath)) {
    console.log('No opportunities logged yet. Run the bot first!');
    process.exit(0);
  }

  const log: EngagementLog = JSON.parse(fs.readFileSync(logPath, 'utf8'));
  const opportunities = log.opportunities || [];

  if (opportunities.length === 0) {
    console.log('No opportunities found. The bot will check again soon.');
    process.exit(0);
  }

  console.log(`\n🎯 Found ${opportunities.length} Opportunities\n`);
  console.log('='.repeat(80));

  opportunities.forEach((opp, idx) => {
    console.log(`\n${idx + 1}. Relevance Score: ${opp.analysis.relevance}`);
    console.log(`   Type: ${opp.analysis.type || 'general'}`);
    console.log(`   Keywords: ${opp.analysis.keywords.join(', ') || 'none'}`);
    console.log(`   Created: ${new Date(opp.createdAt).toLocaleString()}`);
    console.log(`   Tweet: ${opp.text.substring(0, 200)}${opp.text.length > 200 ? '...' : ''}`);
    console.log(`   URL: ${opp.url}`);
    console.log(`   Tweet ID: ${opp.tweetId}`);
    console.log('-'.repeat(80));
  });

  console.log(`\n💡 To engage with a tweet, use: npm run engage`);
  console.log('   Then follow the prompts\n');
}

if (require.main === module) {
  viewOpportunities();
}

export { viewOpportunities };