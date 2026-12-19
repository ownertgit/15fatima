import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Maximize2,
  Music,
  Pause,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import type { GalleryPhoto } from '../types/invitation';

interface GallerySectionProps {
  photos: GalleryPhoto[];
  honoreeName: string;
  dateLabel?: string;
  timeLabel?: string;
  venueCity?: string;
  activeLightboxIndex: number | null;
  onOpenLightbox: (index: number) => void;
  onCloseLightbox: () => void;
  onAddPhotos: (newPhotos: GalleryPhoto[]) => boolean;
  onDeletePhoto: (id: string) => void;
  onStartWaltzMusic: () => void;
  onNotify: (message: string) => void;
  readOnly?: boolean;
}

interface SlideFrame {
  id: string;
  src: string;
  caption: string;
  subtitle: string;
  objectPosition: string;
  animClass: string;
  photoIndex: number;
}

const SLIDE_DURATION_MS = 5200;

const GOLDEN_MOTES = [
  { left: '12%', bottom: '10%', size: 6, dur: '6.5s', delay: '0s' },
  { left: '24%', bottom: '18%', size: 4, dur: '5.8s', delay: '1.2s' },
  { left: '42%', bottom: '8%', size: 5, dur: '7.1s', delay: '0.6s' },
  { left: '61%', bottom: '15%', size: 7, dur: '6.2s', delay: '2.1s' },
  { left: '76%', bottom: '12%', size: 4, dur: '5.4s', delay: '0.9s' },
  { left: '88%', bottom: '20%', size: 6, dur: '6.8s', delay: '1.7s' },
];

function readFileAsCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen inválido'));
      img.onload = () => {
        const maxSide = 1080;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function GallerySection({
  photos,
  honoreeName,
  dateLabel = '29 de diciembre',
  timeLabel = '21:00 hs',
  venueCity = 'Limpio',
  activeLightboxIndex,
  onOpenLightbox,
  onCloseLightbox,
  onAddPhotos,
  onDeletePhoto,
  onStartWaltzMusic,
  onNotify,
  readOnly = false,
}: GallerySectionProps) {
  const shortCity = venueCity.split(',')[0].trim() || venueCity;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(true);
  const [presentationOpen, setPresentationOpen] = useState(false);

  // Builds smooth animated slides: if only 1 photo exists yet, rotates through
  // 4 distinct editorial framings & Ken Burns effects; when more photos are uploaded,
  // all real photos automatically rotate with crossfades and motion!
  const slides = useMemo<SlideFrame[]>(() => {
    if (photos.length === 0) {
      return [];
    }
    if (photos.length === 1) {
      const p = photos[0];
      return [
        {
          id: `${p.id}-f0`,
          src: p.src,
          caption: `${honoreeName} · Noche de Vals`,
          subtitle: 'Retrato oficial en tonos rosa pastel y champagne dorado',
          objectPosition: '50% 18%',
          animClass: 'kb-anim-0',
          photoIndex: 0,
        },
        {
          id: `${p.id}-f1`,
          src: p.src,
          caption: 'Un sueño que comienza',
          subtitle: 'Brillo, alegría y el encanto de los quince años',
          objectPosition: '36% 24%',
          animClass: 'kb-anim-1',
          photoIndex: 0,
        },
        {
          id: `${p.id}-f2`,
          src: p.src,
          caption: 'Deseos que se cumplen',
          subtitle: `${dateLabel} · ${timeLabel} · ${shortCity}`,
          objectPosition: '68% 38%',
          animClass: 'kb-anim-2',
          photoIndex: 0,
        },
        {
          id: `${p.id}-f3`,
          src: p.src,
          caption: 'Una noche inolvidable',
          subtitle: 'Te espero para bailar juntos el vals',
          objectPosition: '50% 22%',
          animClass: 'kb-anim-3',
          photoIndex: 0,
        },
      ];
    }

    const animClasses = ['kb-anim-0', 'kb-anim-1', 'kb-anim-2', 'kb-anim-3'];
    return photos.map((p, idx) => ({
      id: p.id,
      src: p.src,
      caption: p.caption,
      subtitle: p.subtitle,
      objectPosition: '50% 20%',
      animClass: animClasses[idx % animClasses.length],
      photoIndex: idx,
    }));
  }, [photos, honoreeName, dateLabel, timeLabel, shortCity]);

  const safeSlideIndex = slides.length > 0 ? slideIndex % slides.length : 0;

  useEffect(() => {
    if (!isSlideshowPlaying || slides.length <= 1) {
      return;
    }
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(id);
  }, [isSlideshowPlaying, slides.length]);

  useEffect(() => {
    if (!presentationOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPresentationOpen(false);
      } else if (event.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      } else if (event.key === 'ArrowLeft') {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      } else if (event.key === ' ') {
        event.preventDefault();
        setIsSlideshowPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presentationOpen, slides.length]);

  useEffect(() => {
    if (activeLightboxIndex === null) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseLightbox();
      } else if (event.key === 'ArrowRight') {
        onOpenLightbox((activeLightboxIndex + 1) % photos.length);
      } else if (event.key === 'ArrowLeft') {
        onOpenLightbox((activeLightboxIndex - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightboxIndex, photos.length, onCloseLightbox, onOpenLightbox]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      return;
    }
    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/')
    );
    if (validFiles.length === 0) {
      onNotify('Por favor seleccioná archivos de imagen (JPG, PNG o WebP).');
      return;
    }

    const added: GalleryPhoto[] = [];
    for (const file of validFiles.slice(0, 8)) {
      try {
        const src = await readFileAsCompressedDataUrl(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        added.push({
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          src,
          caption: cleanName || `Recuerdo de ${honoreeName}`,
          subtitle: 'Fotografía agregada al álbum',
          addedAt: new Date().toISOString(),
        });
      } catch {
        // Skip unreadable image and continue batch
      }
    }

    if (added.length > 0) {
      const saved = onAddPhotos(added);
      if (!saved) {
        onNotify(
          'No hay espacio suficiente en este navegador para guardar más fotos. Eliminá alguna o subí imágenes más livianas.'
        );
        return;
      }
      onNotify(
        added.length === 1
          ? '1 foto agregada a la presentación y galería.'
          : `${added.length} fotos agregadas a la presentación y galería.`
      );
    }
  };

  const handleStartPresentationWithMusic = () => {
    setIsSlideshowPlaying(true);
    setPresentationOpen(true);
    onStartWaltzMusic();
  };

  const extraPhotos = photos.slice(1);
  const currentLightboxPhoto =
    activeLightboxIndex !== null ? photos[activeLightboxIndex] ?? null : null;
  const activeSlide = slides[safeSlideIndex];

  return (
    <section
      id="galeria"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8A6526]">
            Galería y presentación
          </p>
          <h2
            className="mt-2 font-editorial text-[clamp(2.1rem,4vw,3.15rem)] leading-tight font-medium text-[#3A2628]"
            style={{ textWrap: 'balance' }}
          >
            Noche de Vals en imágenes
          </h2>
          <p className="mt-2 text-sm text-[#6E5155] sm:text-base">
            Disfrutá el recorrido animado con efectos suaves y destellos dorados al ritmo del vals. Agregá más fotos para sumarlas automáticamente a la presentación.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleStartPresentationWithMusic}
            className="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
          >
            <Music className="h-4 w-4" aria-hidden="true" />
            <span>Ver con Noche de Vals</span>
          </button>

          {!readOnly && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  void handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/50 bg-white px-5 py-2.5 text-sm font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
              >
                <ImagePlus className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
                <span>Agregar fotos</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Editorial Bento Gallery with Animated Slideshow Stage */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Featured Ken Burns animated slideshow */}
        <div
          data-testid="waltz-slideshow"
          data-slide={safeSlideIndex}
          className="relative overflow-hidden rounded-2xl border border-[#B58D46]/35 bg-white p-3 shadow-[0_22px_58px_-32px_rgba(92,50,60,0.34)] md:col-span-7"
        >
          <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-[#2B191E]">
            {slides.map((slide, idx) => {
              const isActive = idx === safeSlideIndex;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    key={isActive ? `${slide.id}-playing-${isSlideshowPlaying}` : slide.id}
                    src={slide.src}
                    alt={slide.caption}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: slide.objectPosition }}
                    className={`h-full w-full object-cover ${
                      isActive && isSlideshowPlaying ? slide.animClass : ''
                    }`}
                  />
                </div>
              );
            })}

            {/* Subtle golden light motes floating upward */}
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
              {GOLDEN_MOTES.map((mote, i) => (
                <span
                  key={i}
                  className="gold-mote absolute rounded-full bg-[#F5DCA2]"
                  style={{
                    left: mote.left,
                    bottom: mote.bottom,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    animationDuration: mote.dur,
                    animationDelay: mote.delay,
                    boxShadow: '0 0 8px rgba(245, 220, 162, 0.85)',
                  }}
                />
              ))}
            </div>

            {/* Scrim + Caption + Controls */}
            <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#241317]/88 via-[#241317]/40 to-transparent px-5 pt-20 pb-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-editorial text-2xl italic text-white">
                    {activeSlide?.caption}
                  </p>
                  <p className="mt-0.5 text-xs text-[#F3E1C8]">
                    {activeSlide?.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Foto anterior de la presentación"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-sm transition-colors hover:bg-white/32"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSlideshowPlaying((prev) => !prev)}
                    aria-pressed={isSlideshowPlaying}
                    aria-label={
                      isSlideshowPlaying
                        ? 'Pausar presentación de fotos'
                        : 'Reanudar presentación de fotos'
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#D8BE86] text-[#2B191E] transition-colors hover:bg-[#E7D2A3]"
                  >
                    {isSlideshowPlaying ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                    aria-label="Siguiente foto de la presentación"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-sm transition-colors hover:bg-white/32"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleStartPresentationWithMusic}
                    aria-label="Abrir presentación en pantalla completa con música"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-sm transition-colors hover:bg-white/32"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Minimal gold hairline slide progress indicators */}
              <div className="mt-3.5 flex items-center gap-1.5" role="tablist" aria-label="Diapositivas">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeSlideIndex}
                    aria-label={`Ver escena ${idx + 1}: ${s.caption}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-1 flex-1 cursor-pointer rounded-full transition-all duration-300 ${
                      idx === safeSlideIndex ? 'bg-[#E5C98E]' : 'bg-white/30 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Keepsake note + interactive photo upload zone */}
        <div className="flex flex-col gap-6 md:col-span-5">
          <div className="rounded-2xl border border-[#B58D46]/25 bg-[#F7E3E7]/50 p-7">
            <p className="text-xs font-medium tracking-[0.14em] text-[#8A6526]">
              Quince primaveras
            </p>
            <blockquote className="mt-3 font-editorial text-2xl leading-snug italic text-[#3A2628]">
              “Quince años de sueños, risas compartidas y el comienzo de un hermoso capítulo.”
            </blockquote>
            <p className="mt-4 text-xs text-[#6E5155]">
              {honoreeName} · {dateLabel} · {shortCity}
            </p>
          </div>

          {!readOnly ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                void handleFiles(e.dataTransfer.files);
              }}
              className={`flex flex-1 min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-7 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526] ${
                isDragging
                  ? 'border-[#8A6526] bg-[#F7E3E7]/70'
                  : 'border-[#B58D46]/45 bg-white/75 hover:border-[#8A6526] hover:bg-[#FAF2EE]'
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B58D46]/35 bg-[#FDF8F6] text-[#8A6526]">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-editorial text-2xl font-medium text-[#3A2628]">
                Sumá fotos a la presentación
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#6E5155]">
                Cada foto que subas se integrará automáticamente al recorrido animado de Noche de Vals.
              </p>
            </button>
          ) : (
            <div className="flex flex-1 min-h-[190px] flex-col items-center justify-center rounded-2xl border border-[#B58D46]/25 bg-white/80 p-7 text-center">
              <p className="text-xs font-medium tracking-[0.14em] text-[#8A6526]">
                Presentación especial
              </p>
              <p className="mt-2 font-editorial text-2xl font-medium text-[#3A2628]">
                Disfrutá el recorrido al ritmo del vals
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#6E5155]">
                Tocá el botón dorado para abrir las fotos en pantalla completa con música de fondo.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Additional user-uploaded photos */}
      {extraPhotos.length > 0 && (
        <div
          className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          data-testid="custom-gallery-grid"
        >
          {extraPhotos.map((photo, offset) => {
            const index = offset + 1;
            return (
              <figure
                key={photo.id}
                className="group relative overflow-hidden rounded-2xl border border-[#B58D46]/25 bg-white p-2.5"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(index)}
                  aria-label={`Abrir fotografía: ${photo.caption}`}
                  className="block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl bg-[#FAF2EE] focus-visible:outline-2 focus-visible:outline-[#8A6526]"
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
                  <span className="truncate text-sm font-medium text-[#3A2628]">
                    {photo.caption}
                  </span>
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      aria-label={`Eliminar foto ${photo.caption}`}
                      className="cursor-pointer rounded-lg p-1.5 text-[#6E5155] transition-colors hover:bg-[#F7E3E7] hover:text-[#8D4F5D] focus-visible:outline-2 focus-visible:outline-[#8A6526]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Fullscreen Animated Presentation ("Noche de Vals") */}
      {presentationOpen && activeSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Presentación Noche de Vals"
          className="fixed inset-0 z-50 flex flex-col bg-[#1C0F13]/96 backdrop-blur-md"
        >
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <div>
              <p className="font-editorial text-2xl italic text-[#F5E6D6]">
                {honoreeName} · Noche de Vals
              </p>
              <p className="text-xs text-[#CBB1B6]">
                Escena {safeSlideIndex + 1} de {slides.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPresentationOpen(false)}
              aria-label="Cerrar presentación"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8BE86]/40 text-[#F5E6D6] transition-colors hover:bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden px-4 pb-6">
            <div className="relative h-full max-h-[72vh] w-full overflow-hidden rounded-2xl border border-[#D8BE86]/35 bg-[#241317] shadow-2xl">
              {slides.map((slide, idx) => {
                const isActive = idx === safeSlideIndex;
                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      key={isActive ? `fs-${slide.id}-${isSlideshowPlaying}` : `fs-${slide.id}`}
                      src={slide.src}
                      alt={slide.caption}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: slide.objectPosition }}
                      className={`h-full w-full object-cover ${
                        isActive && isSlideshowPlaying ? slide.animClass : ''
                      }`}
                    />
                  </div>
                );
              })}

              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
                {GOLDEN_MOTES.map((mote, i) => (
                  <span
                    key={`fs-mote-${i}`}
                    className="gold-mote absolute rounded-full bg-[#F5DCA2]"
                    style={{
                      left: mote.left,
                      bottom: mote.bottom,
                      width: `${mote.size + 1}px`,
                      height: `${mote.size + 1}px`,
                      animationDuration: mote.dur,
                      animationDelay: mote.delay,
                      boxShadow: '0 0 12px rgba(245, 220, 162, 0.9)',
                    }}
                  />
                ))}
              </div>

              <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#1C0F13]/90 via-[#1C0F13]/35 to-transparent px-6 pt-20 pb-6 text-center">
                <p className="font-editorial text-3xl italic text-white sm:text-4xl">
                  {activeSlide.caption}
                </p>
                <p className="mt-1 text-sm text-[#F3E1C8]">{activeSlide.subtitle}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pb-6">
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
              }
              aria-label="Anterior"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8BE86]/40 text-[#F5E6D6] hover:bg-white/10"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsSlideshowPlaying((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D8BE86] px-6 py-2.5 text-sm font-medium text-[#241317] hover:bg-[#E7D2A3]"
            >
              {isSlideshowPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Continuar</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Siguiente"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8BE86]/40 text-[#F5E6D6] hover:bg-white/10"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Static Lightbox (for clicking individual photos) */}
      {currentLightboxPhoto && activeLightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxPhoto.caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211216]/90 p-4 backdrop-blur-sm sm:p-8"
          onClick={onCloseLightbox}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#D8BE86]/40 bg-[#FDF8F6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#B58D46]/20 px-5 py-3.5">
              <div>
                <p className="font-editorial text-xl font-medium text-[#3A2628]">
                  {currentLightboxPhoto.caption}
                </p>
                <p className="text-xs text-[#6E5155]">
                  Foto {activeLightboxIndex + 1} de {photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseLightbox}
                aria-label="Cerrar galería"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#B58D46]/30 text-[#3A2628] transition-colors hover:bg-[#F7E3E7] focus-visible:outline-2 focus-visible:outline-[#8A6526]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden bg-[#2B191E] p-3">
              <img
                src={currentLightboxPhoto.src}
                alt={currentLightboxPhoto.caption}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto rounded-lg object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox((activeLightboxIndex - 1 + photos.length) % photos.length)
                    }
                    aria-label="Foto anterior"
                    className="absolute top-1/2 left-4 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-2.5 text-[#3A2628] shadow-md transition-colors hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox((activeLightboxIndex + 1) % photos.length)
                    }
                    aria-label="Foto siguiente"
                    className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-2.5 text-[#3A2628] shadow-md transition-colors hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
