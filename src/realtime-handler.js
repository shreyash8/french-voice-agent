require('dotenv').config();
const WebSocket = require('ws');
const { buildSystemPrompt } = require('./prompts');

class RealtimeHandler {
  constructor(clientName = 'amazon_business') {
    this.clientName = clientName;
    this.ws = null;
    this.conversationHistory = [];
  }

  async connect() {
    return new Promise((resolve, reject) => {
      const url = 'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17';
      this.ws = new WebSocket(url, {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'OpenAI-Beta': 'realtime=v1'
        }
      });

      this.ws.on('open', () => {
        console.log('✓ OpenAI Realtime API connected');
        this.ws.send(JSON.stringify({
          type: 'session.update',
          session: {
            modalities: ['text', 'audio'],
            instructions: buildSystemPrompt(this.clientName),
            voice: 'alloy',
            input_audio_format: 'pcm16',
            output_audio_format: 'pcm16',
            input_audio_transcription: {
              model: 'whisper-1'
            },
            turn_detection: {
              type: 'server_vad',
              threshold: 0.5,
              prefix_padding_ms: 300,
              silence_duration_ms: 500
            }
          }
        }));
        resolve();
      });

      this.ws.on('error', reject);
      this.setupEventHandlers();
    });
  }

  setupEventHandlers() {
    this.ws.on('message', (data) => {
      const event = JSON.parse(data);
      console.log('OpenAI event:', event.type);
      switch(event.type) {
        case 'conversation.item.created':
          this.conversationHistory.push(event.item);
          break;
        case 'response.audio.delta':
          // Debug: log when audio is received from OpenAI
          if (this.audioCallback) {
            console.log('Received audio delta from OpenAI, size:', event.delta?.length);
            this.audioCallback(event.delta);
          }
          break;
        case 'response.done':
          console.log('Response completed');
          break;
        case 'error':
          console.error('OpenAI error:', event.error);
          break;
      }
    });
  }

  sendAudio(audioBuffer) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('WebSocket not connected');
      return;
    }
    this.ws.send(JSON.stringify({
      type: 'input_audio_buffer.append',
      audio: audioBuffer.toString('base64')
    }));
  }

  commitAudio() {
    this.ws.send(JSON.stringify({
      type: 'input_audio_buffer.commit'
    }));
  }

  onAudioDelta(callback) {
    this.audioCallback = callback;
  }

  getTranscript() {
    return this.conversationHistory
      .filter(item => item.type === 'message')
      .map(item => ({
        role: item.role,
        content: item.content?.[0]?.transcript || item.content?.[0]?.text
      }));
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

module.exports = RealtimeHandler;
