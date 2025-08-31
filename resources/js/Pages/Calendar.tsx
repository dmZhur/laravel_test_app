import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
//import { Head, useForm } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import CalendarView from '@/Components/CalendarView';

type CalendarSummary = { id: number; name?: string | null; color?: string | null };
type Props = { calendars?: CalendarSummary[]; defaultCalendarId?: number | null };

export default function Calendar({ calendars = [], defaultCalendarId = null }: Props) {
  const activeCalendarId =
    defaultCalendarId ?? (calendars.length ? calendars[0].id : null);

  // form to create a calendar
  // const { data, setData, post, processing, reset, errors } = useForm({
  //   name: 'Personal',
  //   color: '#3b82f6', // Tailwind blue-600
  // });

  // const createCalendar = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   post(route('calendars.store'), {
  //     onSuccess: () => reset(), // page will re-render with the new calendar
  //   });
  // };

  return (
    <AuthenticatedLayout
      header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Calendar</h2>}
    >
      <Head title="Calendar" />
      <div className="py-12">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
            <div className="p-6 text-gray-900">
              {/* {!activeCalendarId ? (
                <div className="space-y-4">
                  <p>No calendars yet.</p>
                  <form onSubmit={createCalendar} className="flex flex-wrap items-end gap-3">
                    <label className="block">
                      <span className="mb-1 block text-sm">Name</span>
                      <input
                        className="rounded border px-3 py-2"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm">Color</span>
                      <input
                        type="text"
                        className="rounded border px-3 py-2"
                        value={data.color}
                        onChange={(e) => setData('color', e.target.value)}
                        placeholder="#3b82f6"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={processing || !data.name.trim()}
                      className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                      Create calendar
                    </button>
                  </form>
                  {errors.name && <p className="text-sm text-rose-600">{errors.name}</p>}
                  {errors.color && <p className="text-sm text-rose-600">{errors.color}</p>}
                </div>
              ) : (
                <CalendarView calendarId={activeCalendarId} />
              )} */}
              {activeCalendarId ? <CalendarView calendarId={activeCalendarId} /> : null}
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
