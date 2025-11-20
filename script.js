const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const errorMessage = document.getElementById("errorMessage");
const prioritySelect = document.getElementById("prioritySelect");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

// Load tasks from localStorage when page loads
document.addEventListener("DOMContentLoaded", () => {
    loadTasks();

    // hook up name search
    if (searchInput) {
        searchInput.addEventListener('input', () => applyFilters());
    }

    // hook up priority dropdown
    if (priorityFilter) {
        priorityFilter.value = 'all';
        priorityFilter.addEventListener('change', () => applyFilters());
    }
});

addButton.addEventListener("click", addTask);

function addTask() {
    const taskText = taskInput.value.trim();


    if (taskText === "") {
        errorMessage.style.display = "block";
        return;
    }

    const task = {
        text: taskText,
        completed: false,
        priority: prioritySelect.value
};

    addTaskToDOM(task);
    saveTask(task);

    taskInput.value = "";

    // Re-apply filters to keep view consistent
    applyFilters();
}

function addTaskToDOM(task) {
    const li = document.createElement("li");
    li.className = "task";
    if (task.completed) li.classList.add("completed");

li.innerHTML = `
    <span class="priority ${task.priority}">${task.priority.toUpperCase()}</span>
    <span class="task-text">${task.text}</span>
    <button class="delete-btn">-</button>
`;

  // Toggle completed with single click
const taskTextElement = li.querySelector(".task-text");

taskTextElement.addEventListener("click", () => {
    li.classList.toggle("completed");
    updateLocalStorage();
});

 // Enable editing on double click
taskTextElement.addEventListener("dblclick", () => {
    editTask(taskTextElement);
});


  // Delete a task
    li.querySelector(".delete-btn").addEventListener("click", () => {
    li.remove();
    updateLocalStorage();
});

    taskList.appendChild(li);

    // After inserting, apply current filters so the new task shows/hidden appropriately
    applyFilters();
}

function saveTask(task) {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.forEach(task => addTaskToDOM(task));
}

function updateLocalStorage() {
    const tasks = [];
    document.querySelectorAll(".task").forEach(taskElement => {
        tasks.push({
        text: taskElement.querySelector(".task-text").innerText,
        completed: taskElement.classList.contains("completed"),
        priority: taskElement.querySelector(".priority").classList[1]
        });
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));

    // Ensure the visible list respects the active filters after updates
    applyFilters();
}

taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
});


function editTask(taskTextElement) {
    const oldText = taskTextElement.innerText;
    const input = document.createElement("input");

    input.type = "text";
    input.value = oldText;
    input.className = "edit-input";

    taskTextElement.replaceWith(input);
    input.focus();
    
    // Save on Enter key
    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            saveEdit(input);
        }
});

    // Save on clicking outside
    input.addEventListener("blur", () => {
        saveEdit(input);
    });
}


function saveEdit(input) {
    const newText = input.value.trim();


    // Prevent empty name
    if (newText === "") {
        input.value = "(untitled task)";
    }
    
    const span = document.createElement("span");
    span.className = "task-text";
    span.innerText = newText;

    // Reattach event listeners
    span.addEventListener("click", () => {
        span.parentElement.classList.toggle("completed");
        updateLocalStorage();
    });
    span.addEventListener("dblclick", () => {
        editTask(span);
    });

    input.replaceWith(span);
    updateLocalStorage();
}


// Filtering: by name substring (case-insensitive) and by priority
function applyFilters() {
    const query = (searchInput && searchInput.value) ? searchInput.value.trim().toLowerCase() : "";
    const selectedPriority = (priorityFilter && priorityFilter.value) ? priorityFilter.value : 'all';

    document.querySelectorAll('.task').forEach(li => {
        const textEl = li.querySelector('.task-text');
        const priorityEl = li.querySelector('.priority');
        const text = textEl ? textEl.innerText.toLowerCase() : '';
        const priority = priorityEl ? priorityEl.classList[1] : '';

        const matchesName = query === '' || text.includes(query);
        const matchesPriority = selectedPriority === 'all' || priority === selectedPriority;

        li.style.display = (matchesName && matchesPriority) ? '' : 'none';
    });
}
