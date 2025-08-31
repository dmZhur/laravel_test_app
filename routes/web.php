<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\TaskController;
use App\Models\Task;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Auth-protected area
Route::middleware(['auth', 'verified'])->group(function () {
    // Route::get('/dashboard', function () {
    //     return Inertia::render('Dashboard', [
    //         'tasks' => Task::orderBy('created_at', 'desc')
    //             ->get(['id', 'title', 'completed']),
    //     ]);
    // })->name('dashboard');
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard', [
            'tasks' => \App\Models\Task::ownedBy(auth()->id())
                ->orderBy('created_at', 'desc')
                ->get(['id', 'title', 'completed']),
        ]);
    })->name('dashboard');

    Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');
    
    Route::patch('/tasks/{task}/complete', [TaskController::class, 'complete'])->name('tasks.complete');
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');

    // Calendar page (Inertia)
    Route::get('/calendar', [CalendarController::class, 'index'])->name('calendar.index');

    // Optional: create/delete calendars (if you expose UI for this)
    Route::post('/calendars', [CalendarController::class, 'store'])->name('calendars.store');
    Route::delete('/calendars/{calendar}', [CalendarController::class, 'destroy'])->name('calendars.destroy');

    // Events API (appointments)
    Route::get('/calendars/{calendar}/events', [EventController::class, 'index'])->name('events.index');
    Route::post('/events', [EventController::class, 'store'])->name('events.store');
    Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
    Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
    Route::get('/events/{event}.ics', [EventController::class, 'ics'])->name('events.ics');

    // Profile routes
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
