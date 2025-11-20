const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const errorMessage = document.getElementById("errorMessage");
const prioritySelect = document.getElementById("prioritySelect");

// Load tasks from localStorage when page loads
document.addEventListener("DOMContentLoaded", loadTasks);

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
