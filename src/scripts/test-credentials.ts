// ==========================================
// src/scripts/test-credentials.ts
// Test Twitter API credentials
// ==========================================

import * as dotenv from 'dotenv';
import { TwitterApi } from 'twitter-api-v2';

dotenv.config();

async function testCredentials(): Promise<void> {
  try {
    console.log('🔍 Testing Twitter API credentials...\n');

    if (!process.env.TWITTER_API_KEY) {
      throw new Error('TWITTER_API_KEY not found in .env');
    }

    const client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET!,
      accessToken: process.env.TWITTER_ACCESS_TOKEN!,
      accessSecret: process.env.TWITTER_ACCESS_SECRET!,
    });

    const rwClient = client.readWrite;

    // Test read access
    const user = await rwClient.v2.me();
    console.log('✅ Credentials valid!');
    console.log(`   Account: @${user.data.username}`);
    console.log(`   Name: ${user.data.name}`);
    console.log(`   ID: ${user.data.id}`);

    console.log('\n✅ All checks passed! Bot is ready to run.\n');
  } catch (error: any) {
    console.error('❌ Error testing credentials:');
    console.error(error.message);
    console.log('\n💡 Tips:');
    console.log('   1. Check your .env file has correct values');
    console.log('   2. Ensure API keys have Read + Write permissions');
    console.log('   3. Try regenerating your access tokens\n');
  }
}

if (require.main === module) {
  testCredentials();
}

export { testCredentials };