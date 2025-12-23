const express = require('express');
const WebSocket = require('ws');
const twilio = require('twilio');
require('dotenv').config();

const RealtimeHandler = require('./realtime-handler');
const { MulawToPCM } = require('./utils');
const { openaiPcm16kToTwilioMulaw8k } = require('./audio-convert');

const app = express();
app.use(express.urlencoded({ extended: false }));

// Store active sessions
const sessions = new Map();

// Twilio webhook for incoming calls
app.post('/voice', (req, res) => {
  const clientName = req.query.client || 'amazon_business';
  const twiml = new twilio.twiml.VoiceResponse();
  const connect = twiml.connect();
  connect.stream({
    url: `wss://${req.headers.host}/media?client=${clientName}`
  });
  res.type('text/xml');
  res.send(twiml.toString());
});

// WebSocket server for Twilio Media Streams
const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', async (ws, req) => {
  const clientName = new URL(req.url, 'http://localhost').searchParams.get('client') || 'amazon_business';
  console.log(`New call connected for client: ${clientName}`);
  const sessionId = Date.now().toString();
  const realtimeHandler = new RealtimeHandler(clientName);
  let streamSid;
  const mulawToPCM = new MulawToPCM();
  let audioSent = false;
  try {
    await realtimeHandler.connect();
    sessions.set(sessionId, { ws, realtimeHandler, startTime: Date.now() });

    ws.on('message', (message) => {
      const event = JSON.parse(message);
      switch (event.event) {
        case 'start':
          streamSid = event.streamSid;
          console.log('Stream started:', streamSid);
          break;
        case 'media':
          // Twilio sends mulaw audio, convert to PCM16
          const mulawBuffer = Buffer.from(event.media.payload, 'base64');
          mulawToPCM.write(mulawBuffer);
          break;
        case 'stop':
          console.log('Stream ended');
          if (audioSent && typeof realtimeHandler.commitAudio === 'function') {
            realtimeHandler.commitAudio();
          }
          realtimeHandler.close();
          sessions.delete(sessionId);
          break;
      }
    });

    mulawToPCM.on('data', (pcmChunk) => {
      audioSent = true;
      console.log('PCM chunk size sent to OpenAI:', pcmChunk.length);
      realtimeHandler.sendAudio(pcmChunk);
    });

    realtimeHandler.onAudioDelta((base64Audio) => {
      // Convert OpenAI PCM16 16kHz to μ-law 8kHz for Twilio
      const mulawBase64 = openaiPcm16kToTwilioMulaw8k(base64Audio);
      ws.send(JSON.stringify({
        event: 'media',
        streamSid,
        media: { payload: mulawBase64 }
      }));
    });
  } catch (error) {
    console.error('Failed to connect Realtime API:', error);
    ws.close();
  }
});

// Upgrade HTTP to WebSocket
const server = app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
  console.log(`Twilio webhook: ${process.env.NGROK_URL}/voice`);
});

server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});
