import { useState, useRef } from 'react';

export function BotaoMicrofone({ onTextoReconhecido }) {
  const [ouvindo, setOuvindo] = useState(false);
  const recognitionRef = useRef(null);

  const alternarMicrofone = () => {
    // Verifica se o navegador suporta reconhecimento de voz
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Seu navegador não suporta reconhecimento de voz. Tente no Chrome ou Edge.');
      return;
    }

    // Se já estiver ouvindo, para a gravação
    if (ouvindo) {
      recognitionRef.current?.stop();
      setOuvindo(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US'; // Focado em inglês (use 'pt-BR' se quiser falar em português)
    recognition.interimResults = false; // Retorna apenas o texto final limpo
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setOuvindo(true);
    };

    recognition.onresult = (event) => {
      const transcricao = event.results[0][0].transcript;
      // Envia o texto falado para o seu input ou envia direto para a API
      onTextoReconhecido(transcricao);
    };

    recognition.onerror = (event) => {
      console.error('Erro no microfone:', event.error);
      setOuvindo(false);
    };

    recognition.onend = () => {
      setOuvindo(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={alternarMicrofone}
      className='bg-gradient-to-r from-red-900 to-blue-700 hover:from-red-400 hover:to-blue-500 text-slate-950 font-bold px-2 py-1.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
    >
      {ouvindo ? '🛑 Parar' : '🎤 Falar'}
    </button>
  );
}
