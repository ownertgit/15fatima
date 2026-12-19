import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  Plus,
  Settings2,
  Trash2,
  Users,
} from 'lucide-react';
import type { GuestInvite, InvitationConfig } from '../types/invitation';
import {
  buildAdminUrl,
  buildGeneralGuestUrl,
  buildGuestInviteUrl,
  buildGuestInviteWhatsAppText,
} from '../utils/access';
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from '../utils/whatsapp';

interface AdminPanelProps {
  config: InvitationConfig;
  invites: GuestInvite[];
  currentUrl: string;
  onAddInvite: (invite: GuestInvite) => void;
  onDeleteInvite: (id: string) => void;
  onOpenCustomize: () => void;
  onPreviewGuest: (inviteUrl: string) => void;
  onExitToPublic: () => void;
  onNotify: (message: string) => void;
}

export function AdminPanel({
  config,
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
  const [passesInput, setPassesInput] = useState('2');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const adminUrl = buildAdminUrl(currentUrl);
  const generalGuestUrl = buildGeneralGuestUrl(currentUrl, config);
  const normalizedPhone = normalizeWhatsAppNumber(config.whatsappNumber);
  const totalPasses = invites.reduce((sum, item) => sum + item.passes, 0);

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
    const parsedPasses = Number.parseInt(passesInput, 10);
    const clampedPasses = Number.isFinite(parsedPasses)
      ? Math.max(1, Math.min(20, parsedPasses))
      : 1;
    const invite: GuestInvite = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      guestName: cleanName,
      passes: clampedPasses,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };
    onAddInvite(invite);
    setGuestName('');
    setPassesInput('2');
    setNote('');
    onNotify(`Invitación creada para ${cleanName}.`);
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
            Creá enlaces únicos para cada invitado o familia con sus pases reservados. Cada enlace funciona directo en cualquier celular y muestra solo la invitación personal.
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
            Guardalo para vos. Desde este enlace podés crear invitaciones, editar la fiesta y descargar tarjetas. No lo compartas con los invitados.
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
            Ideal para grupos grandes. Abre la invitación limpia sin botones de edición ni herramientas de administración.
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

      {/* Warning banner only when WhatsApp isn't set yet */}
      {!normalizedPhone && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B58D46]/35 bg-[#FAF2EE] px-5 py-3.5">
          <p className="text-xs text-[#5E4448] sm:text-sm">
            Configurá tu número de WhatsApp en <strong className="font-semibold text-[#3A2628]">Datos del evento</strong> para que las confirmaciones de los invitados lleguen directo a tu chat.
          </p>
          <button
            type="button"
            onClick={onOpenCustomize}
            className="cursor-pointer text-xs font-semibold text-[#8A6526] underline underline-offset-4 hover:text-[#3A2628] whitespace-nowrap"
          >
            Configurar WhatsApp ahora
          </button>
        </div>
      )}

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
            Generá un enlace especial con el nombre y cantidad de pases de cada invitado.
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
              <label htmlFor="adm-guest-passes" className="block text-sm font-medium text-[#3A2628]">
                Pases reservados
              </label>
              <input
                id="adm-guest-passes"
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                value={passesInput}
                onChange={(e) => setPassesInput(e.target.value)}
                onBlur={() => {
                  const parsed = Number.parseInt(passesInput, 10);
                  const clamped = Number.isFinite(parsed)
                    ? Math.max(1, Math.min(20, parsed))
                    : 1;
                  setPassesInput(String(clamped));
                }}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] px-4 py-2.5 text-sm tabular-nums text-[#3A2628] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
              />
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

            <button
              type="submit"
              className="gold-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white shadow-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Generar enlace de invitado</span>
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
              {invites.length} {invites.length === 1 ? 'invitación' : 'invitaciones'} · {totalPasses}{' '}
              {totalPasses === 1 ? 'pase' : 'pases'}
            </p>
          </div>

          {invites.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-2xl italic text-[#8D4F5D]">
                Todavía no creaste enlaces personalizados
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[#6E5155]">
                Completá el formulario con el nombre de cada familia o amigo para generar su invitación personal lista para enviar por WhatsApp.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-4" data-testid="admin-invite-list">
              {invites.map((invite) => {
                const inviteUrl = buildGuestInviteUrl(currentUrl, invite, config);
                const waText = buildGuestInviteWhatsAppText(invite, inviteUrl, config);
                const waUrl = buildWhatsAppUrl('', waText);
                const isCopied = copiedId === invite.id;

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
                        <p className="mt-0.5 text-xs text-[#6E5155] [overflow-wrap:anywhere]">
                          {invite.passes === 1
                            ? '1 pase reservado'
                            : `${invite.passes} pases reservados`}
                          {invite.note && ` · "${invite.note}"`}
                        </p>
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
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#246B46] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D5638] whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Enviar por WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            invite.id,
                            inviteUrl,
                            `Enlace copiado para ${invite.guestName}.`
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
                        <span>Vista invitado</span>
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
