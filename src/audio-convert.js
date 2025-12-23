// src/audio-convert.js
const mulaw = require('mulaw-js');
const pcmUtil = require('pcm-util');
const pcmConvert = require('pcm-convert');

// Simple linear resampler: downsample 16kHz PCM16 to 8kHz PCM16
function downsample16kTo8k(pcm16Buffer) {
  // Interpret as 16-bit signed little-endian
  const samples16k = new Int16Array(pcm16Buffer.buffer, pcm16Buffer.byteOffset, pcm16Buffer.length / 2);
  const samples8k = new Int16Array(Math.floor(samples16k.length / 2));
  for (let i = 0; i < samples8k.length; i++) {
    samples8k[i] = samples16k[i * 2]; // Simple decimation (drop every other sample)
  }
  return Buffer.from(samples8k.buffer);
}

function pcm16ToMulaw(pcm16Buffer) {
  // Convert PCM16 (8kHz) to μ-law
  return Buffer.from(mulaw.encode(pcm16Buffer));
}

function openaiPcm16kToTwilioMulaw8k(base64Pcm16k) {
  // 1. Decode base64 PCM16 16kHz
  const pcm16k = Buffer.from(base64Pcm16k, 'base64');
  // 2. Downsample to 8kHz
  const pcm8k = downsample16kTo8k(pcm16k);
  // 3. Convert to μ-law
  const mulaw8k = pcm16ToMulaw(pcm8k);
  // 4. Encode to base64 for Twilio
  return mulaw8k.toString('base64');
}

module.exports = { openaiPcm16kToTwilioMulaw8k };
