// resources/js/lib/api.ts
import axios from 'axios';

export const api = axios.create({
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

export type EventDTO = {
  id: number;
  calendar_id: number;
  title: string;
  description?: string | null;
  starts_at: string; // ISO string (UTC from backend)
  ends_at: string;   // ISO string (UTC from backend)
  timezone: string;  // creator/client tz
  all_day: boolean;
  location?: string | null;
  rrule?: string | null;
};

export async function listEvents(calendarId: number, fromISO: string, toISO: string) {
  const { data } = await api.get<EventDTO[]>(`/calendars/${calendarId}/events`, {
    params: { from: fromISO, to: toISO },
  });
  return data;
}

export async function createEvent(payload: Partial<EventDTO>) {
  const { data } = await api.post<EventDTO>('/events', payload);
  return data;
}

export async function updateEvent(id: number, payload: Partial<EventDTO>) {
  const { data } = await api.put<EventDTO>(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id: number) {
  await api.delete(`/events/${id}`);
}
