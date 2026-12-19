import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Music,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { WaltzMusicEngine } from '../utils/musicEngine';
import {
  DEFAULT_YOUTUBE_START_SECONDS,
  DEFAULT_YOUTUBE_VIDEO_ID,
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  formatSecondsMmSs,
} from '../utils/youtube';

type MusicSource = 'youtube' | 'waltz' | 'custom';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
  getVideoData?: () => { title?: string };
  getPlayerState?: () => number;
  destroy: () => void;
}

interface YTEvent {
  data: number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      events?: {
        onReady?: () => void;
        onStateChange?: (event: YTEvent) => void;
        onError?: (event: YTEvent) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window available'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error('YouTube API did not initialize'));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('No se pudo cargar YouTube'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface MusicPlayerProps {
  onNotify: (message: string) => void;
  playRequestId?: number;
  youtubeVideoId?: string;
  youtubeStartSeconds?: number;
}

export function MusicPlayer({
  onNotify,
  playRequestId = 0,
  youtubeVideoId = DEFAULT_YOUTUBE_VIDEO_ID,
  youtubeStartSeconds = DEFAULT_YOUTUBE_START_SECONDS,
}: MusicPlayerProps) {
  const iframeId = useId().replace(/:/g, '');
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const engineRef = useRef<WaltzMusicEngine | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingYtPlayRef = useRef(false);
  const hasStartedYtRef = useRef(false);
  const userPausedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const ytErrorRef = useRef<string | null>(null);
  const volumeRef = useRef(0.65);
  const onNotifyRef = useRef(onNotify);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  const [source, setSource] = useState<MusicSource>('youtube');
  const [isPlaying, setIsPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [customTrackLabel, setCustomTrackLabel] = useState('');
  const [ytVideoTitle, setYtVideoTitle] = useState(
    youtubeVideoId === DEFAULT_YOUTUBE_VIDEO_ID ? 'Tiempo de Vals' : 'Música de fondo'
  );
  const [ytReady, setYtReady] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    ytErrorRef.current = ytError;
  }, [ytError]);

  useEffect(() => {
    if (!panelOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelOpen]);

  const startLabel = formatSecondsMmSs(youtubeStartSeconds);
  const watchUrl = useMemo(
    () => buildYouTubeWatchUrl(youtubeVideoId, youtubeStartSeconds),
    [youtubeVideoId, youtubeStartSeconds]
  );
  const embedUrl = useMemo(
    () =>
      buildYouTubeEmbedUrl(youtubeVideoId, youtubeStartSeconds, {
        autoplay: true,
        origin: typeof window !== 'undefined' ? window.location.origin : undefined,
      }),
    [youtubeVideoId, youtubeStartSeconds]
  );

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const sendYoutubeCommand = useCallback(
    (func: string, args: unknown[] = []) => {
      const targetWindow = iframeRef.current?.contentWindow;
      if (!targetWindow) {
        return;
      }
      targetWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        'https://www.youtube.com'
      );
    },
    []
  );

  const triggerYoutubePlay = useCallback(
    (forceRestart = false) => {
      const shouldSeekStart = forceRestart || !hasStartedYtRef.current;
      const pct = Math.round(volumeRef.current * 100);
      setYtError(null);

      if (ytPlayerRef.current && ytReady) {
        try {
          ytPlayerRef.current.unMute();
          ytPlayerRef.current.setVolume(pct);
          if (shouldSeekStart) {
            ytPlayerRef.current.seekTo(youtubeStartSeconds, true);
          }
          ytPlayerRef.current.playVideo();
          hasStartedYtRef.current = true;
          return;
        } catch {
          // Fall back to postMessage command below
        }
      }

      pendingYtPlayRef.current = true;
      sendYoutubeCommand('unMute');
      sendYoutubeCommand('setVolume', [pct]);
      if (shouldSeekStart) {
        sendYoutubeCommand('seekTo', [youtubeStartSeconds, true]);
      }
      sendYoutubeCommand('playVideo');
      hasStartedYtRef.current = true;
    },
    [ytReady, youtubeStartSeconds, sendYoutubeCommand]
  );

  const pauseYoutube = useCallback(() => {
    pendingYtPlayRef.current = false;
    if (ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.pauseVideo();
        return;
      } catch {
        // Fall back to postMessage
      }
    }
    sendYoutubeCommand('pauseVideo');
  }, [ytReady, sendYoutubeCommand]);

  // Initialize local Web Audio waltz fallback & custom MP3 engine
  useEffect(() => {
    const engine = new WaltzMusicEngine();
    engine.setVolume(volumeRef.current);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Attach YouTube IFrame API to the mounted iframe when YouTube mode is active
  useEffect(() => {
    if (source !== 'youtube' || !iframeRef.current) {
      return;
    }

    let cancelled = false;
    setYtReady(false);
    hasStartedYtRef.current = false;

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !iframeRef.current) {
          return;
        }
        const player = new YT.Player(iframeRef.current, {
          events: {
            onReady: () => {
              if (cancelled) {
                return;
              }
              setYtReady(true);
              setYtError(null);
              try {
                const rawTitle = player.getVideoData?.()?.title?.trim();
                if (rawTitle) {
                  setYtVideoTitle(
                    rawTitle
                      .replace(/\s*\(v[íi]deo oficial\)/i, '')
                      .replace(/\s*\[official video\]/i, '')
                      .trim()
                  );
                }
                player.setVolume(Math.round(volumeRef.current * 100));
                if (!userPausedRef.current) {
                  pendingYtPlayRef.current = false;
                  player.unMute();
                  if (!hasStartedYtRef.current) {
                    player.seekTo(youtubeStartSeconds, true);
                  }
                  player.playVideo();
                  hasStartedYtRef.current = true;
                }
              } catch {
                // First user gesture listener will unlock playback automatically
              }
            },
            onStateChange: (event) => {
              if (cancelled) {
                return;
              }
              const ended = YT.PlayerState?.ENDED ?? 0;
              const playing = YT.PlayerState?.PLAYING ?? 1;
              const paused = YT.PlayerState?.PAUSED ?? 2;

              if (event.data === playing) {
                setIsPlaying(true);
                setYtError(null);
              } else if (event.data === paused) {
                setIsPlaying(false);
              } else if (event.data === ended) {
                try {
                  player.seekTo(youtubeStartSeconds, true);
                  player.playVideo();
                } catch {
                  setIsPlaying(false);
                }
              }
            },
            onError: () => {
              if (cancelled) {
                return;
              }
              setIsPlaying(false);
              const msg =
                'No se pudo reproducir el video integrado. Abrilo en YouTube o tocá "Vals clásico".';
              setYtError(msg);
              onNotifyRef.current(msg);
            },
          },
        });
        ytPlayerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setYtError(
            'No se pudo conectar con YouTube. Podés escuchar el vals instrumental o subir tu MP3.'
          );
        }
      });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore destroy race on unmount
        }
        ytPlayerRef.current = null;
      }
      setYtReady(false);
    };
  }, [source, embedUrl, youtubeStartSeconds]);

  // Auto-unlock YouTube playback from 0:40 on the very first user gesture if browser blocked audible autoplay
  useEffect(() => {
    if (source !== 'youtube' || isPlaying || userPausedRef.current || ytError) {
      return;
    }

    const handleFirstInteraction = (event: Event) => {
      if (userPausedRef.current || isPlayingRef.current || ytErrorRef.current) {
        return;
      }
      // Skip if user clicked directly on the floating play/pause button itself
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-music-control="true"]')) {
        return;
      }
      triggerYoutubePlay(!hasStartedYtRef.current);
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [source, isPlaying, ytError, triggerYoutubePlay]);

  // Trigger active music source when Gallery starts fullscreen presentation
  useEffect(() => {
    if (playRequestId === 0 || isPlaying) {
      return;
    }
    userPausedRef.current = false;
    if (source === 'youtube') {
      triggerYoutubePlay(false);
      return;
    }
    if (!engineRef.current) {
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
  }, [playRequestId, isPlaying, source, triggerYoutubePlay]);

  const togglePlay = async () => {
    if (source === 'youtube') {
      if (isPlaying) {
        userPausedRef.current = true;
        pauseYoutube();
        setIsPlaying(false);
      } else {
        userPausedRef.current = false;
        triggerYoutubePlay(false);
        setIsPlaying(true);
      }
      return;
    }

    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    if (isPlaying) {
      userPausedRef.current = true;
      engine.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      try {
        await engine.play();
        setIsPlaying(true);
      } catch {
        onNotify('Tocá nuevamente para activar el audio en este navegador.');
      }
    }
  };

  const handleRestartYoutube = () => {
    userPausedRef.current = false;
    setSource('youtube');
    triggerYoutubePlay(true);
    setIsPlaying(true);
    onNotify(`Reproduciendo música desde ${startLabel}.`);
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    engineRef.current?.setVolume(next);
    if (source === 'youtube') {
      const pct = Math.round(next * 100);
      if (ytPlayerRef.current && ytReady) {
        try {
          ytPlayerRef.current.setVolume(pct);
          return;
        } catch {
          // Fall back to postMessage
        }
      }
      sendYoutubeCommand('setVolume', [pct]);
    }
  };

  const switchToSource = (next: MusicSource) => {
    if (next === source) {
      return;
    }
    if (source === 'youtube') {
      pauseYoutube();
    } else {
      engineRef.current?.pause();
    }
    setIsPlaying(false);
    setSource(next);

    if (next === 'waltz') {
      engineRef.current?.clearCustomFile();
      setCustomTrackLabel('');
      onNotify('Se activó "Noche de Vals" instrumental.');
    } else if (next === 'youtube') {
      setYtError(null);
      onNotify(`Música de YouTube lista para iniciar desde ${startLabel}.`);
    }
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
    if (source === 'youtube') {
      pauseYoutube();
    }
    engineRef.current.loadCustomFile(file);
    const label = engineRef.current.getTrackLabel();
    setCustomTrackLabel(label);
    setSource('custom');
    try {
      await engineRef.current.play();
      setIsPlaying(true);
      onNotify(`Reproduciendo "${label}".`);
    } catch {
      setIsPlaying(false);
      onNotify('Canción cargada. Presioná reproducir para escuchar.');
    }
  };

  const activeTrackTitle =
    source === 'youtube'
      ? `${ytVideoTitle} (${startLabel})`
      : source === 'custom' && customTrackLabel
        ? customTrackLabel
        : 'Noche de Vals';

  const pillLabel = isPlaying
    ? source === 'waltz'
      ? 'Pausar vals'
      : 'Pausar música'
    : source === 'waltz'
      ? 'Noche de Vals'
      : youtubeVideoId === DEFAULT_YOUTUBE_VIDEO_ID && source === 'youtube'
        ? 'Tiempo de Vals'
        : `Música (${startLabel})`;

  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2 sm:right-6 sm:bottom-6">
      {/* Control panel stays mounted cleanly; YouTube iframe repositions via CSS so audio never restarts */}
      <div
        role="region"
        aria-label="Opciones de música de fondo"
        aria-hidden={!panelOpen}
        className={
          panelOpen
            ? 'w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#B58D46]/40 bg-[#FDF8F6]/96 p-4 shadow-xl backdrop-blur-md'
            : 'pointer-events-none fixed right-4 bottom-4 -z-10 h-[120px] w-[200px] overflow-hidden opacity-[0.001]'
        }
      >
        {panelOpen && (
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[#3A2628]">
              <Music className="h-3.5 w-3.5 shrink-0 text-[#8A6526]" aria-hidden="true" />
              <span className="truncate">{activeTrackTitle}</span>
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
        )}

        {source === 'youtube' && (
          <div
            className={
              panelOpen
                ? 'mt-3 overflow-hidden rounded-xl border border-[#B58D46]/30 bg-[#241317] aspect-video w-full'
                : 'h-[120px] w-[200px]'
            }
          >
            <iframe
              id={iframeId}
              ref={iframeRef}
              src={embedUrl}
              title="Música de fondo de YouTube"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        )}

        {panelOpen && (
          <>
            {source === 'youtube' && (
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRestartYoutube}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#8A6526] hover:text-[#3A2628]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Desde {startLabel}</span>
                </button>
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E5155] hover:text-[#3A2628]"
                >
                  <span>Abrir en YouTube</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}

            {ytError && source === 'youtube' && (
              <p role="alert" className="mt-2 text-[11px] leading-snug text-[#8D4F5D]">
                {ytError}
              </p>
            )}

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

            <div className="mt-3 space-y-2 border-t border-[#B58D46]/20 pt-3">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => switchToSource('youtube')}
                  className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    source === 'youtube'
                      ? 'border-[#8A6526] bg-[#3A2628] text-[#FDF8F6]'
                      : 'border-[#B58D46]/35 bg-white text-[#3A2628] hover:bg-[#F7E3E7]/60'
                  }`}
                >
                  YouTube ({startLabel})
                </button>
                <button
                  type="button"
                  onClick={() => switchToSource('waltz')}
                  className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    source === 'waltz'
                      ? 'border-[#8A6526] bg-[#3A2628] text-[#FDF8F6]'
                      : 'border-[#B58D46]/35 bg-white text-[#3A2628] hover:bg-[#F7E3E7]/60'
                  }`}
                >
                  Vals clásico
                </button>
              </div>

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
            </div>
          </>
        )}
      </div>

      {/* Compact floating player pill */}
      <div
        data-music-control="true"
        className={`flex items-center overflow-hidden rounded-full border border-[#B58D46]/45 bg-[#FDF8F6]/95 shadow-[0_12px_30px_-10px_rgba(58,38,40,0.35)] backdrop-blur-md transition-shadow ${
          source === 'youtube' && !isPlaying && !userPausedRef.current && !ytError
            ? 'ring-2 ring-[#D8BE86]/70'
            : ''
        }`}
      >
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
          <span className="hidden sm:inline">{pillLabel}</span>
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
