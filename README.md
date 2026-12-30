# Taskflow

Taskflow is a lightweight, responsive to-do list built with vanilla HTML, CSS, and JavaScript. It lets you create, search, filter, edit, complete, and delete tasks in your browser.

## Features

- Add tasks quickly with the input or the Enter key
- Set an optional due date and time
- Enable browser or in-page reminders
- Mark tasks as active or completed
- Edit task text inline
- Filter tasks by **All**, **Active**, or **Completed**
- Search tasks by name
- Clear all completed tasks
- Persist tasks in browser `localStorage'
- Automatic migration of legacy `myTasks` data
- Responsive layout and reduced-motion support

## Getting Started

No build step or dependencies are required.

1. Open `index.html` in a modern browser.
2. Enter a task in the input field.
3. Optionally choose a due date and enable the reminder.
4. Click **Add task** or press Enter.

For a local development server, you can run one from the project directory. For example:

powershell
python -m http.server 8000


Then open `http://localhost:8000` in your browser.

## Reminders

Reminders can use browser notifications when notification permission is granted. Otherwise, Taskflow displays an in-page toast while the page is open.

The reminder system checks for due tasks every 15 seconds. A reminder is marked as notified after it appears, and tasks are only notified once. Reminders require a future due date and time.

## Data Storage

Tasks are stored locally in the browser under the `taskflowTasks` local storage key. No account or backend is required.

## Project Files

- `index.html` - page structure and controls
- `style.css` - layout, theme, responsive styles, and accessibility states
- `script.js` - task management, filtering, persistence, editing, and reminders