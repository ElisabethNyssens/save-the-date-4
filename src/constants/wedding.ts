import { buildGoogleCalendarUrl, buildIcsDataUrl, buildOutlookCalendarUrl } from "../lib/calendar";

// TODO: personnalisez ces informations
export const COUPLE_NAMES = "Elisabeth & Matthieu";
// Heures de Bruxelles (+02:00 = heure d'été) : sans fuseau, un invité à
// l'étranger verrait l'heure décalée dans son agenda et son compte à rebours.
export const WEDDING_DATE = new Date("2027-07-03T14:00:00+02:00");
export const WEDDING_END = new Date("2027-07-04T15:00:00+02:00");
export const WEDDING_LOCATION = "Bruxelles";

export const WEDDING_DATE_DISPLAY = WEDDING_DATE.toLocaleDateString("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const WEDDING_DATE_DISPLAY_UPPER = WEDDING_DATE_DISPLAY.toUpperCase();

// Affichage sur deux jours (page compte à rebours).
export const WEDDING_DAYS_DISPLAY = "3 & 4 juillet";
export const WEDDING_YEAR_DISPLAY = "2027";

// Un seul événement qui couvre tout le week-end (les liens Google et Outlook ne
// permettent pas d'en créer deux d'un coup) ; le détail des horaires est dans la description.
const calendarEvent = {
  title: `Mariage de ${COUPLE_NAMES} 🥂`,
  start: WEDDING_DATE,
  end: WEDDING_END,
  location: WEDDING_LOCATION,
  details: "Samedi 3 juillet : 14h – 21h\nDimanche 4 juillet : 10h30 – 15h\n\nInvitation à suivre !",
};

export const calendarUrl = buildGoogleCalendarUrl(calendarEvent);
export const icsUrl = buildIcsDataUrl(calendarEvent);
export const outlookUrl = buildOutlookCalendarUrl(calendarEvent);
