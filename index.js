const state = {
  tasks: [],
  nextId: 1,
};

const taskInput    = document.querySelector('#task-input');
const addBtn       = document.querySelector('#add-btn');
const inputError   = document.querySelector('#input-error');
const pendingCount = document.querySelector('#pending-count');
const taskTemplate = document.querySelector('#task-template');

const lists = {
  pending:  document.querySelector('#list-pending'),
  progress: document.querySelector('#list-progress'),
  done:     document.querySelector('#list-done'),
};

const badges = {
  pending:  document.querySelector('#badge-pending'),
  progress: document.querySelector('#badge-progress'),
  done:     document.querySelector('#badge-done'),
};

const columns = document.querySelectorAll('.column');

let draggedId = null;

function createTaskElement(task) {
  const clone = taskTemplate.content.cloneNode(true);
  const li       = clone.querySelector('.task-card');
  const checkbox = clone.querySelector('.task-checkbox');
  const span     = clone.querySelector('.task-text');
  const delBtn   = clone.querySelector('.delete-btn');

  li.dataset.id = task.id;

  if (task.status === 'done') {
    li.classList.add('done-card');
  }

  checkbox.checked = task.status === 'done';
  span.textContent = task.text;

  checkbox.addEventListener('change', () => handleCheckbox(task.id, checkbox.checked));
  delBtn.addEventListener('click', () => handleDelete(task.id));

  li.addEventListener('dragstart', (e) => {
    draggedId = task.id;
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  li.addEventListener('dragend', () => {
    draggedId = null;
    li.classList.remove('dragging');
  });

  return li;
}

function render() {
  Object.values(lists).forEach(ul => ul.replaceChildren());

  state.tasks.forEach(task => {
    const el = createTaskElement(task);
    lists[task.status].append(el);
  });

  const counts = { pending: 0, progress: 0, done: 0 };
  state.tasks.forEach(t => counts[t.status]++);

  Object.keys(counts).forEach(status => {
    badges[status].textContent = counts[status];
  });

  pendingCount.textContent = counts.pending + counts.progress;
}

function handleAdd() {
  const text = taskInput.value.trim();

  if (!text) {
    showError();
    return;
  }

  hideError();
  state.tasks.push({ id: state.nextId++, text, status: 'pending' });
  taskInput.value = '';
  render();
}

function handleCheckbox(id, checked) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) { return; }

  task.status = checked ? 'done' : 'pending';
  render();
}

function handleDelete(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  render();
}

function showError() {
  inputError.classList.remove('hidden');
  taskInput.classList.add('error');
}

function hideError() {
  inputError.classList.add('hidden');
  taskInput.classList.remove('error');
}

columns.forEach(column => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', (e) => {
    if (!column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  column.addEventListener('drop', (e) => {
    e.preventDefault();
    column.classList.remove('drag-over');

    if (draggedId === null) { return; }

    const newStatus = column.dataset.status;
    const task = state.tasks.find(t => t.id === draggedId);
    if (!task || task.status === newStatus) { return; }

    task.status = newStatus;
    render();
  });
});

addBtn.addEventListener('click', handleAdd);

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { handleAdd(); }
});

taskInput.addEventListener('input', () => {
  if (taskInput.value.trim()) { hideError(); }
});

render();
