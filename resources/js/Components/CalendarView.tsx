// resources/js/Components/CalendarView.tsx
import { useCallback, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin, {  EventResizeDoneArg } from '@fullcalendar/interaction';
import { listEvents, updateEvent, EventDTO } from '@/lib/api';
import EventModal from './EventModal';

type Props = { calendarId: number };

export default function CalendarView({ calendarId }: Props) {
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [range, setRange] = useState<{ start: string; end: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<EventDTO> | null>(null);

  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

  const refresh = useCallback(async (startISO: string, endISO: string) => {
    const data = await listEvents(calendarId, startISO, endISO);
    setEvents(data);
  }, [calendarId]);

  const onDatesSet = useCallback(async (arg: any) => {
    const startISO = arg.start.toISOString();
    const endISO = arg.end.toISOString();
    setRange({ start: startISO, end: endISO });
    await refresh(startISO, endISO);
  }, [refresh]);

  const onSelect = (sel: any) => {
    setEditing({
      calendar_id: calendarId,
      title: '',
      all_day: sel.allDay,
      starts_at: sel.startStr,
      ends_at: sel.endStr,
      timezone: tz,
    });
    setModalOpen(true);
  };

  const onEventClick = (e: any) => {
    const found = events.find(ev => ev.id === Number(e.event.id));
    if (!found) return;
    setEditing(found);
    setModalOpen(true);
  };

  const onDrop = async (e: any) => {
    const id = Number(e.event.id);
    await updateEvent(id, {
      starts_at: e.event.start?.toISOString(),
      ends_at: (e.event.end ?? e.event.start)?.toISOString(),
      all_day: e.event.allDay,
      timezone: tz,
    });
    range && refresh(range.start, range.end);
  };

  const onResize = async (e: EventResizeDoneArg) => {
    const id = Number(e.event.id);
    await updateEvent(id, {
      starts_at: e.event.start?.toISOString(),
      ends_at: e.event.end?.toISOString(),
      timezone: tz,
    });
    range && refresh(range.start, range.end);
  };

  return (
    <div className="calendar-wrap">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        timeZone="local"// render in user's local tz
        selectable
        editable
        selectMirror
        dayMaxEvents
        height="auto"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events.map(e => ({
          id: String(e.id),
          title: e.title,
          start: e.starts_at,
          end: e.ends_at,
          allDay: e.all_day,
          extendedProps: { location: e.location, description: e.description }
        }))}
        datesSet={onDatesSet}
        select={onSelect}
        eventClick={onEventClick}
        eventDrop={onDrop}
        eventResize={onResize}
      />

      <EventModal
        open={modalOpen}
        initial={editing ?? undefined}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        onSaved={() => range && refresh(range.start, range.end)}
      />
    </div>
  );
}
