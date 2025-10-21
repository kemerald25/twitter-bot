// ==========================================
// src/scripts/manual-engage.ts
// Manually engage with opportunities
// ==========================================

import * as readline from 'readline';
import { engageWithTweet, botState } from '../index';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function manualEngage(): Promise<void> {
  const opportunities = botState.getOpportunities();

  if (opportunities.length === 0) {
    console.log('No opportunities available. Run the bot first.');
    process.exit(0);
  }

  console.log('\n🎯 Available Opportunities:\n');
  opportunities.slice(0, 10).forEach((opp, idx) => {
    console.log(`${idx + 1}. [Score: ${opp.analysis.relevance}] ${opp.text.substring(0, 80)}...`);
  });

  const answer = await question('\nEnter opportunity number to engage (or 0 to exit): ');
  const choice = parseInt(answer);

  if (choice === 0 || isNaN(choice) || choice > opportunities.length) {
    console.log('Exiting...');
    rl.close();
    process.exit(0);
  }

  const selected = opportunities[choice - 1];
  console.log(`\n📝 Selected Tweet:`);
  console.log(selected.text);
  console.log(`\n🔗 URL: ${selected.url}`);
  console.log(`\n💡 Suggested response type: ${selected.analysis.type}`);

  const response = await question('\nEnter your response (or press Enter to skip): ');

  if (!response.trim()) {
    console.log('Skipped.');
    rl.close();
    process.exit(0);
  }

  console.log('\n🚀 Sending reply...');
  const success = await engageWithTweet(selected.tweetId, response);

  if (success) {
    console.log('✅ Reply sent successfully!');
  } else {
    console.log('❌ Failed to send reply. Check your credentials and rate limits.');
  }

  rl.close();
  process.exit(0);
}

if (require.main === module) {
  manualEngage();
}

export { manualEngage };