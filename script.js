const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const filters = document.querySelectorAll('.filter');
const storageKey = 'todos';
let currentFilter = 'all';

// Eski sürüm görevleri metin olarak saklıyordu; bunları yeni formata taşıyoruz.
let todos;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  todos = Array.isArray(saved) ? saved.map((todo) => typeof todo === 'string'
    ? { text: todo, completed: false, id: crypto.randomUUID() }
    : { text: String(todo.text || ''), completed: Boolean(todo.completed), id: todo.id || crypto.randomUUID() }) : [];
} catch {
  todos = [];
}

function saveTodos() {
  localStorage.setItem(storageKey, JSON.stringify(todos));
}

function renderTodos() {
  const visibleTodos = todos.filter((todo) => currentFilter === 'all'
    || (currentFilter === 'active' && !todo.completed)
    || (currentFilter === 'completed' && todo.completed));
  todoList.replaceChildren();
  visibleTodos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = `todo-item${todo.completed ? ' completed' : ''}`;
    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'todo-check';
    check.setAttribute('aria-label', todo.completed ? 'Görevi tamamlanmadı olarak işaretle' : 'Görevi tamamlandı olarak işaretle');
    check.innerHTML = todo.completed ? '<span>✓</span>' : '';
    check.addEventListener('click', () => {
      todo.completed = !todo.completed;
      saveTodos();
      renderTodos();
    });
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.setAttribute('aria-label', 'Görevi sil');
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      todos = todos.filter((entry) => entry.id !== todo.id);
      saveTodos();
      renderTodos();
    });
    item.append(check, text, remove);
    todoList.append(item);
  });

  const openCount = todos.filter((todo) => !todo.completed).length;
  const doneCount = todos.length - openCount;
  const percent = todos.length ? Math.round(doneCount / todos.length * 100) : 0;
  document.getElementById('all-count').textContent = todos.length;
  document.getElementById('task-total').textContent = `${openCount} görev kaldı`;
  document.getElementById('progress-value').textContent = `${percent}%`;
  document.getElementById('progress-ring').style.background = `conic-gradient(#d8dfd0 ${percent}%, #f0f1ea 0)`;
  emptyState.classList.toggle('visible', visibleTodos.length === 0);
  document.getElementById('clear-completed').hidden = doneCount === 0;
}

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  todos.unshift({ text, completed: false, id: crypto.randomUUID() });
  saveTodos();
  todoInput.value = '';
  currentFilter = 'all';
  filters.forEach((filter) => filter.classList.toggle('active', filter.dataset.filter === 'all'));
  renderTodos();
});

filters.forEach((filter) => filter.addEventListener('click', () => {
  currentFilter = filter.dataset.filter;
  filters.forEach((button) => button.classList.toggle('active', button === filter));
  renderTodos();
}));

document.getElementById('clear-completed').addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
});

const today = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
document.getElementById('date-label').textContent = today;
renderTodos();

