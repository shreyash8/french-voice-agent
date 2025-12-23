// src/utils.js
const { Transform } = require('stream');

// Convert Twilio's mulaw to PCM16 for OpenAI
class MulawToPCM extends Transform {
  constructor() {
    super();
    this.mulawTable = this.generateMulawTable();
  }

  generateMulawTable() {
    const table = new Int16Array(256);
    for (let i = 0; i < 256; i++) {
      const mulaw = ~i;
      const t = ((mulaw & 0xf) << 3) + 0x84;
      const seg = (mulaw & 0x70) >> 4;
      table[i] = (t << seg) - 0x84;
      if (mulaw & 0x80) table[i] = -table[i];
    }
    return table;
  }

  _transform(chunk, encoding, callback) {
    const pcm = Buffer.alloc(chunk.length * 2);
    for (let i = 0; i < chunk.length; i++) {
      pcm.writeInt16LE(this.mulawTable[chunk[i]], i * 2);
    }
    this.push(pcm);
    callback();
  }
}

function logTranscript(sessionId, transcript) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    sessionId,
    timestamp,
    transcript: transcript.map(t => ({
      role: t.role,
      text: maskPersonalData(t.content)
    }))
  };
  console.log(JSON.stringify(logEntry, null, 2));
}

function maskPersonalData(text) {
  return text
    .replace(/\b\d{2}\/\d{2}\/\d{4}\b/g, 'XX/XX/XXXX')
    .replace(/\b\d{10}\b/g, 'XXXXXXXXXX');
}

module.exports = { MulawToPCM, logTranscript, maskPersonalData };
