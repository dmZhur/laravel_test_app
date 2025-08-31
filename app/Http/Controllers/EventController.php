<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use App\Models\Event;
use Carbon\Carbon;
use DateTimeZone;
use Illuminate\Http\Request;

class EventController extends Controller
{
    /**
     * GET /calendars/{calendar}/events?from=ISO&to=ISO
     * Return events in a date range for a calendar the user owns.
     */
    public function index($calendarId, Request $request)
    {
        $calendar = Calendar::ownedBy(auth()->id())->findOrFail($calendarId);

        $from = $request->query('from')
            ? Carbon::parse($request->query('from'))->utc()
            : now()->startOfMonth()->utc();

        $to = $request->query('to')
            ? Carbon::parse($request->query('to'))->utc()
            : now()->endOfMonth()->utc();

        return $calendar->events()
            ->whereBetween('starts_at', [$from, $to])
            ->orderBy('starts_at')
            ->get();
    }

    /**
     * POST /events
     * Create an event in a calendar owned by the user.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'calendar_id' => ['required','integer','exists:calendars,id'],
            'title'       => ['required','string','max:255'],
            'description' => ['nullable','string'],
            'starts_at'   => ['required','date'], // ISO from client (local time)
            'ends_at'     => ['required','date','after:starts_at'],
            'timezone'    => ['required','timezone'], // e.g. "Europe/Amsterdam"
            'all_day'     => ['sometimes','boolean'],
            'location'    => ['nullable','string','max:255'],
            'rrule'       => ['nullable','string','max:255'], // optional recurrence string
        ]);

        // Ownership: ensure calendar belongs to current user
        $calendar = Calendar::ownedBy(auth()->id())->findOrFail($data['calendar_id']);

        // Normalize to UTC using provided timezone
        $tz = new DateTimeZone($data['timezone']);
        $data['starts_at'] = Carbon::parse($data['starts_at'], $tz)->utc();
        $data['ends_at']   = Carbon::parse($data['ends_at'],   $tz)->utc();

        $event = $calendar->events()->create($data);

        return response()->json($event, 201);
    }

    /**
     * PUT /events/{event}
     * Update an event (ownership enforced through its calendar).
     */
    public function update(Request $request, Event $event)
    {
        // Ownership check
        abort_unless($event->calendar->user_id === auth()->id(), 403);

        $data = $request->validate([
            'calendar_id' => ['sometimes','integer','exists:calendars,id'],
            'title'       => ['sometimes','string','max:255'],
            'description' => ['nullable','string'],
            'starts_at'   => ['sometimes','date'],
            'ends_at'     => ['sometimes','date','after:starts_at'],
            'timezone'    => ['required','timezone'], // always require timezone to re-normalize
            'all_day'     => ['sometimes','boolean'],
            'location'    => ['nullable','string','max:255'],
            'rrule'       => ['nullable','string','max:255'],
        ]);

        // if moving to another calendar, ensure the new one is also owned by the user
        if (isset($data['calendar_id'])) {
            $newCalendar = Calendar::ownedBy(auth()->id())->findOrFail($data['calendar_id']);
            $event->calendar()->associate($newCalendar);
        }

        $tz = new DateTimeZone($data['timezone']);
        if (isset($data['starts_at'])) $data['starts_at'] = Carbon::parse($data['starts_at'], $tz)->utc();
        if (isset($data['ends_at']))   $data['ends_at']   = Carbon::parse($data['ends_at'],   $tz)->utc();

        $event->fill($data)->save();

        return $event->refresh();
    }

    /**
     * DELETE /events/{event}
     */
    public function destroy(Event $event)
    {
        abort_unless($event->calendar->user_id === auth()->id(), 403);
        $event->delete();
        return response()->noContent();
    }

    /**
     * GET /events/{event}.ics
     * Optional: single-event ICS download.
     */
    public function ics(Event $event)
    {
        abort_unless($event->calendar->user_id === auth()->id(), 403);

        $ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//YourApp//Calendar//EN\r\n";
        $ics .= "BEGIN:VEVENT\r\n";
        $ics .= "UID:event-{$event->id}@yourapp\r\n";
        $ics .= "DTSTAMP:" . $event->created_at->utc()->format('Ymd\THis\Z') . "\r\n";
        $ics .= "DTSTART:" . $event->starts_at->format('Ymd\THis\Z') . "\r\n";
        $ics .= "DTEND:"   . $event->ends_at->format('Ymd\THis\Z') . "\r\n";
        $ics .= "SUMMARY:" . addcslashes($event->title, ",;") . "\r\n";
        if ($event->location) $ics .= "LOCATION:" . addcslashes($event->location, ",;") . "\r\n";
        if ($event->rrule)    $ics .= "RRULE:{$event->rrule}\r\n";
        $ics .= "END:VEVENT\r\nEND:VCALENDAR\r\n";

        return response($ics, 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => "attachment; filename=event-{$event->id}.ics"
        ]);
    }
}
