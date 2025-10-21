
// ==========================================
// src/scripts/stats.ts
// View bot statistics
// ==========================================
import * as path from 'path';
import * as fs from 'fs';

import { botState as state } from '../index';
function getStats(): void {
  const logPath = path.join(__dirname, '../../engagement-log.json');

  if (!fs.existsSync(logPath)) {
    console.log('No activity logged yet.');
    return;
  }

  const log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
  const interactions = log.interactions || [];
  const apiUsage = log.apiUsage || {};

  const today = new Date().toDateString();
  const todayInteractions = interactions.filter((i: any) =>
    new Date(i.timestamp).toDateString() === today
  );

  const replies = interactions.filter((i: any) => i.type === 'reply');
  const valuePosts = interactions.filter((i: any) => i.type === 'value_post');

  console.log('\n📊 TAL3NT Bot Statistics\n');
  console.log('='.repeat(50));
  console.log(`Total Interactions: ${interactions.length}`);
  console.log(`  - Replies: ${replies.length}`);
  console.log(`  - Value Posts: ${valuePosts.length}`);
  console.log(`\nToday's Activity: ${todayInteractions.length} interactions`);
  console.log(`\nPending Opportunities: ${log.opportunities?.length || 0}`);
  console.log('='.repeat(50));

  console.log('\n📈 API Usage (Monthly):');
  console.log(`Month: ${apiUsage.month || 'N/A'}`);
  console.log(`Searches Used: ${apiUsage.searchesUsed || 0}/100`);
  console.log(`Searches Remaining: ${apiUsage.searchesRemaining || 100}`);
  console.log(`Last Reset: ${apiUsage.lastReset ? new Date(apiUsage.lastReset).toLocaleString() : 'N/A'}`);

  if (interactions.length > 0) {
    const lastInteraction = interactions[interactions.length - 1];
    console.log('\n⏱️  Last Activity:');
    console.log(`Time: ${new Date(lastInteraction.timestamp).toLocaleString()}`);
    console.log(`Type: ${lastInteraction.type}`);
  }

  // Calculate efficiency
  const daysInMonth = new Date().getDate();
  const searchesPerDay = daysInMonth > 0 ? (apiUsage.searchesUsed / daysInMonth).toFixed(2) : 0;
  console.log(`\n📊 Efficiency: ${searchesPerDay} searches/day average`);

  console.log('\n');
}

if (require.main === module) {
  getStats();
}

export { getStats };