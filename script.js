const STORAGE_KEY = "study-mission-lite-tasks";

const form = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name");
const dueDateInput = document.querySelector("#due-date");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const reminderList = document.querySelector("#reminder-list");
const reminderComplete = document.querySelector("#reminder-complete");

function loadTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);
  if (!savedTasks) {
    return [];
  }

  try {
    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
      throw new TypeError("Saved tasks must be an array.");
    }

    return tasks.filter(
      (task) =>
        task &&
        typeof task.id === "string" &&
        typeof task.name === "string" &&
        typeof task.dueDate === "string" &&
        typeof task.done === "boolean",
    );
  } catch (error) {
    console.error("Could not load saved Study Mission Lite tasks.", error);
    return [];
  }
}

let tasks = loadTasks();

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSortedTasks(taskItems) {
  return [...taskItems].sort((first, second) => {
    if (!first.dueDate) return second.dueDate ? 1 : 0;
    if (!second.dueDate) return -1;
    return first.dueDate.localeCompare(second.dueDate);
  });
}

function formatDueDate(dueDate) {
  return new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderReminder() {
  const remainingTasks = getSortedTasks(tasks.filter((task) => !task.done));
  reminderList.replaceChildren();
  reminderList.hidden = remainingTasks.length === 0;
  reminderComplete.hidden = remainingTasks.length > 0;

  for (const task of remainingTasks) {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = task.name;
    item.append(name);

    if (task.dueDate) {
      const dueDate = document.createElement("span");
      dueDate.className = "reminder-due-date";
      dueDate.textContent = `Due ${formatDueDate(task.dueDate)}`;
      item.append(dueDate);
    }

    reminderList.append(item);
  }
}

function renderTasks() {
  const sortedTasks = getSortedTasks(tasks);
  const doneCount = tasks.filter((task) => task.done).length;
  const today = getLocalDateString();

  taskCount.textContent = `${doneCount} of ${tasks.length} done`;
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;

  for (const task of sortedTasks) {
    const item = document.createElement("li");
    item.className = "task-item";
    if (task.dueDate && task.dueDate < today) {
      item.classList.add("is-overdue");
    }
    if (task.done) {
      item.classList.add("is-done");
    }

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as done`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;
    details.append(name);

    if (task.dueDate) {
      const date = document.createElement("time");
      date.className = "task-date";
      date.dateTime = task.dueDate;
      date.textContent = `Due ${formatDueDate(task.dueDate)}`;
      details.append(date);
    }

    item.append(checkbox, details);
    taskList.append(item);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = taskNameInput.value.trim();
  if (!name) {
    return;
  }

  tasks.push({
    id: crypto.randomUUID(),
    name,
    dueDate: dueDateInput.value,
    done: false,
  });
  saveTasks();
  form.reset();
  renderTasks();
  renderReminder();
  taskNameInput.focus();
});

renderTasks();
renderReminder();
