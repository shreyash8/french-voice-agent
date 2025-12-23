// src/test-presets.js
const { loadClientConfig, buildSystemPrompt } = require('./prompts');

const clients = ['amazon_business', 'dell', 'microsoft'];

console.log('Testing Client Presets\n' + '='.repeat(50));

clients.forEach(client => {
  console.log(`\n📋 ${client.toUpperCase()}`);
  const config = loadClientConfig(client);
  console.log(`   Tone: ${config.tone}`);
  console.log(`   Greeting: "${config.greeting}"`);
  console.log(`   Robot response: "${config.robot_response.substring(0, 60)}..."`);
});

console.log('\n✅ All presets loaded successfully');
