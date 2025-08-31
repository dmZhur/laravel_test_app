<?php

namespace App\Http\Controllers;

use App\Models\Calendar;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CalendarController extends Controller
{
    // public function index()
    // {
    //     $calendars = Calendar::ownedBy(auth()->id())
    //         ->orderBy('name')
    //         ->get(['id','name','color']);

    //     return Inertia::render('Calendar', [
    //         'calendars' => $calendars,
    //         'defaultCalendarId' => optional($calendars->first())->id,
    //     ]);
    // }
    // app/Http/Controllers/CalendarController.php
    public function index()
    {
        $userId = auth()->id();

        // ensure the user has at least one calendar
        $first = \App\Models\Calendar::ownedBy($userId)->first();
        if (!$first) {
            $first = \App\Models\Calendar::create([
                'user_id' => $userId,
                'name'    => 'Personal',
                'color'   => '#3b82f6', // any default color you like
            ]);
        }

        $calendars = \App\Models\Calendar::ownedBy($userId)
            ->orderBy('name')
            ->get(['id','name','color']);

        return \Inertia\Inertia::render('Calendar', [
            'calendars' => $calendars,
            'defaultCalendarId' => $first->id, // guarantee one exists
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'  => ['required','string','max:255'],
            'color' => ['nullable','string','max:20'],
        ]);

        Calendar::create([
            'name'    => $validated['name'],
            'color'   => $validated['color'] ?? null,
            'user_id' => $request->user()->id, // set owner automatically
        ]);

        return back()->with('status', 'Calendar created');
    }

    public function destroy(Calendar $calendar)
    {
        // enforce ownership
        abort_unless($calendar->user_id === auth()->id(), 403);

        $calendar->delete();

        return back()->with('status', 'Calendar deleted');
    }
}
