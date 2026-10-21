type CalendarEventInput = {
  title: string
  start: Date
  end: Date
  location?: string
  details?: string
}

function formatGoogleCalendarDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

export function buildGoogleCalendarUrl({
  title,
  start,
  end,
  location,
  details,
}: CalendarEventInput): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatGoogleCalendarDate(start)}/${formatGoogleCalendarDate(end)}`,
  })

  if (location) params.set('location', location)
  if (details) params.set('details', details)

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function buildOutlookCalendarUrl({
  title,
  start,
  end,
  location,
  details,
}: CalendarEventInput): string {
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
  })

  if (location) params.set('location', location)
  if (details) params.set('body', details)

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

function escapeIcsText(text: string): string {
  return text.replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
}

export function buildIcsDataUrl({
  title,
  start,
  end,
  location,
  details,
}: CalendarEventInput): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Save the date//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${start.getTime()}@save-the-date`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeIcsText(title)}`,
  ]

  if (location) lines.push(`LOCATION:${escapeIcsText(location)}`)
  if (details) lines.push(`DESCRIPTION:${escapeIcsText(details)}`)

  lines.push('END:VEVENT', 'END:VCALENDAR')

  const content = lines.join('\r\n')
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`
}
