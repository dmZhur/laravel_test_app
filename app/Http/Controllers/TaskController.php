<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use App\Models\Task;

// class TaskController extends Controller
// {
//     public function index()
//     {
//         $tasks = Task::all();
//         return view('tasks.index', compact('tasks'));
//     }

//     public function store(Request $request)
//     {
//         $request->validate([
//             'title' => 'required|max:255'
//         ]);

//         Task::create(['title' => $request->title]);
//         return redirect('/');
//     }

//     public function complete(Task $task)
//     {
//         $task->completed = true;
//         $task->save();
//         return redirect('/');
//     }

//     public function destroy(Task $task)
//     {
//         $task->delete();
//         return redirect('/');
//     }
// }

class TaskController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
        ]);

        Task::create([
            'title' => $validated['title'],
            'completed' => false,
            'user_id' => $request->user()->id, // if you add per-user tasks
        ]);

        return back()->with('status', 'Task added');
    }

    public function complete(Task $task): RedirectResponse
    {
        $task->update(['completed' => true]);
        return back()->with('status', 'Task completed');
    }

    public function destroy(Task $task): RedirectResponse
    {
        $task->delete();
        return back()->with('status', 'Task deleted');
    }
}
