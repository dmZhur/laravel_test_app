// resources/js/Components/EventModal.tsx
import { useEffect, useState } from 'react';
import { createEvent, updateEvent, deleteEvent, EventDTO } from '@/lib/api';

type Props = {
  open: boolean;
  initial?: Partial<EventDTO>;// if id present => edit
  onClose: () => void;
  onSaved: () => void;// refresh calendar after save
};

export default function EventModal({ open, initial, onClose, onSaved }: Props) {
  const isEdit = !!initial?.id;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [allDay, setAllDay] = useState(!!initial?.all_day);
  const [starts, setStarts] = useState(toLocalInput(initial?.starts_at));
  const [ends, setEnds] = useState(toLocalInput(initial?.ends_at));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(initial?.title ?? '');
    setLocation(initial?.location ?? '');
    setDescription(initial?.description ?? '');
    setAllDay(!!initial?.all_day);
    setStarts(toLocalInput(initial?.starts_at));
    setEnds(toLocalInput(initial?.ends_at));
  }, [initial, open]);

  if (!open) return null;

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<EventDTO> = {
        calendar_id: initial?.calendar_id!,
        title,
        location: location || null,
        description: description || null,
        all_day: allDay,
        starts_at: fromLocalInput(starts),
        ends_at: fromLocalInput(ends),
        timezone,
      };
      if (isEdit && initial?.id) {
        await updateEvent(initial.id, payload);
      } else {
        await createEvent(payload);
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!isEdit || !initial?.id) return;
    if (!confirm('Delete this event?')) return;
    
    await deleteEvent(initial.id);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <form onSubmit={save} className="w-full max-w-md rounded-xl bg-white p-4 shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{isEdit ? 'Edit Event' : 'New Event'}</h3>
          <button type="button" onClick={onClose} className="text-gray-500">✕</button>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm">Title 123</span>
          <input className="w-full rounded border px-3 py-2" value={title} onChange={e=>setTitle(e.target.value)} required />
        </label>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm">Starts</span>
            <input type="datetime-local" className="w-full rounded border px-3 py-2"
              value={starts} onChange={e=>setStarts(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Ends</span>
            <input type="datetime-local" className="w-full rounded border px-3 py-2"
              value={ends} onChange={e=>setEnds(e.target.value)} required />
          </label>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm">Location</span>
          <input className="w-full rounded border px-3 py-2" value={location} onChange={e=>setLocation(e.target.value)} />
        </label>

        <label className="mb-4 inline-flex items-center gap-2">
          <input type="checkbox" checked={allDay} onChange={e=>setAllDay(e.target.checked)} />
          <span className="text-sm">All day</span>
        </label>

        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {isEdit && initial?.id && (
              <a className="underline" href={`/events/${initial.id}.ics`}>Download .ics</a>
            )}
          </div>
          <div className="flex gap-2">
            {isEdit && (
              <button type="button" onClick={remove} className="rounded bg-rose-600 px-3 py-2 text-white">
                Delete
              </button>
            )}
            <button disabled={saving} className="rounded bg-indigo-600 px-3 py-2 text-white">
              {saving ? 'Saving…' : (isEdit ? 'Save' : 'Create')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function toLocalInput(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(local: string) {
  // treat as local time, send ISO; backend converts using provided timezone
  return new Date(local).toISOString();
}
