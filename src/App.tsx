import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { GalleryPhoto, GuestInvite, InvitationConfig, RsvpRecord } from './types/invitation';
import {
  applyPayloadToConfig,
  parseAccessFromUrl,
  type ParsedAccess,
} from './utils/access';
import {
  loadConfig,
  loadGuestInvites,
  loadPhotos,
  loadRsvps,
  saveConfig,
  saveCustomPhotos,
  saveGuestInvites,
  saveRsvps,
} from './utils/storage';
import { formatSpanishDate, parseLocalDateTime } from './utils/countdown';
import { Navbar } from './components/Navbar';
import { AdminPanel } from './components/AdminPanel';
import { HeroSection } from './components/HeroSection';
import { CountdownBand } from './components/CountdownBand';
import { DetailsSection } from './components/DetailsSection';
import { CardStudioSection } from './components/CardStudioSection';
import { GallerySection } from './components/GallerySection';
import { RsvpSection } from './components/RsvpSection';
import { CustomizeModal } from './components/CustomizeModal';
import { MusicPlayer } from './components/MusicPlayer';
import { GoldDivider } from './components/BotanicalOrnament';

export default function App() {
  const [access, setAccess] = useState<ParsedAccess>(() =>
    parseAccessFromUrl(window.location.search, window.location.hash)
  );
  const [currentUrl, setCurrentUrl] = useState(() => window.location.href);
  const [config, setConfig] = useState<InvitationConfig>(() => loadConfig());
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => loadPhotos());
  const [rsvps, setRsvps] = useState<RsvpRecord[]>(() => loadRsvps());
  const [invites, setInvites] = useState<GuestInvite[]>(() => loadGuestInvites());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [playRequestId, setPlayRequestId] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const syncUrl = () => {
      setAccess(parseAccessFromUrl(window.location.search, window.location.hash));
      setCurrentUrl(window.location.href);
    };
    window.addEventListener('popstate', syncUrl);
    window.addEventListener('hashchange', syncUrl);
    return () => {
      window.removeEventListener('popstate', syncUrl);
      window.removeEventListener('hashchange', syncUrl);
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const navigateToUrl = (targetUrl: string) => {
    window.history.pushState({}, '', targetUrl);
    setAccess(parseAccessFromUrl(window.location.search, window.location.hash));
    setCurrentUrl(window.location.href);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToMode = (mode: 'public' | 'admin') => {
    const base = `${window.location.origin}${window.location.pathname}`;
    navigateToUrl(mode === 'admin' ? `${base}?modo=admin` : base);
  };

  const notify = (message: string) => setToast(message);

  const handleSaveConfig = (next: InvitationConfig) => {
    setConfig(next);
    saveConfig(next);
    notify('Datos de la invitación actualizados.');
  };

  const handleAddPhotos = (added: GalleryPhoto[]): boolean => {
    const next = [...photos, ...added];
    const saved = saveCustomPhotos(next);
    if (!saved) {
      return false;
    }
    setPhotos(next);
    return true;
  };

  const handleDeletePhoto = (id: string) => {
    const deletedIdx = photos.findIndex((p) => p.id === id && !p.isPrimary);
    if (deletedIdx === -1) {
      return;
    }
    const next = photos.filter((p) => p.id !== id || p.isPrimary);
    saveCustomPhotos(next);
    setPhotos(next);
    setLightboxIndex((prev) => {
      if (prev === null) {
        return null;
      }
      if (prev === deletedIdx || prev >= next.length) {
        return null;
      }
      if (deletedIdx < prev) {
        return prev - 1;
      }
      return prev;
    });
    notify('Foto eliminada de la galería.');
  };

  const handleAddRsvp = (record: RsvpRecord) => {
    setRsvps((prev) => {
      const next = [record, ...prev];
      saveRsvps(next);
      return next;
    });
  };

  const handleDeleteRsvp = (id: string) => {
    setRsvps((prev) => {
      const next = prev.filter((r) => r.id !== id);
      saveRsvps(next);
      return next;
    });
  };

  const handleAddInvite = (invite: GuestInvite) => {
    setInvites((prev) => {
      const next = [invite, ...prev];
      saveGuestInvites(next);
      return next;
    });
  };

  const handleDeleteInvite = (id: string) => {
    setInvites((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveGuestInvites(next);
      return next;
    });
    notify('Invitación eliminada.');
  };

  const isGuestView = access.mode === 'guest';
  const isAdminView = access.mode === 'admin';

  const effectiveConfig = useMemo(
    () => (isGuestView ? applyPayloadToConfig(config, access.payload) : config),
    [isGuestView, config, access.payload]
  );

  const guestGreeting =
    isGuestView && access.payload && access.payload.n
      ? {
          name: access.payload.n,
          passes: access.payload.p,
          note: access.payload.m,
        }
      : null;

  const primaryPortrait =
    photos[0]?.src ?? '/assets/aistudio/IMG-20261218-WA0012_0cf5a8a7.jpg';
  const target = parseLocalDateTime(effectiveConfig.eventDateTime);
  const formatted = formatSpanishDate(target);

  return (
    <div className="min-h-screen bg-[#FDF8F6] text-[#3A2628]">
      <Navbar honoreeName={effectiveConfig.honoreeName} accessMode={access.mode} />

      <main>
        {isAdminView ? (
          <>
            <div id="panel-admin">
              <AdminPanel
                config={config}
                invites={invites}
                currentUrl={currentUrl}
                onAddInvite={handleAddInvite}
                onDeleteInvite={handleDeleteInvite}
                onOpenCustomize={() => setCustomizeOpen(true)}
                onPreviewGuest={(url) => navigateToUrl(url)}
                onExitToPublic={() => navigateToMode('public')}
                onNotify={notify}
              />
            </div>

            <CardStudioSection
              config={config}
              portraitSrc={primaryPortrait}
              onNotify={notify}
            />

            <GallerySection
              photos={photos}
              honoreeName={config.honoreeName}
              dateLabel={formatted.shortLabel}
              timeLabel={formatted.timeLabel}
              venueCity={config.venueCity}
              activeLightboxIndex={lightboxIndex}
              onOpenLightbox={setLightboxIndex}
              onCloseLightbox={() => setLightboxIndex(null)}
              onAddPhotos={handleAddPhotos}
              onDeletePhoto={handleDeletePhoto}
              onStartWaltzMusic={() => setPlayRequestId((prev) => prev + 1)}
              onNotify={notify}
            />

            <RsvpSection
              config={config}
              rsvps={rsvps}
              onAddRsvp={handleAddRsvp}
              onDeleteRsvp={handleDeleteRsvp}
              onOpenCustomize={() => setCustomizeOpen(true)}
              onNotify={notify}
            />
          </>
        ) : (
          <>
            <HeroSection
              config={effectiveConfig}
              portraitSrc={primaryPortrait}
              onOpenPortrait={() => setLightboxIndex(0)}
              guestGreeting={guestGreeting}
              hideCardsLink={isGuestView}
            />

            <CountdownBand
              eventDateTime={effectiveConfig.eventDateTime}
              honoreeName={effectiveConfig.honoreeName}
            />

            <DetailsSection
              config={effectiveConfig}
              onCalendarDownloaded={() =>
                notify('Archivo de calendario descargado (.ics).')
              }
              onCopyLocation={notify}
            />

            {!isGuestView && (
              <CardStudioSection
                config={effectiveConfig}
                portraitSrc={primaryPortrait}
                onNotify={notify}
              />
            )}

            <GallerySection
              photos={photos}
              honoreeName={effectiveConfig.honoreeName}
              dateLabel={formatted.shortLabel}
              timeLabel={formatted.timeLabel}
              venueCity={effectiveConfig.venueCity}
              activeLightboxIndex={lightboxIndex}
              onOpenLightbox={setLightboxIndex}
              onCloseLightbox={() => setLightboxIndex(null)}
              onAddPhotos={handleAddPhotos}
              onDeletePhoto={handleDeletePhoto}
              onStartWaltzMusic={() => setPlayRequestId((prev) => prev + 1)}
              onNotify={notify}
              readOnly={isGuestView}
            />

            <RsvpSection
              key={guestGreeting ? `${guestGreeting.name}-${guestGreeting.passes}` : 'public-rsvp'}
              config={effectiveConfig}
              rsvps={rsvps}
              onAddRsvp={handleAddRsvp}
              onDeleteRsvp={handleDeleteRsvp}
              onOpenCustomize={() => setCustomizeOpen(true)}
              onNotify={notify}
              isGuestView={isGuestView}
              initialGuestName={guestGreeting?.name ?? ''}
              reservedPasses={guestGreeting?.passes}
            />
          </>
        )}
      </main>

      <footer className="border-t border-[#B58D46]/25 bg-[#FDF8F6] px-5 py-12 text-center sm:px-8">
        <GoldDivider className="mb-6" />
        <p className="font-editorial text-3xl font-medium text-[#3A2628]">
          {effectiveConfig.honoreeName}
        </p>
        <p className="mt-2 text-xs tracking-[0.08em] text-[#6E5155]">
          {formatted.day} de {formatted.month} · {formatted.timeLabel} · {effectiveConfig.venueName}, {effectiveConfig.venueCity}
        </p>

        {!isGuestView && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => navigateToMode(isAdminView ? 'public' : 'admin')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#8A6526] underline-offset-4 transition-colors hover:text-[#3A2628] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isAdminView ? 'Volver a la invitación' : 'Acceso mamá (Admin)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#8A6526] underline-offset-4 transition-colors hover:text-[#3A2628] hover:underline"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Personalizar invitación</span>
            </button>
          </div>
        )}
      </footer>

      <MusicPlayer onNotify={notify} playRequestId={playRequestId} />

      {!isGuestView && (
        <CustomizeModal
          key={customizeOpen ? 'open' : 'closed'}
          isOpen={customizeOpen}
          config={config}
          onClose={() => setCustomizeOpen(false)}
          onSave={handleSaveConfig}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-16 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-[#D8BE86]/60 bg-[#3A2628] px-5 py-2.5 text-center text-xs font-medium text-[#FDF8F6] shadow-lg sm:top-20"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
