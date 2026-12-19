export type CardStyleId = 'clasica' | 'rosa' | 'gala';
export type CardFormat = 'story' | 'feed';

export interface InvitationConfig {
  honoreeName: string;
  eventTitle: string;
  eventDateTime: string; // Local ISO string YYYY-MM-DDTHH:mm
  venueName: string;
  venueCity: string;
  mapsUrl: string;
  dressCode: string;
  invitationMessage: string;
  parentsLine: string;
  whatsappNumber: string; // Optional host WhatsApp number (Paraguay digits e.g. 595981123456)
}

export interface GalleryPhoto {
  id: string;
  src: string;
  caption: string;
  subtitle: string;
  isPrimary?: boolean;
  addedAt: string;
}

export interface RsvpRecord {
  id: string;
  guestName: string;
  attendance: 'attending' | 'declining';
  message: string;
  createdAt: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  detail: string;
}

export interface GuestInvite {
  id: string;
  guestName: string;
  note: string;
  createdAt: string;
}

export const PRIMARY_PORTRAIT_URL = '/assets/aistudio/IMG-20261218-WA0012_0cf5a8a7.jpg';
export const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/5NDnsLUCfZmniaH39';
export const DEFAULT_WHATSAPP_NUMBER = '+595 981 624992';

export const DEFAULT_INVITATION_CONFIG: InvitationConfig = {
  honoreeName: 'Fatima Arami',
  eventTitle: 'Mis XV Años',
  eventDateTime: '2026-12-29T21:00',
  venueName: "Cooperativa Ñande Mba'e",
  venueCity: 'Limpio, Paraguay',
  mapsUrl: DEFAULT_MAPS_URL,
  dressCode: 'Elegante / Gala',
  invitationMessage:
    'Hay momentos en la vida que son mágicos por sí solos, pero compartirlos con las personas que más quiero los vuelve inolvidables. Te espero para celebrar juntos una noche llena de alegría, brillo y sueños por cumplir.',
  parentsLine: '',
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
};

export const DEFAULT_SCHEDULE: ScheduleItem[] = [
  {
    time: '21:00 hs',
    title: 'Recepción y bienvenida',
    detail: 'Ingreso de invitados, cóctel de recepción y sesión de fotografías.',
  },
  {
    time: '22:00 hs',
    title: 'Entrada y vals',
    detail: 'Momento central de la noche junto a familiares y amigos.',
  },
  {
    time: '22:45 hs',
    title: 'Brindis y pastel',
    detail: 'Palabras especiales, brindis en honor a Fatima Arami y corte de torta.',
  },
  {
    time: '23:30 hs',
    title: 'Cena y fiesta',
    detail: 'Música en vivo, pista de baile y celebración hasta el amanecer.',
  },
];
