import { useState, useRef, useEffect } from 'react';
import { api } from '../service/API.js';
import { Audio_ia } from './audio_ia.jsx';
import { BotaoMicrofone } from './microfone.jsx';

const ChatProfessor = () => {
  const [pergunta, setPergunta] = useState('');
  const [mensagens, setMensagens] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const fimDoChatRef = useRef(null);

  useEffect(() => {
    fimDoChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens, carregando]);

  const handleEnviar = async (e) => {
    e.preventDefault();
    const textoPergunta = pergunta.trim();
    if (!textoPergunta || carregando) return;

    setMensagens((prev) => [
      ...prev,
      { id: Date.now() + '-user', autor: 'voce', texto: textoPergunta },
    ]);
    setPergunta('');
    setCarregando(true);

    try {
      const dados = await api(textoPergunta);
      const textoExibicao =
        typeof dados === 'object' ? dados.ingles || dados.resposta : dados;

      setMensagens((prev) => [
        ...prev,
        {
          id: Date.now() + '-ia',
          autor: 'ia',
          texto: textoExibicao,
          dadosCompletos: dados,
        },
      ]);
    } catch (err) {
      setMensagens((prev) => [
        ...prev,
        {
          id: Date.now() + '-erro',
          autor: 'ia',
          texto: 'Não foi possível obter resposta do servidor.',
        },
      ]);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-slate-950 via-gray-900 to-slate-900 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Cabeçalho */}
      <header className="mb-6 text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 drop-shadow-sm">
          Chat Teacher
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-1">
          Tire suas dúvidas de inglês com inteligência artificial
        </p>
      </header>

      {/* Container Principal */}
      <main className="w-full max-w-3xl h-[75dvh] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col justify-between p-4 sm:p-6 overflow-hidden">
        {/* Área de Mensagens */}
        <div className="flex-1 overflow-y-auto pr-2 flex flex-col space-y-4 scroll-smooth">
          {mensagens.length === 0 && !carregando && (
            <div className="h-full flex items-center justify-center text-slate-500 text-center px-4">
              <p>Faça uma pergunta abaixo para começar a praticar!</p>
            </div>
          )}

          {mensagens.map((msg) => {
            const isUser = msg.autor === 'voce';
            return (
              <div
                key={msg.id}
                className={`max-w-[85%] p-4 rounded-2xl shadow-lg leading-relaxed whitespace-pre-wrap text-base sm:text-lg ${
                  isUser
                    ? 'self-end bg-cyan-600/90 text-white rounded-br-none border border-cyan-400/30'
                    : 'self-start bg-slate-800/90 border border-white/10 text-slate-100 rounded-bl-none'
                }`}
              >
                <span
                  className={`block text-xs font-bold uppercase tracking-wider mb-1 ${
                    isUser
                      ? 'text-cyan-100 text-right'
                      : 'text-cyan-400'
                  }`}
                >
                  {isUser ? 'You' : 'Teacher AI'}
                </span>
                <p>{msg.texto}</p>

                {/* Renderiza o botão de áudio */}
                {!isUser && (
                  <div className="mt-2">
                    <Audio_ia dadosMensagem={msg.dadosCompletos || msg.texto} />
                  </div>
                )}
              </div>
            );
          })}

          {carregando && (
            <div className="self-start bg-slate-800/80 border border-cyan-500/30 text-cyan-300 px-5 py-3 rounded-2xl rounded-bl-none animate-pulse">
              Pensando na resposta...
            </div>
          )}

          <div ref={fimDoChatRef} />
        </div>

        {/* Formulário de Envio */}
        <form
          onSubmit={handleEnviar}
          className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3"
        >
          <input
            type="text"
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            placeholder="Digite sua pergunta aqui..."
            disabled={carregando}
            className="flex-1 bg-slate-900/70 text-white placeholder-slate-400 px-4 py-3.5 rounded-xl border border-white/10 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all disabled:opacity-50"
          />

          <BotaoMicrofone
            onTextoReconhecido={(textoFalado) => {
              setPergunta((prev) =>
                prev ? `${prev} ${textoFalado}` : textoFalado
              );
            }}
          />

          <button
            type="submit"
            disabled={carregando || !pergunta.trim()}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-5 py-3.5 rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {carregando ? 'Enviando...' : 'Perguntar'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default ChatProfessor;
