// ---------- Grab elements from the page ----------
const taskInput = document.querySelector('#taskInput');
const addBtn = document.querySelector('#addBtn');
const taskList = document.querySelector('#taskList');
const taskCount = document.querySelector('#taskCount');
const filterBtns = document.querySelectorAll('.filter-btn');

// ---------- App state ----------
// Each task is an object: { id, text, completed }
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // all | active | completed

// ---------- Save to localStorage ----------
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ---------- Render tasks to the page ----------
function renderTasks() {
  taskList.innerHTML = ''; // clear old list before re-drawing

  // Decide which tasks to show based on current filter
  let filteredTasks = tasks;
  if (currentFilter === 'active') {
    filteredTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(task => task.completed);
  }

  // Build a list item for each task
  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.completed ? 'checked' : ''}>
        <span class="task-text">${task.text}</span>
      </div>
      <button class="delete-btn">✕</button>
    `;

    // Checkbox toggles completed state
    li.querySelector('input').addEventListener('change', () => {
      toggleComplete(task.id);
    });

    // Delete button removes the task
    li.querySelector('.delete-btn').addEventListener('click', () => {
      deleteTask(task.id);
    });

    taskList.appendChild(li);
  });

  // Update the "items left" counter (counts only active tasks)
  // This counter doesn't make sense on the Completed tab, so hide it there
  if (currentFilter === 'completed') {
    taskCount.style.display = 'none';
  } else {
    taskCount.style.display = 'block';
    const activeCount = tasks.filter(task => !task.completed).length;
    taskCount.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
  }
}

// ---------- Add a new task ----------
function addTask() {
  const text = taskInput.value.trim();
  if (text === '') return; // ignore empty input

  const newTask = {
    id: Date.now(),       // simple unique id
    text: text,
    completed: false
  };

  tasks.push(newTask);
  taskInput.value = '';
  saveTasks();
  renderTasks();
}

// ---------- Toggle a task's completed state ----------
function toggleComplete(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

// ---------- Delete a task ----------
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

// ---------- Handle filter tab clicks ----------
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // update active styling
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ---------- Event listeners for adding tasks ----------
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addTask();
  }
});

// ---------- Initial render on page load ----------
renderTasks();