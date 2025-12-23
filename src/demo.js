#!/usr/bin/env node
const { spawn } = require('child_process');
const twilio = require('twilio');
require('dotenv').config();

async function startDemo() {
  console.log('🚀 Starting French Voice Agent Demo...\n');

  // 1. Start the server
  console.log('1️⃣  Starting Express server...');
  const server = spawn('npm', ['run', 'dev'], { stdio: 'inherit' });

  await new Promise(resolve => setTimeout(resolve, 2000));

  // 2. Start ngrok
  console.log('\n2️⃣  Starting ngrok tunnel...');
  const ngrok = spawn('ngrok', ['http', process.env.PORT || '3000'], { stdio: 'pipe' });

  await new Promise(resolve => setTimeout(resolve, 3000));

  // 3. Get ngrok URL (manual step or use ngrok API)
  console.log('\n3️⃣  Ngrok tunnel active');
  console.log('   📱 Configure Twilio webhook:');
  console.log('   → Voice: https://YOUR-NGROK-URL.ngrok.io/voice');

  // 4. Display test numbers
  console.log('\n4️⃣  Test the agent:');
  console.log(`   📞 Call: ${process.env.TWILIO_PHONE_NUMBER}`);
  console.log('\n   Test with different clients:');
  console.log('   • Amazon: Add ?client=amazon_business to webhook');
  console.log('   • Dell: Add ?client=dell to webhook');
  console.log('   • Microsoft: Add ?client=microsoft to webhook');

  console.log('\n✅ Demo ready! Press Ctrl+C to stop.\n');

  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    server.kill();
    ngrok.kill();
    process.exit();
  });
}

startDemo().catch(console.error);
