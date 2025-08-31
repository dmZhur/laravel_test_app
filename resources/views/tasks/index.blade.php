<!DOCTYPE html>
<html>
<head>
    <title>Laravel To-Do App</title>
</head>
<body>
    <h1>My Tasks</h1>

    <form action="/tasks" method="POST">
        @csrf
        <input type="text" name="title" placeholder="New Task">
        <button type="submit">Add</button>
    </form>

    <ul>
        @foreach ($tasks as $task)
            <li>
                @if ($task->completed)
                    <s>{{ $task->title }}</s>
                @else
                    {{ $task->title }}
                    <form action="/tasks/{{ $task->id }}/complete" method="POST" style="display:inline">
                        @csrf
                        <button type="submit">Mark as Done</button>
                    </form>
                @endif
                <form action="/tasks/{{ $task->id }}" method="POST" style="display:inline">
                    @csrf
                    @method('DELETE')
                    <button type="submit">Delete</button>
                </form>
            </li>
        @endforeach
    </ul>
</body>
</html>
