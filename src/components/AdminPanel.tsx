import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  MessageCircle,
  Plus,
  Settings2,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  CardFormat,
  CardStyleId,
  GuestInvite,
  InvitationConfig,
} from '../types/invitation';
import {
  buildAdminUrl,
  buildGeneralGuestUrl,
  buildGuestInviteUrl,
  buildGuestInviteWhatsAppText,
} from '../utils/access';
import { CARD_THEMES, renderInvitationCardPng } from '../utils/cardCanvas';
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from '../utils/whatsapp';

interface AdminPanelProps {
  config: InvitationConfig;
  portraitSrc: string;
  invites: GuestInvite[];
  currentUrl: string;
  onAddInvite: (invite: GuestInvite) => void;
  onDeleteInvite: (id: string) => void;
  onOpenCustomize: () => void;
  onPreviewGuest: (inviteUrl: string) => void;
  onExitToPublic: () => void;
  onNotify: (message: string) => void;
}

const STYLE_ORDER: CardStyleId[] = ['clasica', 'rosa', 'gala'];

export function AdminPanel({
  config,
  portraitSrc,
  invites,
  currentUrl,
  onAddInvite,
  onDeleteInvite,
  onOpenCustomize,
  onPreviewGuest,
  onExitToPublic,
  onNotify,
}: AdminPanelProps) {
  const [guestName, setGuestName] = useState('');
  const [note, setNote] = useState('');
  const [cardStyle, setCardStyle] = useState<CardStyleId>('clasica');
  const [cardFormat, setCardFormat] = useState<CardFormat>('story');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const adminUrl = buildAdminUrl(currentUrl);
  const generalGuestUrl = buildGeneralGuestUrl(currentUrl, config);
  const normalizedPhone = normalizeWhatsAppNumber(config.whatsappNumber);

  const handleCopy = async (id: string, value: string, successLabel: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      onNotify(successLabel);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      onNotify('No se pudo copiar el enlace.');
    }
  };

  const handleCreateInvite = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    if (!cleanName) {
      setError('Ingresá el nombre de la persona o familia.');
      return;
    }
    setError('');
    const invite: GuestInvite = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      guestName: cleanName,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };
    onAddInvite(invite);
    setGuestName('');
    setNote('');
    onNotify(`Invitación digital y PNG lista para ${cleanName}.`);
  };

  const handleDownloadGuestPng = async (invite: GuestInvite) => {
    setDownloadingId(invite.id);
    try {
      const dataUrl = await renderInvitationCardPng({
        config,
        styleId: cardStyle,
        format: cardFormat,
        photoSrc: portraitSrc,
        guestDedication: invite.guestName,
      });
      const anchor = document.createElement('a');
      const slug = invite.guestName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'invitado';
      anchor.href = dataUrl;
      anchor.download = `invitacion-${slug}-${cardStyle}-${cardFormat}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      onNotify(`Tarjeta PNG descargada para ${invite.guestName}.`);
    } catch {
      onNotify('No se pudo generar la tarjeta PNG. Intenta nuevamente.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section
      aria-label="Panel de administración para la anfitriona"
      className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 lg:pt-12"
    >
      {/* Clean editorial header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#B58D46]/25 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#8A6526]">
            Panel de administración · Solo mamá
          </p>
          <h1
            className="mt-2 font-editorial text-[clamp(2.3rem,4.5vw,3.5rem)] leading-tight font-medium text-[#3A2628]"
            style={{ textWrap: 'balance' }}
          >
            Gestor de invitaciones de {config.honoreeName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#6E5155] sm:text-base">
            Creá invitaciones personalizadas en <strong className="font-medium text-[#3A2628]">formato digital</strong> (enlace único del invitado) y en <strong className="font-medium text-[#3A2628]">formato PNG</strong> listo para enviar por WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/45 bg-white px-4 py-2 text-xs font-medium text-[#3A2628] transition-colors hover:border-[#8A6526] hover:bg-[#F7E3E7]/60 whitespace-nowrap"
          >
            <Settings2 className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
            <span>Datos del evento</span>
          </button>
          <button
            type="button"
            onClick={onExitToPublic}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/35 bg-[#FAF2EE] px-4 py-2 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#F7E3E7]/70 whitespace-nowrap"
          >
            <span>Ver página general</span>
          </button>
        </div>
      </div>

      {/* Special links strip: Admin link vs General Guest link */}
      <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#B58D46]/35 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#8A6526]">
            <Link2 className="h-4 w-4 text-[#B58D46]" aria-hidden="true" />
            <span>Tu enlace especial de administración</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6E5155]">
            Guardalo para vos. Desde este enlace podés crear invitaciones digitales y descargar tarjetas PNG. Confirmaciones activas en{' '}
            <span className="font-medium text-[#3A2628] tabular-nums">
              {normalizedPhone ? `+${normalizedPhone}` : 'sin configurar'}
            </span>.
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={adminUrl}
              aria-label="Enlace de administración"
              className="min-w-0 flex-1 rounded-xl border border-[#B58D46]/30 bg-[#FDF8F6] px-3 py-2 text-xs text-[#3A2628]"
            />
            <button
              type="button"
              onClick={() => void handleCopy('admin', adminUrl, 'Enlace de administración copiado.')}
              className="gold-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0"
            >
              {copiedId === 'admin' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedId === 'admin' ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#B58D46]/30 bg-[#F7E3E7]/50 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-[#8D4F5D]">
            <Users className="h-4 w-4 text-[#8D4F5D]" aria-hidden="true" />
            <span>Enlace general para invitados</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6E5155]">
            Ideal para grupos grandes. Abre la invitación digital limpia sin botones de edición ni herramientas de administración.
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={generalGuestUrl}
              aria-label="Enlace general para invitados"
              className="min-w-0 flex-1 rounded-xl border border-[#B58D46]/30 bg-white px-3 py-2 text-xs text-[#3A2628]"
            />
            <button
              type="button"
              onClick={() =>
                void handleCopy('general', generalGuestUrl, 'Enlace general de invitados copiado.')
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8D4F5D]/40 bg-white px-4 py-2 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#FAF2EE] whitespace-nowrap shrink-0"
            >
              {copiedId === 'general' ? (
                <Check className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
              )}
              <span>{copiedId === 'general' ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main grid: Create invite form + Created invites list */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleCreateInvite}
          noValidate
          className="rounded-2xl border border-[#B58D46]/30 bg-white p-6 shadow-[0_16px_45px_-30px_rgba(92,50,60,0.28)] sm:p-8 lg:col-span-5"
        >
          <h2 className="font-editorial text-2xl font-medium text-[#3A2628] sm:text-3xl">
            Crear invitación personalizada
          </h2>
          <p className="mt-1 text-xs text-[#6E5155]">
            Generá el enlace digital del invitado y su tarjeta PNG personalizada con un solo clic.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="adm-guest-name" className="block text-sm font-medium text-[#3A2628]">
                Nombre o familia <span className="text-[#8D4F5D]">*</span>
              </label>
              <input
                id="adm-guest-name"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (error) {
                    setError('');
                  }
                }}
                placeholder="Ej: Familia González"
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] px-4 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
              />
              {error && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#8D4F5D]">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="adm-guest-note" className="block text-sm font-medium text-[#3A2628]">
                Dedicatoria o nota personal (opcional)
              </label>
              <textarea
                id="adm-guest-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: ¡Los esperamos con mucho cariño!"
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] px-4 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
              />
            </div>

            {/* PNG style & format quick chooser */}
            <div className="border-t border-[#B58D46]/20 pt-4">
              <span className="block text-xs font-medium tracking-[0.1em] text-[#8A6526]">
                Estilo de tarjeta PNG
              </span>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {STYLE_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCardStyle(id)}
                    className={`cursor-pointer rounded-full border px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      cardStyle === id
                        ? 'border-[#8A6526] bg-[#3A2628] text-[#FDF8F6]'
                        : 'border-[#B58D46]/35 bg-[#FDF8F6] text-[#3A2628] hover:bg-[#F7E3E7]/60'
                    }`}
                  >
                    {CARD_THEMES[id].name.replace(' Dorado', '').replace(' Pastel', '').replace(' de Gala', ' Gala')}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCardFormat('story')}
                  className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    cardFormat === 'story'
                      ? 'border-[#8A6526] bg-[#F7E3E7] text-[#3A2628]'
                      : 'border-[#B58D46]/25 bg-white text-[#6E5155] hover:text-[#3A2628]'
                  }`}
                >
                  WhatsApp (9:16)
                </button>
                <button
                  type="button"
                  onClick={() => setCardFormat('feed')}
                  className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    cardFormat === 'feed'
                      ? 'border-[#8A6526] bg-[#F7E3E7] text-[#3A2628]'
                      : 'border-[#B58D46]/25 bg-white text-[#6E5155] hover:text-[#3A2628]'
                  }`}
                >
                  Clásica (4:5)
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="gold-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white shadow-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Crear invitación (Digital + PNG)</span>
            </button>
          </div>
        </form>

        {/* List of created personalized invitations */}
        <div className="rounded-2xl border border-[#B58D46]/30 bg-white/90 p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#B58D46]/20 pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#3A2628] sm:text-3xl">
              Invitaciones creadas
            </h2>
            <p
              data-testid="admin-invite-stats"
              className="tabular-nums text-xs font-medium text-[#8A6526]"
            >
              {invites.length} {invites.length === 1 ? 'invitación' : 'invitaciones'}
            </p>
          </div>

          {invites.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-2xl italic text-[#8D4F5D]">
                Todavía no creaste invitaciones personalizadas
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[#6E5155]">
                Completá el formulario con el nombre de cada familia o amigo para descargar su tarjeta PNG y copiar su enlace digital.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-4" data-testid="admin-invite-list">
              {invites.map((invite) => {
                const inviteUrl = buildGuestInviteUrl(currentUrl, invite, config);
                const waText = buildGuestInviteWhatsAppText(invite, inviteUrl, config);
                const waUrl = buildWhatsAppUrl('', waText);
                const isCopied = copiedId === invite.id;
                const isDownloading = downloadingId === invite.id;

                return (
                  <li
                    key={invite.id}
                    className="rounded-xl border border-[#B58D46]/25 bg-[#FDF8F6] p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-editorial text-2xl font-medium text-[#3A2628] [overflow-wrap:anywhere]">
                          {invite.guestName}
                        </p>
                        {invite.note && (
                          <p className="mt-0.5 text-xs text-[#6E5155] [overflow-wrap:anywhere]">
                            “{invite.note}”
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteInvite(invite.id)}
                        aria-label={`Eliminar invitación de ${invite.guestName}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#6E5155] transition-colors hover:bg-[#F7E3E7] hover:text-[#8D4F5D]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleDownloadGuestPng(invite)}
                        disabled={isDownloading}
                        className="gold-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white shadow-sm whitespace-nowrap disabled:cursor-wait disabled:opacity-75"
                      >
                        {isDownloading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{isDownloading ? 'Generando...' : 'Descargar PNG'}</span>
                      </button>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#246B46] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D5638] whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Enviar enlace</span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            invite.id,
                            inviteUrl,
                            `Enlace digital copiado para ${invite.guestName}.`
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#B58D46]/45 bg-white px-4 py-2 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#F7E3E7]/50 whitespace-nowrap"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
                        )}
                        <span>{isCopied ? 'Enlace copiado' : 'Copiar enlace'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPreviewGuest(inviteUrl)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#B58D46]/30 bg-transparent px-3.5 py-2 text-xs font-medium text-[#8A6526] transition-colors hover:bg-white hover:text-[#3A2628] whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Vista digital</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
