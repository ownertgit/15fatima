import { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, SlidersHorizontal, Upload, X } from 'lucide-react';
import { WaltzMusicEngine } from '../utils/musicEngine';

interface MusicPlayerProps {
  onNotify: (message: string) => void;
  playRequestId?: number;
}

export function MusicPlayer({ onNotify, playRequestId = 0 }: MusicPlayerProps) {
  const engineRef = useRef<WaltzMusicEngine | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [trackLabel, setTrackLabel] = useState('Noche de Vals');
  const [isCustom, setIsCustom] = useState(false);

  useEffect(() => {
    const engine = new WaltzMusicEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (playRequestId === 0 || !engineRef.current || engineRef.current.getPlaying()) {
      return;
    }
    void engineRef.current
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        // Browser may require a direct click on the music toggle
      });
  }, [playRequestId]);

  const togglePlay = async () => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      try {
        await engine.play();
        setIsPlaying(true);
      } catch {
        onNotify('Tocá nuevamente para activar el audio en este navegador.');
      }
    }
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    engineRef.current?.setVolume(next);
  };

  const handleUploadSong = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file || !engineRef.current) {
      return;
    }
    if (!file.type.startsWith('audio/')) {
      onNotify('Por favor seleccioná un archivo de audio MP3, WAV o M4A.');
      return;
    }
    engineRef.current.loadCustomFile(file);
    setTrackLabel(engineRef.current.getTrackLabel());
    setIsCustom(true);
    try {
      await engineRef.current.play();
      setIsPlaying(true);
      onNotify(`Reproduciendo "${engineRef.current.getTrackLabel()}".`);
    } catch {
      setIsPlaying(false);
      onNotify(`Canción cargada. Presioná reproducir para escuchar.`);
    }
  };

  const handleRestoreWaltz = () => {
    if (!engineRef.current) {
      return;
    }
    engineRef.current.clearCustomFile();
    setTrackLabel(engineRef.current.getTrackLabel());
    setIsCustom(false);
    setIsPlaying(false);
    onNotify('Se restauró "Noche de Vals".');
  };

  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2 sm:right-6 sm:bottom-6">
      {panelOpen && (
        <div
          role="region"
          aria-label="Opciones de música de fondo"
          className="w-64 rounded-2xl border border-[#B58D46]/40 bg-[#FDF8F6]/95 p-4 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#3A2628]">
              <Music className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
              <span className="truncate">{trackLabel}</span>
            </span>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              aria-label="Cerrar opciones de música"
              className="cursor-pointer rounded-full p-1 text-[#6E5155] hover:bg-[#F7E3E7]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3">
            <label
              htmlFor="music-volume"
              className="flex items-center justify-between text-[11px] text-[#6E5155]"
            >
              <span>Volumen</span>
              <span className="tabular-nums">{Math.round(volume * 100)}%</span>
            </label>
            <input
              id="music-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="mt-1.5 w-full accent-[#9A7230]"
            />
          </div>

          <div className="mt-3 border-t border-[#B58D46]/20 pt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                void handleUploadSong(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#B58D46]/40 bg-white px-3 py-1.5 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#F7E3E7]/60"
            >
              <Upload className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
              <span>Elegir canción (MP3)</span>
            </button>
            {isCustom && (
              <button
                type="button"
                onClick={handleRestoreWaltz}
                className="mt-2 w-full cursor-pointer text-center text-[11px] font-medium text-[#8A6526] underline underline-offset-2"
              >
                Volver al vals instrumental
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center overflow-hidden rounded-full border border-[#B58D46]/45 bg-[#FDF8F6]/95 shadow-[0_12px_30px_-10px_rgba(58,38,40,0.35)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo'}
          className="flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#F7E3E7]/60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#8A6526]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3A2628] text-[#FDF8F6]">
            {isPlaying ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3 translate-x-[0.5px]" aria-hidden="true" />
            )}
          </span>
          <span className="hidden sm:inline">{isPlaying ? 'Pausar vals' : 'Noche de Vals'}</span>
          {isPlaying && (
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#B58D46]" />
              <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#B58D46]" />
              <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#B58D46]" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          aria-expanded={panelOpen}
          aria-label="Abrir opciones de música"
          className="cursor-pointer border-l border-[#B58D46]/25 px-3 py-2.5 text-[#6E5155] transition-colors hover:bg-[#F7E3E7]/60 hover:text-[#3A2628] focus-visible:outline-2 focus-visible:outline-[#8A6526]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
