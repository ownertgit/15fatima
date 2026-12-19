import { useState, type FormEvent } from 'react';
import { Check, ChevronDown, Copy, ExternalLink, MessageCircle, Trash2 } from 'lucide-react';
import type { InvitationConfig, RsvpRecord } from '../types/invitation';
import {
  buildRsvpWhatsAppMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from '../utils/whatsapp';

interface RsvpSectionProps {
  config: InvitationConfig;
  rsvps: RsvpRecord[];
  onAddRsvp: (record: RsvpRecord) => void;
  onDeleteRsvp: (id: string) => void;
  onOpenCustomize: () => void;
  onNotify: (message: string) => void;
  isGuestView?: boolean;
  initialGuestName?: string;
  reservedPasses?: number;
}

export function RsvpSection({
  config,
  rsvps,
  onAddRsvp,
  onDeleteRsvp,
  onOpenCustomize,
  onNotify,
  isGuestView = false,
  initialGuestName = '',
  reservedPasses,
}: RsvpSectionProps) {
  const [guestName, setGuestName] = useState(initialGuestName);
  const [guestsCount, setGuestsCount] = useState(reservedPasses ?? 1);
  const [attendance, setAttendance] = useState<'attending' | 'declining'>('attending');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [lastPrepared, setLastPrepared] = useState<RsvpRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const maxSelectPasses = reservedPasses && reservedPasses > 0 ? reservedPasses : 8;
  const passOptions = Array.from({ length: maxSelectPasses }, (_, i) => i + 1);

  const normalizedHostPhone = normalizeWhatsAppNumber(config.whatsappNumber);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    if (!cleanName) {
      setError('Por favor ingresá tu nombre y apellido para confirmar.');
      return;
    }

    setError('');
    const record: RsvpRecord = {
      id: `rsvp-${Date.now()}`,
      guestName: cleanName,
      guestsCount: attendance === 'attending' ? guestsCount : 0,
      attendance,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    onAddRsvp(record);
    setLastPrepared(record);
    setGuestName('');
    setMessage('');
    onNotify(`Confirmación preparada para ${cleanName}.`);
  };

  const previewInput = lastPrepared ?? {
    guestName: guestName.trim() || 'Tu nombre',
    guestsCount,
    attendance,
    message: message.trim(),
  };

  const whatsAppText = buildRsvpWhatsAppMessage(config, previewInput);
  const whatsAppUrl = buildWhatsAppUrl(config.whatsappNumber, whatsAppText);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsAppText);
      setCopied(true);
      onNotify('Mensaje de confirmación copiado.');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      onNotify('No se pudo copiar el mensaje.');
    }
  };

  const totalAttendingPeople = rsvps
    .filter((r) => r.attendance === 'attending')
    .reduce((sum, r) => sum + r.guestsCount, 0);

  return (
    <section
      id="asistencia"
      className="border-t border-[#B58D46]/20 bg-[#F7E3E7]/45 py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8A6526]">
            Confirmación de asistencia
          </p>
          <h2
            className="mt-2 font-editorial text-[clamp(2.1rem,4vw,3.15rem)] leading-tight font-medium text-[#3A2628]"
            style={{ textWrap: 'balance' }}
          >
            Confirmá tu presencia por WhatsApp
          </h2>
          <p className="mt-2 text-sm text-[#6E5155] sm:text-base">
            Completá tus datos para generar el mensaje listo para enviar y celebrar juntos esta noche especial.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* RSVP Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-[#B58D46]/30 bg-white p-7 shadow-[0_18px_50px_-34px_rgba(92,50,60,0.28)] sm:p-9 lg:col-span-7"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-sm font-medium text-[#3A2628]"
                >
                  Nombre y apellido <span className="text-[#8D4F5D]">*</span>
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (error) {
                      setError('');
                    }
                  }}
                  placeholder="Ej: María López"
                  className="mt-2 w-full rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] px-4 py-3 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
                />
                {error && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#8D4F5D]">
                    {error}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-sm font-medium text-[#3A2628]">
                    ¿Podrás asistir?
                  </span>
                  <div className="mt-2 flex rounded-xl border border-[#B58D46]/30 bg-[#FAF2EE] p-1">
                    <button
                      type="button"
                      onClick={() => setAttendance('attending')}
                      className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        attendance === 'attending'
                          ? 'bg-[#3A2628] text-[#FDF8F6] shadow-sm'
                          : 'text-[#6E5155] hover:text-[#3A2628]'
                      }`}
                    >
                      Sí, asistiré
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance('declining')}
                      className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        attendance === 'declining'
                          ? 'bg-[#8D4F5D] text-white shadow-sm'
                          : 'text-[#6E5155] hover:text-[#3A2628]'
                      }`}
                    >
                      No podré ir
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-sm font-medium text-[#3A2628]"
                  >
                    Cantidad de personas
                  </label>
                  <div className="relative mt-2">
                    <select
                      id="rsvp-guests"
                      value={guestsCount}
                      disabled={attendance === 'declining'}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full appearance-none rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] py-2.5 pr-10 pl-4 text-sm text-[#3A2628] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45 disabled:opacity-50"
                    >
                      {passOptions.map((n) => (
                        <option key={n} value={n}>
                          {n === 1 ? '1 persona' : `${n} personas`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8A6526]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-sm font-medium text-[#3A2628]"
                >
                  Mensaje o buenos deseos para {config.honoreeName} (opcional)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escribí un saludo especial o indicá si hay alguna restricción alimentaria..."
                  className="mt-2 w-full rounded-xl border border-[#B58D46]/35 bg-[#FDF8F6] px-4 py-3 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D8BE86]/45"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="submit"
                  className="gold-btn inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6526]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Preparar confirmación</span>
                </button>

                {!isGuestView && (
                  <button
                    type="button"
                    onClick={onOpenCustomize}
                    className="cursor-pointer text-xs font-medium text-[#8A6526] underline underline-offset-4 transition-colors hover:text-[#3A2628]"
                  >
                    {normalizedHostPhone
                      ? `WhatsApp configurado: +${normalizedHostPhone}`
                      : 'Configurar número de WhatsApp'}
                  </button>
                )}
              </div>
            </div>

            {lastPrepared && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-[#B58D46]/35 bg-[#FAF2EE] p-4"
              >
                <p className="text-sm font-semibold text-[#3A2628]">
                  Confirmación lista para {lastPrepared.guestName}
                </p>
                <p className="mt-1 text-xs text-[#6E5155]">
                  Tocá el botón para abrir WhatsApp con el mensaje ya redactado.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#246B46] px-5 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#1D5638] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Enviar por WhatsApp</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B58D46]/45 bg-white px-4 py-2.5 text-xs font-medium text-[#3A2628] transition-colors hover:bg-[#F7E3E7]/50 whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#8A6526]" aria-hidden="true" />
                    )}
                    <span>{copied ? 'Copiado' : 'Copiar mensaje'}</span>
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Right column: Live WhatsApp preview + Confirmed guest summary */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#B58D46]/30 bg-[#FDF8F6] p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-2xl font-medium text-[#3A2628]">
                  Vista previa del mensaje
                </h3>
                <MessageCircle className="h-4 w-4 text-[#8A6526]" aria-hidden="true" />
              </div>
              <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-[#B58D46]/20 bg-white p-4 font-sans text-xs leading-relaxed text-[#4A3236]">
                {whatsAppText}
              </pre>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#246B46]/35 bg-[#246B46] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D5638]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Abrir WhatsApp ahora</span>
              </a>
            </div>

            {!isGuestView && (
              <div className="rounded-2xl border border-[#B58D46]/25 bg-white/85 p-6">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#B58D46]/20 pb-3">
                  <h3 className="font-editorial text-2xl font-medium text-[#3A2628]">
                    Confirmaciones guardadas
                  </h3>
                  <span
                    data-testid="rsvp-total-count"
                    className="tabular-nums text-xs font-medium text-[#8A6526]"
                  >
                    {totalAttendingPeople} {totalAttendingPeople === 1 ? 'lugar' : 'lugares'}
                  </span>
                </div>

                {rsvps.length === 0 ? (
                  <p className="mt-4 text-sm text-[#6E5155]">
                    Todavía no hay confirmaciones registradas en este dispositivo. Cuando alguien complete el formulario aparecerá aquí.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#B58D46]/15" data-testid="rsvp-list">
                    {rsvps.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-start justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#3A2628]">
                            {entry.guestName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6E5155]">
                            {entry.attendance === 'attending'
                              ? `Asistirá · ${entry.guestsCount} ${entry.guestsCount === 1 ? 'persona' : 'personas'}`
                              : 'No podrá asistir'}
                          </p>
                          {entry.message && (
                            <p className="mt-1 text-xs italic text-[#8D4F5D]">
                              “{entry.message}”
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteRsvp(entry.id)}
                          aria-label={`Eliminar confirmación de ${entry.guestName}`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#6E5155] transition-colors hover:bg-[#F7E3E7] hover:text-[#8D4F5D]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
