
import { CalendarEvent } from '../types';

const formatDateToICS = (dateStr: string): string => {
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = date.getUTCDate().toString().padStart(2, '0');
  return `${year}${month}${day}`;
};

export const downloadIcsFile = (event: CalendarEvent) => {
  const startDate = formatDateToICS(event.event_start_date);
  const endDateObj = new Date(event.event_start_date);
  endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
  const endDate = formatDateToICS(endDateObj.toISOString().split('T')[0]);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PhDPlannerAI//EN',
    'BEGIN:VEVENT',
    `UID:${new Date().toISOString()}@phd-planner.ai`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:.]/g, '')}Z`,
    `DTSTART;VALUE=DATE:${startDate}`,
    `DTEND;VALUE=DATE:${endDate}`,
    `SUMMARY:${event.event_summary}`,
    `DESCRIPTION:${event.event_description.replace(/\n/g, '\\n')}`,
    `LOCATION:${event.event_location}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const fileName = `${event.event_summary.replace(/[^a-zA-Z0-9]/g, '_')}.ics`;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
