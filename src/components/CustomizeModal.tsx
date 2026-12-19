import { useEffect, useState, type FormEvent } from 'react';
import { X, RotateCcw } from 'lucide-react';
import {
  DEFAULT_INVITATION_CONFIG,
  type InvitationConfig,
} from '../types/invitation';
import { sanitizeHttpUrl } from '../utils/access';

interface CustomizeModalProps {
  isOpen: boolean;
  config: InvitationConfig;
  onClose: () => void;
  onSave: (next: InvitationConfig) => void;
}

export function CustomizeModal({
  isOpen,
  config,
  onClose,
  onSave,
}: CustomizeModalProps) {
  const [draft, setDraft] = useState<InvitationConfig>(config);
  const [mapsError, setMapsError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const rawMaps = draft.mapsUrl.trim();
    let cleanMaps = '';
    if (rawMaps) {
      const validated = sanitizeHttpUrl(rawMaps);
      if (!validated) {
        setMapsError('Ingresá un enlace válido que comience con https:// o http://, o dejalo vacío para buscar por dirección.');
        return;
      }
      cleanMaps = validated;
    }
    setMapsError('');
    const cleanPhone = draft.whatsappNumber.trim().replace(/[^\d+\-\s()]/g, '');

    onSave({
      ...draft,
      honoreeName: draft.honoreeName.trim() || DEFAULT_INVITATION_CONFIG.honoreeName,
      eventTitle: draft.eventTitle.trim() || DEFAULT_INVITATION_CONFIG.eventTitle,
      venueName: draft.venueName.trim() || DEFAULT_INVITATION_CONFIG.venueName,
      venueCity: draft.venueCity.trim() || DEFAULT_INVITATION_CONFIG.venueCity,
      dressCode: draft.dressCode.trim() || DEFAULT_INVITATION_CONFIG.dressCode,
      mapsUrl: cleanMaps,
      whatsappNumber: cleanPhone,
      parentsLine: draft.parentsLine.trim(),
      invitationMessage:
        draft.invitationMessage.trim() || DEFAULT_INVITATION_CONFIG.invitationMessage,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personalizar invitación"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#211216]/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#B58D46]/40 bg-[#FDF8F6] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#B58D46]/20 pb-4">
          <div>
            <h2 className="font-editorial text-3xl font-medium text-[#3A2628]">
              Personalizar invitación
            </h2>
            <p className="mt-1 text-xs text-[#6E5155]">
              Los cambios se actualizan al instante en la web, el calendario y las tarjetas PNG.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de personalización"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#B58D46]/30 text-[#3A2628] hover:bg-[#F7E3E7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cfg-name" className="block text-xs font-medium text-[#3A2628]">
                Nombre de la quinceañera
              </label>
              <input
                id="cfg-name"
                type="text"
                value={draft.honoreeName}
                onChange={(e) => setDraft({ ...draft, honoreeName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-title" className="block text-xs font-medium text-[#3A2628]">
                Título del evento
              </label>
              <input
                id="cfg-title"
                type="text"
                value={draft.eventTitle}
                onChange={(e) => setDraft({ ...draft, eventTitle: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cfg-date" className="block text-xs font-medium text-[#3A2628]">
                Fecha y hora
              </label>
              <input
                id="cfg-date"
                type="datetime-local"
                value={draft.eventDateTime}
                onChange={(e) => setDraft({ ...draft, eventDateTime: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-phone" className="block text-xs font-medium text-[#3A2628]">
                WhatsApp anfitriona (Paraguay)
              </label>
              <input
                id="cfg-phone"
                type="tel"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                placeholder="Ej: 0981 123 456"
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cfg-venue" className="block text-xs font-medium text-[#3A2628]">
                Salón / Lugar
              </label>
              <input
                id="cfg-venue"
                type="text"
                value={draft.venueName}
                onChange={(e) => setDraft({ ...draft, venueName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-city" className="block text-xs font-medium text-[#3A2628]">
                Ciudad
              </label>
              <input
                id="cfg-city"
                type="text"
                value={draft.venueCity}
                onChange={(e) => setDraft({ ...draft, venueCity: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cfg-maps" className="block text-xs font-medium text-[#3A2628]">
              Enlace de Google Maps
            </label>
            <input
              id="cfg-maps"
              type="url"
              value={draft.mapsUrl}
              onChange={(e) => {
                setDraft({ ...draft, mapsUrl: e.target.value });
                if (mapsError) {
                  setMapsError('');
                }
              }}
              aria-invalid={Boolean(mapsError)}
              placeholder="https://maps.app.goo.gl/..."
              className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:outline-none"
            />
            {mapsError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#8D4F5D]">
                {mapsError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cfg-dress" className="block text-xs font-medium text-[#3A2628]">
                Código de vestimenta
              </label>
              <input
                id="cfg-dress"
                type="text"
                value={draft.dressCode}
                onChange={(e) => setDraft({ ...draft, dressCode: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-parents" className="block text-xs font-medium text-[#3A2628]">
                Padres o anfitriones (opcional)
              </label>
              <input
                id="cfg-parents"
                type="text"
                value={draft.parentsLine}
                onChange={(e) => setDraft({ ...draft, parentsLine: e.target.value })}
                placeholder="Ej: sus padres y familia"
                className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] placeholder:text-[#9A7E82] focus:border-[#8A6526] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cfg-message" className="block text-xs font-medium text-[#3A2628]">
              Mensaje de bienvenida
            </label>
            <textarea
              id="cfg-message"
              rows={3}
              value={draft.invitationMessage}
              onChange={(e) => setDraft({ ...draft, invitationMessage: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#B58D46]/35 bg-white px-3.5 py-2.5 text-sm text-[#3A2628] focus:border-[#8A6526] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <button
              type="button"
              onClick={() => {
                setDraft(DEFAULT_INVITATION_CONFIG);
                setMapsError('');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#6E5155] hover:text-[#3A2628]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restaurar valores originales</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[#B58D46]/35 bg-white px-5 py-2 text-xs font-medium text-[#3A2628] hover:bg-[#FAF2EE]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="gold-btn cursor-pointer rounded-full px-6 py-2 text-xs font-medium text-white shadow-sm"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
