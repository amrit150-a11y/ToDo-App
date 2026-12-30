
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const dueInput = document.getElementById("dueInput");
const reminderToggle = document.getElementById("reminderToggle");
const reminderLabel = document.getElementById("reminderLabel");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const allCount = document.getElementById("allCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");
const taskSummary = document.getElementById("taskSummary");
const clearCompleted = document.getElementById("clearCompleted");
const emptyState = document.getElementById("emptyState");
const toast = document.getElementById("toast");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let activeFilter = "all";
let editingId = null;
let reminderEnabled = false;
let toastTimer;

function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem("taskflowTasks"));
        if (Array.isArray(saved)) return saved;

        const legacy = JSON.parse(localStorage.getItem("myTasks"));
        if (Array.isArray(legacy)) {
            const migrated = legacy.map(task => ({
                id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
                text: task.text,
                completed: Boolean(task.completed)
            }));
            localStorage.setItem("taskflowTasks", JSON.stringify(migrated));
            return migrated;
        }
        return [];
    } catch {
        return [];
    }
}

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

function displayTasks() {
    taskList.innerHTML = "";

    const query = searchInput.value.trim().toLowerCase();
    const visibleTasks = tasks.filter(task => {
        const matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "active" && !task.completed) ||
            (activeFilter === "completed" && task.completed);
        const matchesSearch = task.text.toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
    });

    visibleTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = `task-item${task.completed ? " completed" : ""}`;
        li.dataset.id = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.className = "task-checkbox";
        checkbox.setAttribute("aria-label", `Mark "${task.text}" as ${task.completed ? "active" : "completed"}`);

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveTasks();
            displayTasks();
        });

        const checkWrap = document.createElement("label");
        checkWrap.className = "check-wrap";
        const checkmark = document.createElement("span");
        checkmark.className = "checkmark";
        checkmark.innerHTML = "✓";
        checkWrap.append(checkbox, checkmark);

        if (editingId === task.id) {
            const editInput = document.createElement("input");
            editInput.className = "edit-input";
            editInput.value = task.text;
            editInput.setAttribute("aria-label", "Edit task");

            const finishEdit = () => {
                const nextText = editInput.value.trim();
                if (nextText) {
                    task.text = nextText;
                    saveTasks();
                }
                editingId = null;
                displayTasks();
            };

            editInput.addEventListener("keydown", event => {
                if (event.key === "Enter") finishEdit();
                if (event.key === "Escape") {
                    editingId = null;
                    displayTasks();
                }
            });
            editInput.addEventListener("blur", finishEdit);

            li.append(checkWrap, editInput);
            requestAnimationFrame(() => {
                editInput.focus();
                editInput.select();
            });
        } else {
            const content = document.createElement("div");
            content.className = "task-content";

            const span = document.createElement("span");
            span.textContent = task.text;
            span.className = "task-text";
            content.appendChild(span);

            if (task.dueAt || task.reminderEnabled) {
                const details = document.createElement("div");
                details.className = "task-details";
                if (task.dueAt && Number.isFinite(Date.parse(task.dueAt))) {
                    const dueDate = new Date(task.dueAt);
                    const dueBadge = document.createElement("span");
                    dueBadge.className = `due-badge${!task.completed && dueDate.getTime() < Date.now() ? " overdue" : ""}`;
                    dueBadge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/></svg>';
                    dueBadge.appendChild(document.createTextNode(dueDate.toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit"
                    })));
                    details.appendChild(dueBadge);
                }
                if (task.reminderEnabled) {
                    const reminderBadge = document.createElement("span");
                    reminderBadge.className = "task-reminder-badge";
                    reminderBadge.setAttribute("aria-label", "Reminder enabled");
                    reminderBadge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
                    details.appendChild(reminderBadge);
                }
                content.appendChild(details);
            }

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "icon-btn";
            editBtn.textContent = "✎";
            editBtn.setAttribute("aria-label", `Edit "${task.text}"`);
            editBtn.addEventListener("click", () => {
                editingId = task.id;
                displayTasks();
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "icon-btn delete";
            deleteBtn.textContent = "×";
            deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
            deleteBtn.addEventListener("click", () => {
                tasks = tasks.filter(item => item.id !== task.id);
                saveTasks();
                displayTasks();
            });

            actions.append(editBtn, deleteBtn);
            li.append(checkWrap, content, actions);
        }

        taskList.appendChild(li);
    });

    const active = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;
    allCount.textContent = tasks.length;
    activeCount.textContent = active;
    completedCount.textContent = completed;
    taskSummary.textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? "task" : "tasks"}`;
    emptyState.classList.toggle("hidden", visibleTasks.length !== 0);
    clearCompleted.disabled = completed === 0;
    clearCompleted.style.opacity = completed === 0 ? ".45" : "1";
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    const dueAt = dueInput.value ? new Date(dueInput.value) : null;
    if (reminderEnabled && (!dueAt || !Number.isFinite(dueAt.getTime()))) {
        showToast("Choose a due date and time for this reminder.");
        dueInput.focus();
        return;
    }
    if (reminderEnabled && dueAt.getTime() <= Date.now()) {
        showToast("Choose a future date and time for the reminder.");
        dueInput.focus();
        return;
    }
    tasks.unshift({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        text,
        completed: false,
        dueAt: dueAt ? dueAt.toISOString() : "",
        reminderEnabled,
        notified: false
    });
    saveTasks();
    taskInput.value = "";
    dueInput.value = "";
    reminderEnabled = false;
    updateReminderButton();
    activeFilter = "all";
    filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === "all"));
    displayTasks();
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 4500);
}

function updateReminderButton() {
    reminderToggle.setAttribute("aria-pressed", String(reminderEnabled));
    reminderToggle.classList.toggle("enabled", reminderEnabled);
    reminderLabel.textContent = reminderEnabled ? "Reminder on" : "Reminder off";
}

reminderToggle.addEventListener("click", async () => {
    if (reminderEnabled) {
        reminderEnabled = false;
        updateReminderButton();
        return;
    }

    let permissionRequestFailed = false;
    if ("Notification" in window && Notification.permission === "default") {
        try {
            await Notification.requestPermission();
        } catch {
            permissionRequestFailed = true;
        }
    }

    reminderEnabled = true;
    updateReminderButton();
    if (permissionRequestFailed || !("Notification" in window) || Notification.permission !== "granted") {
        showToast("Browser alerts aren't enabled; an in-page reminder will appear while this page is open.");
    }
});

function checkDueReminders() {
    const dueTasks = tasks.filter(task =>
        task.reminderEnabled &&
        !task.completed &&
        !task.notified &&
        Number.isFinite(Date.parse(task.dueAt)) &&
        Date.parse(task.dueAt) <= Date.now()
    );
    if (dueTasks.length === 0) return;

    dueTasks.forEach(task => {
        task.notified = true;
        if ("Notification" in window && Notification.permission === "granted") {
            try {
                const notification = new Notification("Task reminder", {
                    body: task.text,
                    tag: `taskflow-${task.id}`
                });
                notification.addEventListener("click", () => window.focus(), { once: true });
            } catch {
                showToast(`Reminder: ${task.text}`);
            }
        } else {
            showToast(`Reminder: ${task.text}`);
        }
    });

    saveTasks();
    displayTasks();
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
});

searchInput.addEventListener("input", displayTasks);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        filterButtons.forEach(item => item.classList.toggle("active", item === button));
        displayTasks();
    });
});

clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    displayTasks();
});

window.setInterval(checkDueReminders, 15000);
checkDueReminders();
displayTasks();
