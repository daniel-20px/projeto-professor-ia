import { KokoroTTS } from 'kokoro-js';

let ttsPromise = null;

export const iniciarKokoro = () => {
  if (!ttsPromise) {
    
    const device = typeof navigator !== 'undefined' && navigator.gpu ? 'webgpu' : 'wasm';

    ttsPromise = KokoroTTS.from_pretrained(
      'onnx-community/Kokoro-82M-v1.0-ONNX',
      {
        dtype: device === 'webgpu' ? 'fp32' : 'q8',
        device,
      }
    ).catch((erro) => {
      ttsPromise = null;
      throw erro;
    });
  }
  return ttsPromise;
};

// Remove emojis
const limparTextoParaFala = (texto) => {
  if (!texto || typeof texto !== 'string') return '';

  let limpo = texto
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/[*_#`"]/g, '') 
    .replace(/\s+([.!?,])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (limpo && !/[.!?]$/.test(limpo)) {
    limpo += '.';
  }

  return limpo;
};

export const gerarAudioProfessor = async (dadosApi, voz = 'af_heart') => {
  let textoBruto = '';

  if (typeof dadosApi === 'string') {
    textoBruto = dadosApi;
  } else if (dadosApi && typeof dadosApi === 'object') {
    const partesEmIngles = [
      dadosApi.resposta || dadosApi.reply || dadosApi.english,
      dadosApi.pergunta || dadosApi.followUp || dadosApi.question
    ].filter(Boolean);

    textoBruto = partesEmIngles.join('. ');
  }

  const textoLimpo = limparTextoParaFala(textoBruto);
  if (!textoLimpo) return null;

  const tts = await iniciarKokoro();



  const pedacosAudio = [];
  let sampleRate = 24000;

  for await (const { audio } of tts.stream(textoLimpo, { voice: voz })) {
    sampleRate = audio.sampling_rate;
    pedacosAudio.push(audio.audio);
  }

  const tamanhoTotal = pedacosAudio.reduce((acc, arr) => acc + arr.length, 0);
  const audioCompleto = new Float32Array(tamanhoTotal);
  let offset = 0;

  for (const pedaco of pedacosAudio) {
    audioCompleto.set(pedaco, offset);
    offset += pedaco.length;
  }

  
  const wavBlob = float32ParaWav(audioCompleto, sampleRate);
  return URL.createObjectURL(wavBlob);
};


function float32ParaWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset, string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([view], { type: 'audio/wav' });
}
