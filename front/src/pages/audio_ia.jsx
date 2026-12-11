import { useState, useEffect, useRef } from 'react';
import { iniciarKokoro, gerarAudioProfessor } from '../service/kokoroServices';


export function Audio_ia({ dadosMensagem }) {
  const [carregandoVoz, setCarregandoVoz] = useState(true);
  const [falando, setFalando] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    iniciarKokoro()
      .then(() => setCarregandoVoz(false))
      .catch((err) => {
        console.error('Erro ao carregar Kokoro:', err);
        setCarregandoVoz(false);
      });

    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const alternarAudio = async () => {
    
    if (falando && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setFalando(false);
      return;
    }

    if (!dadosMensagem) return;

    try {
      setFalando(true);
      const audioUrl = await gerarAudioProfessor(dadosMensagem, 'af_heart');
      
      if (!audioUrl) {
        setFalando(false);
        return;
      }

      const player = new Audio(audioUrl);
      audioRef.current = player;

      player.onended = () => {
        setFalando(false);
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      player.onerror = () => {
        setFalando(false);
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };
      
      await player.play();
    } catch (error) {
      console.error('Erro ao gerar fala:', error);
      setFalando(false);
    }
  };

  return (
    <div className="audio-professor-wrapper">
      {carregandoVoz ? (
        <span>Carregando voz...</span>
      ) : (
        <button 
          type="button"
          onClick={alternarAudio}
          disabled={!dadosMensagem}
          className='bg-blue-500 cursor-pointer rounded-2xl w-48 h-auto p-1'
        >
          {falando ? '⏹️ Parar' : '🔊 Ouvir Professor'}
        </button>
      )}
    </div>
  );
}
