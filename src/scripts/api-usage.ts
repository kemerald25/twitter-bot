
// ==========================================
// src/scripts/api-usage.ts
// Monitor API usage throughout the month
// ==========================================
import * as path from 'path';
import * as fs from 'fs';

function showApiUsage(): void {
    const logPath = path.join(__dirname, '../../engagement-log.json');
  
    if (!fs.existsSync(logPath)) {
      console.log('No data yet. Run the bot first!');
      return;
    }
  
    const log = JSON.parse(fs.readFileSync(logPath, 'utf8'));
    const apiUsage = log.apiUsage || {};
  
    const currentDate = new Date();
    const daysInMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    ).getDate();
    const dayOfMonth = currentDate.getDate();
    const daysRemaining = daysInMonth - dayOfMonth;
  
    const searchesUsed = apiUsage.searchesUsed || 0;
    const searchesRemaining = 100 - searchesUsed;
    const optimalSearchesPerDay = daysRemaining > 0 ? (searchesRemaining / daysRemaining).toFixed(2) : 0;
  
    console.log('\n📊 API Usage Dashboard\n');
    console.log('='.repeat(50));
    console.log(`Month: ${apiUsage.month || 'N/A'}`);
    console.log(`Day: ${dayOfMonth}/${daysInMonth}`);
    console.log(`Days Remaining: ${daysRemaining}`);
    console.log('='.repeat(50));
    console.log(`\n🔍 Searches:`);
    console.log(`Used: ${searchesUsed}/100 (${((searchesUsed/100)*100).toFixed(1)}%)`);
    console.log(`Remaining: ${searchesRemaining}`);
    console.log(`\n📈 Pace:`);
    console.log(`Average: ${(searchesUsed/dayOfMonth).toFixed(2)} searches/day`);
    console.log(`Optimal for rest of month: ${optimalSearchesPerDay} searches/day`);
    
    // Progress bar
    const progress = Math.floor((searchesUsed / 100) * 50);
    const progressBar = '█'.repeat(progress) + '░'.repeat(50 - progress);
    console.log(`\n[${progressBar}] ${searchesUsed}/100`);
  
    // Status
    const expectedUsage = Math.floor((100 * dayOfMonth) / daysInMonth);
    if (searchesUsed < expectedUsage - 5) {
      console.log('\n✅ Status: Under budget (good!)');
    } else if (searchesUsed > expectedUsage + 5) {
      console.log('\n⚠️  Status: Over budget (slow down!)');
    } else {
      console.log('\n✅ Status: On track');
    }
  
    console.log('\n');
  }
  
  if (require.main === module) {
    showApiUsage();
  }
  
  export { showApiUsage };